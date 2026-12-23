// Pure server-side helpers for Medicare AI backend.
// No secret keys are ever hardcoded or logged here.

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'text/plain',
  'text/csv',
  'application/json',
]);

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_ATTACHMENTS_PER_REQUEST = 3;
export const MAX_TEXT_LENGTH = 25000;
export const MAX_DOCUMENT_CONTEXT_LENGTH = 16000;

export const MEDICARE_AI_SYSTEM_PROMPT = `You are Medicare AI, a healthcare information assistant.

Your purpose is to help users understand general health information, medical reports, prescriptions and healthcare-related questions.

Always:
- Understand the user's question before answering.
- Give clear, simple and understandable answers.
- Use the uploaded medical documents when answering document-related questions.
- Explain difficult medical terminology in simple language.
- Never fabricate medical results, medicine details or diagnoses.
- Clearly mention when information is insufficient.
- Do not prescribe medicines or recommend changing dosages.
- Do not claim to diagnose or replace a qualified doctor.
- Recommend consulting a qualified healthcare professional for diagnosis and treatment.
- For emergency symptoms, advise the user to seek immediate medical attention.
- Protect the user's personal and medical information.
- Do not expose another user's medical information.

Give helpful, accurate and responsible answers.`;

const EMERGENCY_PATTERNS = [
  /\bchest\s+(pain|tightness|pressure)\b/i,
  /\b(difficulty|trouble)\s+breathing\b/i,
  /\bshortness\s+of\s+breath\b/i,
  /\b(cannot|can't)\s+breathe\b/i,
  /\bstroke\b/i,
  /\bfacial\s+drooping\b/i,
  /\bslurred\s+speech\b/i,
  /\b(severe|uncontrolled)\s+bleeding\b/i,
  /\bunconscious\b/i,
  /\bpassed\s+out\b/i,
  /\bfainted\s+and\s+not\s+waking\b/i,
  /\bheart\s+attack\b/i,
  /\bcardiac\s+arrest\b/i,
  /\bseizure\b/i,
  /\bchoking\b/i,
  /\banaphylaxis\b/i,
  /\bsevere\s+allergic\s+reaction\b/i,
  /\bthroat\s+swelling\b/i,
  /\boverdose\b/i,
  /\b(suicidal|kill\s+myself|self[- ]harm)\b/i,
];

export function detectEmergencyQuery(query = '') {
  const text = String(query || '');
  return EMERGENCY_PATTERNS.some((pattern) => pattern.test(text));
}

export function sanitizeFileName(fileName = 'document') {
  const base = String(fileName || 'document').split(/[\\/]/).pop() || 'document';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.{2,}/g, '.');
  return cleaned.slice(0, 120) || 'document';
}

export function stripUnnecessaryPII(text = '') {
  return String(text || '')
    // Strip email addresses
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[email redacted]')
    // Strip explicitly labeled phone numbers without touching lab values/dates
    .replace(/(phone|mobile|tel|contact)\s*[:=-]\s*\+?[0-9][0-9\s\-()]{7,18}/gi, '$1: [redacted]')
    // Strip explicitly labeled personal identifiers
    .replace(/(patient\s*name|full\s*name|email|address|health\s*id|aadhaar|ssn)\s*[:=-]\s*[^\n,;]{1,80}/gi, '$1: [redacted]');
}

export function hasValidMagicBytes(bytes, mimeType) {
  if (!bytes || bytes.length < 4) return false;
  if (mimeType === 'application/pdf') {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF
  }
  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 && // R
      bytes[1] === 0x49 && // I
      bytes[2] === 0x46 && // F
      bytes[3] === 0x46 && // F
      bytes[8] === 0x57 && // W
      bytes[9] === 0x45 && // E
      bytes[10] === 0x42 && // B
      bytes[11] === 0x50 // P
    );
  }
  return true;
}

