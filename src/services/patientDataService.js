import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query as fsQuery,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from '../firebase';
import {
  assertAuthorizedPatientPath,
  assertMatchingPatientUid,
  classifyPersonalDataIntent,
  formatClinicalContextForPrompt,
  inferMimeType,
  sanitizeAppointmentForAI,
  sanitizeFamilyMemberForAI,
  sanitizeFileName,
  sanitizeMedicationForAI,
  sanitizeProfileForAI,
  sanitizeRecordForAI,
  sanitizeVaccineForAI,
  selectRelevantReports,
  validateReportFile,
} from './patientDataCore';

// Patient-scoped Firestore schema:
//   patients/{uid}                                 (patient profile document)
//   patients/{uid}/records/{recordId}              (uploaded medical reports & lab results)
//   patients/{uid}/medications/{medicationId}      (prescriptions & current medications)
//   patients/{uid}/vaccines/{vaccineId}            (vaccination history)
//   patients/{uid}/appointments/{appointmentId}    (appointments / timeline)
//   patients/{uid}/familyHistory/{memberId}        (family medical history)
//   patients/{uid}/preferences/aiConsent           (explicit AI personal record consent)
//   patients/{uid}/conversations/{conversationId}  (chatbot conversation history)
//
// Patient-scoped Storage path:
//   patients/{uid}/reports/{recordId}/{safeFileName}

const CONSENT_LOCAL_KEY_PREFIX = 'medicare_ai_consent_';
const CHATS_LOCAL_KEY_PREFIX = 'medicare_ai_chats_';

export function getActiveAuthUser() {
  return auth?.currentUser || null;
}

export function getConsentStorageKey(uidOrSession = 'session') {
  return `${CONSENT_LOCAL_KEY_PREFIX}${uidOrSession}`;
}

export function getChatsStorageKey(uidOrSession = 'session') {
  return `${CHATS_LOCAL_KEY_PREFIX}${uidOrSession}`;
}

// ---------- Base64 / Report Payload Conversion ----------

function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function bytesToUtf8(bytes) {
  try {
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return '';
  }
}

