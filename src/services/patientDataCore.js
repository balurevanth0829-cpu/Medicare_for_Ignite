// Pure, framework-agnostic clinical data classification, sanitization, and authorization helpers.
// Contains NO Firebase SDK imports so it can be unit-tested directly in Node.

export const ALLOWED_REPORT_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'text/plain',
  'text/csv',
  'application/json',
]);

export const MAX_REPORT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_EXTENSION_TO_MIME = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  txt: 'text/plain',
  csv: 'text/csv',
  json: 'application/json',
};

const INTENT_PATTERNS = {
  profile: /\b(profile|age|old am i|dob|date of birth|gender|height|weight|bmi|blood group|blood type|vitals|basic health|about me|my info)\b/i,
  bloodGroup: /\b(blood group|blood type)\b/i,
  conditions: /\b(condition|conditions|disease|diseases|diagnosed|diagnosis|chronic|medical problem|existing condition|illness|history)\b/i,
  allergies: /\b(allerg|allergic|allergy|allergies|penicillin|reaction)\b/i,
  medications: /\b(medication|medications|medicine|medicines|drug|drugs|prescription|prescriptions|pill|pills|tablet|tablets|taking|dosage|dose|sumatriptan|vitamin)\b/i,
  reports: /\b(report|reports|blood test|blood work|cbc|lipid|cholesterol|hdl|ldl|triglyceride|glucose|sugar|hba1c|thyroid|tsh|hemoglobin|wbc|platelet|creatinine|kidney|liver|mri|x-?ray|scan|lab|labs|result|results|test|tests|parameter|parameters|document|uploaded|attach)\b/i,
  compareReports: /\b(compare|comparison|previous|earlier|last vs|before and after|change|changed|trend|progress|difference between|latest and previous|previous and latest|over time|improve|improved|worsen|worsened)\b/i,
  vaccines: /\b(vaccine|vaccines|vaccination|vaccinations|immunization|immunisation|booster|shot|shots|covaxin|covid|hepatitis|influenza|flu shot|tdap|hpv)\b/i,
  appointments: /\b(appointment|appointments|visit|visits|consultation|checkup|scheduled|upcoming doctor|next visit)\b/i,
  familyHistory: /\b(family|father|mother|grandfather|grandmother|hereditary|genetic|parents|sibling|brother|sister)\b/i,
  timeline: /\b(timeline|medical history|health history|past records|previous records|chronolog)\b/i,
  summary: /\b(summarize|summary|overview|all my records|full health|entire record|health pass|discuss with my doctor|health parameters|my health status|overall health|my medical)\b/i,
};

const FOLLOW_UP_PATTERN = /\b(it|its|this|that|these|those|them|same|above|also|what about|and my|compare this|compare it|with my|in my|explain that|more about)\b/i;

const PERSONAL_TRIGGER_PATTERN = /\b(my|mine|me|i am|am i|i'm|i have|do i|for me|personal)\b/i;

const REPORT_TOPIC_KEYWORDS = [
  'blood',
  'cbc',
  'cholesterol',
  'lipid',
  'mri',
  'brain',
  'thyroid',
  'glucose',
  'sugar',
  'diabetes',
  'hba1c',
  'kidney',
  'liver',
  'urine',
  'xray',
  'x-ray',
  'ecg',
  'heart',
  'scan',
  'lab',
  'vitamin',
];

export function isPersonalHealthQuery(query = '') {
  if (typeof query !== 'string') return false;
  const trimmed = query.trim();
  if (!trimmed) return false;
  if (!PERSONAL_TRIGGER_PATTERN.test(trimmed)) return false;
  return Object.values(INTENT_PATTERNS).some((regex) => regex.test(trimmed));
}

export function inferMimeType(fileOrRecord = {}) {
  const explicitMime = String(fileOrRecord.mimeType || fileOrRecord.type || '').toLowerCase();
  if (ALLOWED_REPORT_MIME_TYPES.has(explicitMime)) {
    return explicitMime;
  }

  const nameOrExt = String(fileOrRecord.name || fileOrRecord.fileName || fileOrRecord.fileType || '').toLowerCase();
  const ext = nameOrExt.includes('.') ? nameOrExt.split('.').pop().trim() : nameOrExt.trim();
  return SUPPORTED_EXTENSION_TO_MIME[ext] || '';
}

export function validateReportFile(file) {
  if (!file) {
    return { valid: false, reason: 'No file selected.' };
  }
  const size = Number(file.size || 0);
  if (size <= 0) {
    return { valid: false, reason: 'The selected file is empty.' };
  }
  if (size > MAX_REPORT_SIZE_BYTES) {
    return { valid: false, reason: 'Report file exceeds the 10 MB size limit.' };
  }
  const mimeType = inferMimeType(file);
  if (!mimeType || !ALLOWED_REPORT_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      reason: 'Unsupported file format. Please upload a PDF, JPG, PNG, WebP, TXT, CSV, or JSON report.',
    };
  }
  return { valid: true, mimeType };
}