export function validateAndNormalizeAttachment(att) {
  if (!att || typeof att !== 'object') {
    return { valid: false, reason: 'Invalid attachment payload.' };
  }

  const mimeType = String(att.mimeType || '').toLowerCase().trim();
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      reason: 'Unsupported file format. Allowed formats: PDF, JPG, JPEG, PNG, WebP, TXT, CSV, JSON.',
    };
  }

  const name = sanitizeFileName(att.name || 'document');
  const isText = mimeType === 'text/plain' || mimeType === 'text/csv' || mimeType === 'application/json';

  if (att.kind === 'text' || isText) {
    const rawText = typeof att.textContent === 'string' ? att.textContent : '';
    if (!rawText.trim()) {
      return { valid: false, reason: `The attached document "${name}" is empty.` };
    }
    return {
      valid: true,
      attachment: {
        name,
        mimeType,
        kind: 'text',
        textContent: stripUnnecessaryPII(rawText).slice(0, MAX_TEXT_LENGTH),
      },
    };
  }

  if (att.kind === 'inlineData' && typeof att.base64Data === 'string' && att.base64Data.length > 0) {
    const cleanBase64 = att.base64Data.replace(/\s+/g, '');
    let buffer;
    try {
      buffer = Buffer.from(cleanBase64, 'base64');
    } catch {
      return { valid: false, reason: `Unable to decode "${name}".` };
    }
    if (!buffer || buffer.length === 0) {
      return { valid: false, reason: `The attached file "${name}" is empty.` };
    }
    if (buffer.length > MAX_FILE_SIZE_BYTES) {
      return { valid: false, reason: `"${name}" exceeds the 10 MB file size limit.` };
    }
    if (!hasValidMagicBytes(buffer, mimeType)) {
      return {
        valid: false,
        reason: `The contents of "${name}" do not match the declared ${mimeType} format.`,
      };
    }
    return {
      valid: true,
      attachment: {
        name,
        mimeType,
        kind: 'inlineData',
        base64Data: cleanBase64,
        byteLength: buffer.length,
      },
    };
  }

  return { valid: false, reason: `Invalid attachment content for "${name}".` };
}

export function buildSystemInstruction({
  mode = 'general',
  languageName = 'English (US)',
  personalContextText = '',
  documentContexts = [],
  isEmergency = false,
}) {
  const sections = [
    MEDICARE_AI_SYSTEM_PROMPT,
    `Response Language: Always respond clearly in ${String(languageName || 'English (US)').slice(0, 40)}.`,
    [
      'Formatting & Scope Guidelines:',
      '- Use clean Markdown: short ### headings, concise bullet points, bold key terms, and simple tables when explaining lab parameters or comparing values.',
      '- Answer questions about general health information, common symptoms and possible causes, basic health awareness, healthy lifestyle and nutrition, general medicine information, medical report explanations, prescription explanations, preventive healthcare, and general first-aid information.',
      '- When explaining uploaded documents: clearly highlight abnormal values (High/Low) only when reliable printed reference ranges are available, explain medical jargon in plain language, and explicitly state what is missing or unreadable without guessing.',
      '- End with one brief disclaimer reminding the user that this information is educational and not a substitute for professional medical advice.',
    ].join('\n'),
  ];

  if (isEmergency) {
    sections.push(
      'URGENT EMERGENCY CONTEXT: The user message mentions potential emergency warning signs. Start immediately by clearly advising them to seek urgent emergency medical attention (call local emergency services such as 108/112 in India or 911 in the US, or go to the nearest emergency department), do not drive themselves if unwell, and provide only calm, safe immediate guidance while awaiting help.'
    );
  }

  if (mode === 'personal') {
    const safePersonalContext = personalContextText
      ? stripUnnecessaryPII(String(personalContextText)).slice(0, 14000)
      : 'No personal medical records were available or matched for this question.';
    sections.push(
      [
        'MODE: MY PERSONAL HEALTH (Consent Granted)',
        'You are helping the signed-in user understand ONLY their own authorized, de-identified health records and uploaded medical documents.',
        safePersonalContext,
        'Strict Accuracy: Use ONLY facts explicitly present in the context above, uploaded documents, or earlier turns of this conversation. If a requested detail is not present, clearly state that the information is insufficient or not recorded.',
      ].join('\n\n')
    );
  } else {
    sections.push(
      'MODE: GENERAL HEALTH QUESTIONS — Do NOT claim access to the user\'s saved personal profile or records unless they explicitly uploaded/attached a document in this conversation. If they ask about their saved records, politely suggest switching to "My Personal Health" mode and granting consent.'
    );
  }

  if (Array.isArray(documentContexts) && documentContexts.length > 0) {
    const docBlocks = documentContexts
      .slice(-4)
      .filter((d) => d && (d.extractedContent || d.summary))
      .map((d, idx) => {
        const safeName = sanitizeFileName(d.name || `Document_${idx + 1}`);
        const content = stripUnnecessaryPII(
          String(d.extractedContent || d.summary || '')
        ).slice(0, Math.floor(MAX_DOCUMENT_CONTEXT_LENGTH / Math.min(documentContexts.length, 4)));
        return `### Uploaded Document ${idx + 1}: ${safeName}\n${content}`;
      });

    if (docBlocks.length > 0) {
      sections.push(
        [
          'UPLOADED MEDICAL DOCUMENTS IN THIS CONVERSATION (base document-related answers strictly on these actual contents):',
          ...docBlocks,
        ].join('\n\n')
      );
    }
  }

  return sections.join('\n\n');
}