export async function fileToReportAttachment(file) {
  const validation = validateReportFile(file);
  if (!validation.valid) {
    throw new Error(validation.reason);
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const { mimeType } = validation;
  const isText = mimeType === 'text/plain' || mimeType === 'text/csv' || mimeType === 'application/json';

  if (isText) {
    return {
      name: sanitizeFileName(file.name),
      mimeType,
      size: file.size,
      kind: 'text',
      textContent: bytesToUtf8(bytes).slice(0, 20000),
    };
  }

  return {
    name: sanitizeFileName(file.name),
    mimeType,
    size: file.size,
    kind: 'inlineData',
    base64Data: bytesToBase64(bytes),
  };
}

export async function uploadPatientReportFile(file, recordId = `r_${Date.now()}`) {
  const user = getActiveAuthUser();
  if (!user || !storage) {
    return null;
  }

  const validation = validateReportFile(file);
  if (!validation.valid) {
    throw new Error(validation.reason);
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = assertAuthorizedPatientPath(
    user.uid,
    `patients/${user.uid}/reports/${recordId}/${safeName}`
  );

  const fileRef = ref(storage, storagePath);
  const snapshot = await uploadBytes(fileRef, file, {
    contentType: validation.mimeType,
    customMetadata: {
      ownerUid: user.uid,
      recordId,
    },
  });

  const downloadURL = await getDownloadURL(snapshot.ref);

  // Persist record metadata in patient-scoped Firestore subcollection
  await setDoc(
    doc(db, 'patients', user.uid, 'records', recordId),
    {
      title: safeName.replace(/\.[^.]+$/, '') || 'Uploaded Document',
      type: 'Uploaded Report',
      fileName: safeName,
      fileType: safeName.split('.').pop()?.toLowerCase() || 'pdf',
      mimeType: validation.mimeType,
      fileSize: file.size,
      storagePath,
      downloadURL,
      date: new Date().toISOString().split('T')[0],
      status: 'Uploaded',
      timeline: ['Uploaded by Patient'],
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return { storagePath, downloadURL, mimeType: validation.mimeType, recordId };
}

export async function fetchAuthorizedReportAttachment(record) {
  if (!record) return null;

  // Live in-memory file attached during the current session
  if (record.fileObj) {
    try {
      return await fileToReportAttachment(record.fileObj);
    } catch {
      return null;
    }
  }

  // Already-encoded attachment metadata
  if (record.fileDataUrl && typeof record.fileDataUrl === 'string' && record.fileDataUrl.startsWith('data:')) {
    const match = record.fileDataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (match) {
      const mimeType = inferMimeType({ mimeType: match[1], fileType: record.fileType });
      if (mimeType) {
        return {
          name: sanitizeFileName(record.fileName || `${record.title || 'report'}.${record.fileType || 'pdf'}`),
          mimeType,
          kind: 'inlineData',
          base64Data: match[2],
        };
      }
    }
  }

  // Secure Firebase Storage fetch strictly scoped to the authenticated patient's UID
  if (record.storagePath && storage) {
    const user = getActiveAuthUser();
    if (!user) return null;

    const authorizedPath = assertAuthorizedPatientPath(user.uid, record.storagePath);
    const mimeType = inferMimeType(record);
    if (!mimeType) return null;

    const fileRef = ref(storage, authorizedPath);
    const maxBytes = 10 * 1024 * 1024;
    const arrayBuffer = await getBytes(fileRef, maxBytes);
    const bytes = new Uint8Array(arrayBuffer);
    const isText = mimeType === 'text/plain' || mimeType === 'text/csv' || mimeType === 'application/json';

    if (isText) {
      return {
        name: sanitizeFileName(record.fileName || record.title || 'report.txt'),
        mimeType,
        size: bytes.byteLength,
        kind: 'text',
        textContent: bytesToUtf8(bytes).slice(0, 20000),
      };
    }

    return {
      name: sanitizeFileName(record.fileName || `${record.title || 'report'}.${record.fileType || 'pdf'}`),
      mimeType,
      size: bytes.byteLength,
      kind: 'inlineData',
      base64Data: bytesToBase64(bytes),
    };
  }

  return null;
}

// ---------- Consent Management ----------

export async function loadAIConsent() {
  const user = getActiveAuthUser();
  const key = getConsentStorageKey(user ? user.uid : 'session');

  if (user && db) {
    try {
      const snap = await getDoc(doc(db, 'patients', user.uid, 'preferences', 'aiConsent'));
      if (snap.exists()) {
        const data = snap.data();
        const granted = Boolean(data?.granted);
        try {
          localStorage.setItem(key, JSON.stringify({ granted, updatedAt: data?.updatedAt || new Date().toISOString() }));
        } catch {
          // ignore storage quota errors
        }
        return { granted, updatedAt: data?.updatedAt || null, source: 'firebase' };
      }
    } catch (err) {
      console.warn('[Consent] Unable to load Firestore consent, checking local state:', err?.code || err?.message);
    }
  }

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { granted: Boolean(parsed?.granted), updatedAt: parsed?.updatedAt || null, source: 'local' };
    }
  } catch {
    // ignore malformed storage
  }

  return { granted: false, updatedAt: null, source: user ? 'firebase' : 'session' };
}

export async function saveAIConsent(granted) {
  const user = getActiveAuthUser();
  const key = getConsentStorageKey(user ? user.uid : 'session');
  const isoNow = new Date().toISOString();

  try {
    localStorage.setItem(key, JSON.stringify({ granted: Boolean(granted), updatedAt: isoNow }));
  } catch {
    // ignore storage errors
  }

  if (user && db) {
    try {
      await setDoc(
        doc(db, 'patients', user.uid, 'preferences', 'aiConsent'),
        {
          granted: Boolean(granted),
          updatedAt: isoNow,
          serverUpdatedAt: serverTimestamp(),
          ownerUid: user.uid,
        },
        { merge: true }
      );
      return { granted: Boolean(granted), updatedAt: isoNow, source: 'firebase' };
    } catch (err) {
      console.warn('[Consent] Failed to persist consent to Firestore:', err?.code || err?.message);
    }
  }

  return { granted: Boolean(granted), updatedAt: isoNow, source: user ? 'firebase' : 'session' };
}

// ---------- Authorized Selective Patient Record Retrieval ----------

async function fetchPatientSubcollection(uid, subcollectionName, maxDocs = 25) {
  const safeUid = assertMatchingPatientUid(getActiveAuthUser()?.uid, uid);
  const colRef = collection(db, 'patients', safeUid, subcollectionName);
  const snap = await getDocs(fsQuery(colRef, limit(maxDocs)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function retrieveAuthorizedPatientContext({
  query,
  history = [],
  consentGranted = false,
  requestedPatientUid = null,
  localSessionData = null,
  attachedFiles = [],
}) {
  if (!consentGranted) {
    return {
      authorized: false,
      consentRequired: true,
      categories: [],
      contextText: '',
      attachments: [],
      source: getActiveAuthUser() ? 'firebase' : 'session',
    };
  }

  const authUser = getActiveAuthUser();

  // If authenticated via Firebase Auth, enforce strict UID ownership — never mix with demo/local records
  if (authUser) {
    assertMatchingPatientUid(authUser.uid, requestedPatientUid);
  } else if (requestedPatientUid) {
    // Explicit UID requested while unauthenticated -> deny
    assertMatchingPatientUid(null, requestedPatientUid);
  }

  const intent = classifyPersonalDataIntent(query, history, {
    hasAttachments: Array.isArray(attachedFiles) && attachedFiles.length > 0,
  });

  if (!intent.needsPersonalData && (!attachedFiles || attachedFiles.length === 0)) {
    return {
      authorized: true,
      consentRequired: false,
      categories: [],
      contextText: '',
      attachments: [],
      source: authUser ? 'firebase' : 'session',
      intent,
    };
  }

  const cats = new Set(intent.categories);
  const retrieved = {};
  const source = authUser ? 'firebase' : 'session';
  const rawSelectedReports = [];

  if (authUser && db) {
    const uid = authUser.uid;
    const tasks = [];

    if (cats.has('profile') || cats.has('conditions') || cats.has('allergies')) {
      tasks.push(
        getDoc(doc(db, 'patients', uid)).then((snap) => {
          const profileData = snap.exists() ? snap.data() : null;
          if (cats.has('profile')) retrieved.profile = sanitizeProfileForAI(profileData);
          if (cats.has('allergies')) {
            retrieved.allergies = Array.isArray(profileData?.allergies) ? profileData.allergies : [];
          }
          if (cats.has('conditions')) {
            retrieved.conditions = Array.isArray(profileData?.conditions) ? profileData.conditions : [];
          }
        })
      );
    }

    if (cats.has('medications')) {
      tasks.push(
        fetchPatientSubcollection(uid, 'medications').then((docs) => {
          retrieved.medications = docs.map(sanitizeMedicationForAI).filter(Boolean);
        })
      );
    }

    if (cats.has('reports')) {
      tasks.push(
        fetchPatientSubcollection(uid, 'records', 30).then((docs) => {
          const selected = selectRelevantReports(docs, query, intent.wantsCompare, intent.queryKeywords);
          rawSelectedReports.push(...selected);
          retrieved.reports = selected.map(sanitizeRecordForAI).filter(Boolean);
        })
      );
    }

    if (cats.has('vaccines')) {
      tasks.push(
        fetchPatientSubcollection(uid, 'vaccines').then((docs) => {
          retrieved.vaccines = docs.map(sanitizeVaccineForAI).filter(Boolean);
        })
      );
    }

    if (cats.has('appointments')) {
      tasks.push(
        fetchPatientSubcollection(uid, 'appointments').then((docs) => {
          retrieved.appointments = docs.map(sanitizeAppointmentForAI).filter(Boolean);
        })
      );
    }

    if (cats.has('familyHistory')) {
      tasks.push(
        fetchPatientSubcollection(uid, 'familyHistory').then((docs) => {
          retrieved.familyHistory = docs.map(sanitizeFamilyMemberForAI).filter(Boolean);
        })
      );
    }

    await Promise.all(tasks);
  } else if (localSessionData) {
    // Active patient session records (when Firebase Auth is not wired into the demo login flow)
    const {
      patientProfile,
      records = [],
      medicines = [],
      vaccines = [],
      recommendedVaccines = [],
      appointments = [],
      familyMembers = [],
    } = localSessionData;

    if (cats.has('profile')) {
      retrieved.profile = sanitizeProfileForAI(patientProfile);
    }
    if (cats.has('allergies')) {
      retrieved.allergies = Array.isArray(patientProfile?.allergies) ? patientProfile.allergies : [];
    }
    if (cats.has('conditions')) {
      retrieved.conditions = Array.isArray(patientProfile?.conditions) ? patientProfile.conditions : [];
    }
    if (cats.has('medications')) {
      retrieved.medications = medicines.map(sanitizeMedicationForAI).filter(Boolean);
    }
    if (cats.has('reports')) {
      const selected = selectRelevantReports(records, query, intent.wantsCompare, intent.queryKeywords);
      rawSelectedReports.push(...selected);
      retrieved.reports = selected.map(sanitizeRecordForAI).filter(Boolean);
    }
    if (cats.has('vaccines')) {
      retrieved.vaccines = vaccines.map(sanitizeVaccineForAI).filter(Boolean);
      if (Array.isArray(recommendedVaccines) && recommendedVaccines.length > 0) {
        retrieved.recommendedVaccines = recommendedVaccines.map((rv) => ({
          name: rv.name,
          due: rv.due,
          priority: rv.priority,
        }));
      }
    }
    if (cats.has('appointments')) {
      retrieved.appointments = appointments.map(sanitizeAppointmentForAI).filter(Boolean);
    }
    if (cats.has('familyHistory')) {
      retrieved.familyHistory = familyMembers.map(sanitizeFamilyMemberForAI).filter(Boolean);
    }
  }

  // Gather multimodal/text report attachments (explicitly attached + up to 2 relevant stored reports)
  const attachments = [...(Array.isArray(attachedFiles) ? attachedFiles : [])];
  const reportsToRead = rawSelectedReports.slice(0, intent.wantsCompare ? 2 : 1);

  for (const rep of reportsToRead) {
    if (attachments.length >= 3) break;
    if (rep?.storagePath || rep?.fileObj || rep?.fileDataUrl) {
      try {
        const attachment = await fetchAuthorizedReportAttachment(rep);
        if (attachment) {
          attachments.push(attachment);
        }
      } catch (err) {
        console.warn('[Reports] Could not load report file bytes:', err?.code || err?.message);
      }
    }
  }

  const bundle = {
    source,
    categories: intent.categories,
    wantsCompare: intent.wantsCompare,
    data: retrieved,
    attachedReportNames: attachments.map((a) => a.name).filter(Boolean),
  };

  return {
    authorized: true,
    consentRequired: false,
    categories: intent.categories,
    contextText: formatClinicalContextForPrompt(bundle),
    attachments,
    source,
    intent,
    retrievedSummary: {
      reportCount: Array.isArray(retrieved.reports) ? retrieved.reports.length : 0,
      medicationCount: Array.isArray(retrieved.medications) ? retrieved.medications.length : 0,
      attachmentCount: attachments.length,
    },
  };
}

// ---------- Conversation History Persistence ----------

function serializeMessagesForStorage(messages = []) {
  return messages.slice(-60).map((m) => ({
    id: m.id,
    sender: m.sender,
    text: m.text,
    timestamp: m.timestamp || new Date().toISOString(),
    mode: m.mode || 'general',
    ...(m.isError ? { isError: true } : {}),
    ...(m.isEmergency ? { isEmergency: true } : {}),
    ...(Array.isArray(m.usedCategories) && m.usedCategories.length > 0 ? { usedCategories: m.usedCategories } : {}),
    ...(Array.isArray(m.attachmentsMeta) && m.attachmentsMeta.length > 0 ? { attachmentsMeta: m.attachmentsMeta } : {}),
    ...(m.dataSource ? { dataSource: m.dataSource } : {}),
  }));
}

export async function loadConversations() {
  const user = getActiveAuthUser();
  const key = getChatsStorageKey(user ? user.uid : 'session');

  if (user && db) {
    try {
      const colRef = collection(db, 'patients', user.uid, 'conversations');
      const snap = await getDocs(fsQuery(colRef, orderBy('updatedAtMs', 'desc'), limit(25)));
      const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return { conversations: remote, source: 'firebase' };
    } catch (err) {
      console.warn('[Chats] Unable to load Firestore conversations:', err?.code || err?.message);
    }
  }

  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return { conversations: Array.isArray(parsed) ? parsed : [], source: user ? 'firebase' : 'session' };
  } catch {
    return { conversations: [], source: user ? 'firebase' : 'session' };
  }
}

export async function saveConversation(conversation) {
  if (!conversation || !conversation.id) return null;
  const user = getActiveAuthUser();
  const key = getChatsStorageKey(user ? user.uid : 'session');
  const updatedAtMs = Date.now();
  const safeDocuments = Array.isArray(conversation.documentContexts)
    ? conversation.documentContexts.slice(-4).map((d) => ({
        id: d.id || `doc_${Date.now()}`,
        name: String(d.name || 'Document').slice(0, 120),
        mimeType: String(d.mimeType || 'application/octet-stream'),
        summary: String(d.summary || '').slice(0, 1200),
        extractedContent: String(d.extractedContent || '').slice(0, 8000),
        extraction: d.extraction
          ? {
              documentType: d.extraction.documentType || 'Medical Document',
              documentDate: d.extraction.documentDate || null,
              summary: String(d.extraction.summary || '').slice(0, 1200),
              labResults: Array.isArray(d.extraction.labResults) ? d.extraction.labResults.slice(0, 40) : [],
              medications: Array.isArray(d.extraction.medications) ? d.extraction.medications.slice(0, 20) : [],
              termExplanations: Array.isArray(d.extraction.termExplanations) ? d.extraction.termExplanations.slice(0, 20) : [],
              missingOrUnclear: Array.isArray(d.extraction.missingOrUnclear) ? d.extraction.missingOrUnclear.slice(0, 10) : [],
              questionsForDoctor: Array.isArray(d.extraction.questionsForDoctor) ? d.extraction.questionsForDoctor.slice(0, 10) : [],
            }
          : null,
      }))
    : [];
  const payload = {
    id: conversation.id,
    title: String(conversation.title || 'New Consultation').slice(0, 80),
    mode: conversation.mode || 'general',
    language: conversation.language || 'en',
    updatedAtMs,
    updatedAt: new Date(updatedAtMs).toISOString(),
    messages: serializeMessagesForStorage(conversation.messages || []),
    ...(safeDocuments.length > 0 ? { documentContexts: safeDocuments } : {}),
  };

  if (user && db) {
    try {
      await setDoc(doc(db, 'patients', user.uid, 'conversations', payload.id), {
        ...payload,
        ownerUid: user.uid,
        serverUpdatedAt: serverTimestamp(),
      });
      return payload;
    } catch (err) {
      console.warn('[Chats] Failed to save conversation to Firestore:', err?.code || err?.message);
    }
  }

  try {
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const filtered = Array.isArray(list) ? list.filter((c) => c.id !== payload.id) : [];
    const next = [payload, ...filtered].slice(0, 25);
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }

  return payload;
}

export async function deleteConversation(conversationId) {
  if (!conversationId) return;
  const user = getActiveAuthUser();
  const key = getChatsStorageKey(user ? user.uid : 'session');

  if (user && db) {
    try {
      await deleteDoc(doc(db, 'patients', user.uid, 'conversations', conversationId));
    } catch (err) {
      console.warn('[Chats] Failed to delete conversation from Firestore:', err?.code || err?.message);
    }
  }

  try {
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? list.filter((c) => c.id !== conversationId) : [];
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}