export function sanitizeFileName(fileName = 'report') {
  const base = String(fileName || 'report').split(/[\\/]/).pop() || 'report';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.{2,}/g, '.');
  return cleaned.slice(0, 120) || 'report';
}

export function assertMatchingPatientUid(authUid, requestedUid) {
  if (!authUid || typeof authUid !== 'string') {
    const err = new Error('Authentication required to access personal medical records.');
    err.code = 'auth/unauthenticated';
    throw err;
  }
  if (requestedUid && requestedUid !== authUid) {
    const err = new Error('Unauthorized access attempt: patient ID mismatch.');
    err.code = 'permission-denied';
    throw err;
  }
  return authUid;
}

export function assertAuthorizedPatientPath(uid, storagePath) {
  assertMatchingPatientUid(uid, uid);
  const path = String(storagePath || '').trim();
  if (!path || path.includes('..') || path.includes('\\')) {
    const err = new Error('Invalid medical report storage path.');
    err.code = 'permission-denied';
    throw err;
  }
  const expectedPrefix = `patients/${uid}/`;
  if (!path.startsWith(expectedPrefix)) {
    const err = new Error('Unauthorized storage access: path does not belong to the authenticated patient.');
    err.code = 'permission-denied';
    throw err;
  }
  return path;
}

export function calculateAgeFromDob(dob) {
  if (!dob) return null;
  const parsed = new Date(dob);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 130 ? age : null;
}

export function classifyPersonalDataIntent(query = '', history = [], options = {}) {
  const text = typeof query === 'string' ? query.trim() : '';
  const hasAttachments = Boolean(options.hasAttachments);

  const categories = new Set();

  const isSummaryRequest = INTENT_PATTERNS.summary.test(text);
  if (isSummaryRequest) {
    categories.add('profile');
    categories.add('conditions');
    categories.add('allergies');
    categories.add('medications');
    categories.add('reports');
    categories.add('vaccines');
    categories.add('appointments');
    categories.add('familyHistory');
    categories.add('timeline');
  }

  if (INTENT_PATTERNS.profile.test(text)) categories.add('profile');
  if (INTENT_PATTERNS.bloodGroup.test(text)) categories.add('profile');
  if (INTENT_PATTERNS.conditions.test(text)) categories.add('conditions');
  if (INTENT_PATTERNS.allergies.test(text)) categories.add('allergies');
  // Avoid attaching unrelated profile vitals when user mentions "in my profile" solely to ask about allergies or conditions
  if (
    !isSummaryRequest &&
    categories.has('profile') &&
    (categories.has('allergies') || categories.has('conditions')) &&
    !/\b(age|old am i|dob|date of birth|gender|height|weight|bmi|blood group|blood type|vitals|basic health|about me|my info)\b/i.test(text)
  ) {
    categories.delete('profile');
  }
  if (INTENT_PATTERNS.medications.test(text)) categories.add('medications');
  if (INTENT_PATTERNS.reports.test(text) || hasAttachments) categories.add('reports');
  if (INTENT_PATTERNS.compareReports.test(text)) {
    categories.add('reports');
    categories.add('compareReports');
  }
  if (INTENT_PATTERNS.vaccines.test(text)) categories.add('vaccines');
  if (INTENT_PATTERNS.appointments.test(text)) categories.add('appointments');
  if (INTENT_PATTERNS.familyHistory.test(text)) categories.add('familyHistory');
  if (INTENT_PATTERNS.timeline.test(text)) {
    categories.add('timeline');
    categories.add('reports');
    categories.add('appointments');
  }

  // Context-aware follow-up handling: inspect recent user/AI turns if message uses pronouns or is very short
  const recentContextText = Array.isArray(history)
    ? history
        .filter((m) => m && !m.isError && typeof m.text === 'string')
        .slice(-4)
        .map((m) => m.text)
        .join(' ')
    : '';

  const isFollowUp = FOLLOW_UP_PATTERN.test(text) || text.split(/\s+/).length <= 5;
  if (isFollowUp && recentContextText) {
    if (categories.has('reports') && /\b(diabetes|sugar|glucose|hba1c|cholesterol|heart|blood pressure|hypertension|thyroid|anemia|kidney|liver)\b/i.test(recentContextText)) {
      categories.add('profile');
      categories.add('conditions');
    }
    if (categories.size === 0) {
      if (INTENT_PATTERNS.reports.test(recentContextText)) categories.add('reports');
      if (INTENT_PATTERNS.medications.test(recentContextText)) categories.add('medications');
      if (INTENT_PATTERNS.allergies.test(recentContextText)) categories.add('allergies');
      if (INTENT_PATTERNS.vaccines.test(recentContextText)) categories.add('vaccines');
      if (INTENT_PATTERNS.familyHistory.test(recentContextText)) categories.add('familyHistory');
      if (INTENT_PATTERNS.conditions.test(recentContextText)) categories.add('conditions');
      if (INTENT_PATTERNS.profile.test(recentContextText)) categories.add('profile');
    }
  }

  // Broad fallback when asking a personal question without hitting a specific keyword
  if (categories.size === 0 && PERSONAL_TRIGGER_PATTERN.test(text)) {
    categories.add('profile');
    categories.add('conditions');
    categories.add('allergies');
    categories.add('medications');
    categories.add('reports');
  }

  // Check if user asks to discuss parameters with a doctor -> include vitals/profile, reports, meds, allergies
  if (/\b(discuss with my doctor|ask my doctor|health parameters|doctor visit|prepare for my appointment)\b/i.test(text)) {
    categories.add('profile');
    categories.add('allergies');
    categories.add('medications');
    categories.add('reports');
    categories.add('conditions');
  }

  const wantsCompare = categories.has('compareReports');
  const needsPersonalData = categories.size > 0;

  return {
    needsPersonalData,
    wantsCompare,
    categories: Array.from(categories),
    queryKeywords: extractReportTopicKeywords(`${text} ${isFollowUp ? recentContextText : ''}`),
  };
}