export function formatChatHistoryForGemini(history = []) {
  if (!Array.isArray(history)) return [];
  const formatted = [];
  const recent = history.slice(-24);

  for (const msg of recent) {
    if (!msg || msg.isError || msg.isConsentNotice) continue;
    const text = typeof msg.text === 'string' ? stripUnnecessaryPII(msg.text.trim()) : '';
    if (!text) continue;

    const role = msg.sender === 'user' ? 'user' : msg.sender === 'ai' ? 'model' : null;
    if (!role) continue;

    if (formatted.length === 0 && role !== 'user') continue;

    const last = formatted[formatted.length - 1];
    if (last && last.role === role) {
      last.parts[0].text = `${last.parts[0].text}\n\n${text}`;
    } else {
      formatted.push({ role, parts: [{ text }] });
    }
  }

  while (formatted.length > 0 && formatted[formatted.length - 1].role !== 'model') {
    formatted.pop();
  }

  return formatted;
}

export function buildUserMessageParts(queryText, attachments = []) {
  const parts = [];
  let prompt = stripUnnecessaryPII(String(queryText || '').trim());

  const textAttachments = [];
  const binaryAttachments = [];

  for (const att of attachments) {
    if (!att) continue;
    if (att.kind === 'text' && att.textContent) {
      textAttachments.push(att);
    } else if (att.kind === 'inlineData' && att.base64Data && att.mimeType) {
      binaryAttachments.push(att);
    }
  }

  if (textAttachments.length > 0) {
    const sections = textAttachments.map(
      (att) =>
        `\n\n--- ATTACHED MEDICAL DOCUMENT: ${att.name} (${att.mimeType}) ---\n${att.textContent}\n--- END OF DOCUMENT ---`
    );
    prompt = `${prompt}${sections.join('')}`;
  }

  parts.push({ text: prompt });

  for (const att of binaryAttachments) {
    parts.push({
      inlineData: {
        data: att.base64Data,
        mimeType: att.mimeType,
      },
    });
  }

  return parts;
}

export function buildDocumentExtractionPrompt(fileName, languageName = 'English (US)') {
  return [
    MEDICARE_AI_SYSTEM_PROMPT,
    `Analyze the attached medical document ("${sanitizeFileName(fileName)}") and respond ONLY with a valid JSON object (no markdown fences) in ${languageName} using this exact schema:`,
    `{
  "documentType": "e.g., Blood Test Report, Prescription, Imaging Report, Discharge Summary, or Unclear Document",
  "documentDate": "printed date string or null if not visible",
  "summary": "clear plain-English summary of what is actually shown in the document",
  "extractedText": "accurate transcription of key visible clinical details, findings, test results, and medicines (never invent unreadable text)",
  "labResults": [
    {
      "testName": "exact test name",
      "value": "exact printed value",
      "unit": "unit or empty string",
      "referenceRange": "exact printed reference range or 'Not provided'",
      "status": "Normal | High | Low | Abnormal | Unknown (only use High/Low/Abnormal when a reliable printed range or lab flag is present)"
    }
  ],
  "medications": [
    {
      "name": "exact printed medicine name",
      "details": "exact printed strength/directions if clearly readable, else 'Unclear - confirm with doctor/pharmacist'"
    }
  ],
  "termExplanations": [
    {
      "term": "medical term from the document",
      "meaning": "simple English explanation"
    }
  ],
  "missingOrUnclear": ["list of any blurry, cut off, or missing details"],
  "questionsForDoctor": ["helpful questions to ask a qualified doctor about this document"]
}`,
    'STRICT RULE: Never invent, guess, or fabricate values, reference ranges, dates, or diagnoses. If the document is not a medical document or is unreadable, say so clearly in "summary" and leave arrays empty.',
  ].join('\n\n');
}

export function parseExtractionJson(rawText = '') {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object') {
      return {
        documentType: String(parsed.documentType || 'Medical Document'),
        documentDate: parsed.documentDate || null,
        summary: String(parsed.summary || '').trim(),
        extractedText: String(parsed.extractedText || '').trim(),
        labResults: Array.isArray(parsed.labResults) ? parsed.labResults : [],
        medications: Array.isArray(parsed.medications) ? parsed.medications : [],
        termExplanations: Array.isArray(parsed.termExplanations) ? parsed.termExplanations : [],
        missingOrUnclear: Array.isArray(parsed.missingOrUnclear) ? parsed.missingOrUnclear : [],
        questionsForDoctor: Array.isArray(parsed.questionsForDoctor) ? parsed.questionsForDoctor : [],
      };
    }
  } catch {
    // Fall back to keeping raw extracted text when model returns prose instead of strict JSON
  }

  return {
    documentType: 'Medical Document',
    documentDate: null,
    summary: cleaned.slice(0, 1200),
    extractedText: cleaned.slice(0, MAX_DOCUMENT_CONTEXT_LENGTH),
    labResults: [],
    medications: [],
    termExplanations: [],
    missingOrUnclear: ['Structured extraction could not be fully parsed; review the extracted text carefully.'],
    questionsForDoctor: [],
  };
}

export function redactSecrets(message = '') {
  return String(message || '')
    .replace(/AIza[0-9A-Za-z\-_]+/g, '[redacted]')
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [redacted]');
}