function extractReportTopicKeywords(text = '') {
  const lower = String(text).toLowerCase();
  return REPORT_TOPIC_KEYWORDS.filter((kw) => lower.includes(kw));
}

// Strip unnecessary personal identifiers (name, email, phone, address, healthId, photo, policy numbers)
export function sanitizeProfileForAI(profile) {
  if (!profile || typeof profile !== 'object') return null;

  const age = typeof profile.age === 'number' ? profile.age : calculateAgeFromDob(profile.dob);
  const sanitized = {};

  if (age !== null && age !== undefined) sanitized.ageYears = age;
  if (profile.gender) sanitized.gender = String(profile.gender);
  if (profile.bloodGroup) sanitized.bloodGroup = String(profile.bloodGroup);
  if (profile.height) sanitized.height = String(profile.height);
  if (profile.weight) sanitized.weight = String(profile.weight);

  // Calculate BMI strictly from existing numeric height (cm) and weight (kg) when both present
  const hMatch = String(profile.height || '').match(/(\d+(?:\.\d+)?)\s*cm/i);
  const wMatch = String(profile.weight || '').match(/(\d+(?:\.\d+)?)\s*kg/i);
  if (hMatch && wMatch) {
    const heightM = Number(hMatch[1]) / 100;
    const weightKg = Number(wMatch[1]);
    if (heightM > 0.5 && heightM < 2.6 && weightKg > 1 && weightKg < 500) {
      sanitized.bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
    }
  }

  if (Array.isArray(profile.allergies)) {
    sanitized.allergies = profile.allergies.filter((a) => typeof a === 'string' && a.trim()).map((a) => a.trim());
  }

  if (Array.isArray(profile.conditions)) {
    sanitized.conditions = profile.conditions.filter((c) => typeof c === 'string' && c.trim()).map((c) => c.trim());
  }

  return Object.keys(sanitized).length > 0 ? sanitized : null;
}

export function sanitizeRecordForAI(record) {
  if (!record || typeof record !== 'object') return null;
  const out = {
    id: record.id || undefined,
    title: record.title || 'Untitled Report',
    type: record.type || 'Medical Report',
    date: record.date || 'Date not recorded',
    status: record.status || 'Unknown',
    fileType: record.fileType || undefined,
  };
  if (record.aiSummary) out.aiSummary = String(record.aiSummary);
  if (record.extractedText) {
    // Limit text length to avoid blowing up context window
    out.extractedText = String(record.extractedText).slice(0, 12000);
  }
  if (Array.isArray(record.labResults) && record.labResults.length > 0) {
    out.labResults = record.labResults;
  } else if (record.labValues && typeof record.labValues === 'object') {
    out.labValues = record.labValues;
  }
  if (Array.isArray(record.timeline) && record.timeline.length > 0) {
    out.timeline = record.timeline.map((evt) =>
      String(evt)
        .replace(/\bby\s+Dr\.\s+[A-Za-z .]+/gi, 'by Physician')
    );
  }
  if (Array.isArray(record.clinicalNotes) && record.clinicalNotes.length > 0) {
    out.clinicalNotes = record.clinicalNotes.map((n) => ({
      date: n?.date || 'Undated',
      note: typeof n === 'string' ? n : String(n?.text || ''),
    })).filter((n) => n.note);
  }
  return out;
}

export function sanitizeMedicationForAI(med) {
  if (!med || typeof med !== 'object') return null;
  return {
    name: med.name || 'Unnamed Medication',
    dosage: med.dosage || 'Not specified',
    timing: med.timing || 'Not specified',
    frequency: med.frequency || 'Not specified',
    duration: med.duration || 'Not specified',
    status: med.status || 'Unknown',
    timeOfDay: med.timeOfDay || undefined,
    purpose: med.purpose || undefined,
  };
}

export function sanitizeVaccineForAI(v) {
  if (!v || typeof v !== 'object') return null;
  return {
    name: v.name || 'Unnamed Vaccine',
    dose: v.dose || 'Not specified',
    date: v.date || 'Date not recorded',
    status: v.status || 'Unknown',
  };
}

export function sanitizeAppointmentForAI(a) {
  if (!a || typeof a !== 'object') return null;
  return {
    specialty: a.specialty || 'General',
    date: a.date || 'Date not recorded',
    time: a.time || undefined,
    status: a.status || 'Unknown',
    type: a.type || undefined,
    reason: a.reason || undefined,
  };
}

export function sanitizeFamilyMemberForAI(member) {
  if (!member || typeof member !== 'object') return null;
  return {
    relation: member.relation || 'Relative',
    age: member.age ?? undefined,
    bloodGroup: member.bloodGroup || undefined,
    conditions: Array.isArray(member.conditions) ? member.conditions : [],
  };
}

export function selectRelevantReports(records = [], query = '', wantsCompare = false, topicKeywords = []) {
  if (!Array.isArray(records) || records.length === 0) return [];

  // Sort newest first by date string (YYYY-MM-DD sorts lexicographically)
  const sorted = [...records].sort((a, b) => String(b?.date || '').localeCompare(String(a?.date || '')));
  const lowerQuery = String(query || '').toLowerCase();
  const explicitKeywords = topicKeywords.length > 0 ? topicKeywords : extractReportTopicKeywords(lowerQuery);

  // If comparing or asking for a broad summary, return up to 6 matching (or newest) reports
  if (wantsCompare) {
    if (explicitKeywords.length > 0) {
      const matched = sorted.filter((r) => {
        const hay = `${r.title || ''} ${r.type || ''} ${r.aiSummary || ''} ${r.extractedText || ''}`.toLowerCase();
        return explicitKeywords.some((kw) => hay.includes(kw));
      });
      if (matched.length >= 2) return matched.slice(0, 4);
      if (matched.length === 1) {
        const rest = sorted.filter((r) => r.id !== matched[0].id);
        return [matched[0], ...rest].slice(0, 4);
      }
    }
    return sorted.slice(0, 4);
  }

  if (/\b(latest|recent|last|newest)\b/i.test(lowerQuery) && explicitKeywords.length > 0) {
    const matched = sorted.filter((r) => {
      const hay = `${r.title || ''} ${r.type || ''} ${r.aiSummary || ''}`.toLowerCase();
      return explicitKeywords.some((kw) => hay.includes(kw));
    });
    if (matched.length > 0) return matched.slice(0, 2);
  }

  if (explicitKeywords.length > 0) {
    const matched = sorted.filter((r) => {
      const hay = `${r.title || ''} ${r.type || ''} ${r.aiSummary || ''} ${r.extractedText || ''}`.toLowerCase();
      return explicitKeywords.some((kw) => hay.includes(kw));
    });
    if (matched.length > 0) return matched.slice(0, 4);
  }

  return sorted.slice(0, 5);
}

export function formatClinicalContextForPrompt(bundle) {
  if (!bundle || !bundle.categories || bundle.categories.length === 0) {
    return '';
  }

  const lines = [
    'AUTHORIZED PATIENT HEALTH RECORD CONTEXT (de-identified — personal identifiers removed for privacy):',
    `Data source: ${bundle.source === 'firebase' ? 'Authenticated Firebase EHR' : 'Active patient session records (demo mode)'}`,
    `Retrieved categories: ${bundle.categories.join(', ')}`,
    'CRITICAL ACCURACY RULE: Only state facts explicitly listed below. If a requested detail, lab parameter, cholesterol value, condition, or comparison report is NOT listed below, explicitly state that it is not available in the patient\'s current records. NEVER invent, estimate, or assume missing values.',
  ];

  const cats = new Set(bundle.categories);
  const data = bundle.data || {};

  if (cats.has('profile')) {
    lines.push('\n[Patient Basic Profile]');
    if (data.profile) {
      const p = data.profile;
      lines.push(JSON.stringify(p));
      if (!p.bloodGroup) lines.push('- Blood group: NOT RECORDED');
    } else {
      lines.push('NOT AVAILABLE IN RECORDS.');
    }
  }

  if (cats.has('conditions')) {
    lines.push('\n[Existing Medical Conditions]');
    const conds = data.conditions || data.profile?.conditions;
    if (Array.isArray(conds) && conds.length > 0) {
      lines.push(conds.map((c) => `- ${c}`).join('\n'));
    } else {
      lines.push('No existing medical conditions are recorded in the patient profile.');
    }
  }

  if (cats.has('allergies')) {
    lines.push('\n[Known Allergies]');
    if (Array.isArray(data.allergies) && data.allergies.length > 0) {
      lines.push(data.allergies.map((a) => `- ${a}`).join('\n'));
    } else {
      lines.push('No allergies are recorded in the patient profile.');
    }
  }

  if (cats.has('medications')) {
    lines.push('\n[Prescriptions & Medications]');
    if (Array.isArray(data.medications) && data.medications.length > 0) {
      lines.push(JSON.stringify(data.medications));
    } else {
      lines.push('No medications or prescriptions found in the available records.');
    }
  }

  if (cats.has('reports')) {
    lines.push('\n[Uploaded Medical Reports & Lab Results]');
    if (Array.isArray(data.reports) && data.reports.length > 0) {
      lines.push(JSON.stringify(data.reports));
      if (bundle.wantsCompare && data.reports.length < 2) {
        lines.push('NOTE: Only 1 report was found for comparison. Clearly explain that a previous comparable report is not available yet.');
      }
    } else {
      lines.push('No uploaded medical reports found in the available records.');
    }
    if (Array.isArray(bundle.attachedReportNames) && bundle.attachedReportNames.length > 0) {
      lines.push(`Attached live report file(s) provided with this message: ${bundle.attachedReportNames.join(', ')}`);
    }
  }

  if (cats.has('vaccines')) {
    lines.push('\n[Vaccination History]');
    if (Array.isArray(data.vaccines) && data.vaccines.length > 0) {
      lines.push(JSON.stringify(data.vaccines));
    } else {
      lines.push('No vaccination records found.');
    }
    if (Array.isArray(data.recommendedVaccines) && data.recommendedVaccines.length > 0) {
      lines.push(`Recommended/Due boosters: ${JSON.stringify(data.recommendedVaccines)}`);
    }
  }

  if (cats.has('appointments')) {
    lines.push('\n[Appointments]');
    if (Array.isArray(data.appointments) && data.appointments.length > 0) {
      lines.push(JSON.stringify(data.appointments));
    } else {
      lines.push('No appointments found in the available records.');
    }
  }

  if (cats.has('familyHistory')) {
    lines.push('\n[Family Medical History]');
    if (Array.isArray(data.familyHistory) && data.familyHistory.length > 0) {
      lines.push(JSON.stringify(data.familyHistory));
    } else {
      lines.push('No family medical history records found.');
    }
  }

  if (cats.has('timeline')) {
    lines.push('\n[Medical Timeline Highlights]');
    const timelineItems = [];
    if (Array.isArray(data.reports)) {
      data.reports.forEach((r) => {
        timelineItems.push(`${r.date}: ${r.title} (${r.type}, ${r.status})`);
      });
    }
    if (Array.isArray(data.appointments)) {
      data.appointments.forEach((a) => {
        timelineItems.push(`${a.date}: ${a.specialty} visit (${a.status}) - ${a.reason || 'Consultation'}`);
      });
    }
    if (Array.isArray(data.vaccines)) {
      data.vaccines.forEach((v) => {
        timelineItems.push(`${v.date}: Vaccination - ${v.name} (${v.dose})`);
      });
    }
    if (timelineItems.length > 0) {
      timelineItems.sort((a, b) => b.localeCompare(a));
      lines.push(timelineItems.map((i) => `- ${i}`).join('\n'));
    } else {
      lines.push('No timeline entries found.');
    }
  }

  return lines.join('\n');
}
