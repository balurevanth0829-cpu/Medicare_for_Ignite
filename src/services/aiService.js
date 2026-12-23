import { auth } from '../firebase';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function stripMarkdownForSpeech(text = '') {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\|/g, ', ')
    .replace(/^[#>\-*+]\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[-]{3,}/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function getAuthHeaders() {
  const user = auth?.currentUser;
  if (!user) {
    const err = new Error('Please log in to use Medicare AI.');
    err.statusCode = 401;
    throw err;
  }
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

function formatDocumentExtractionForContext(extraction, name) {
  if (!extraction || typeof extraction !== 'object') return '';
  const lines = [`Document: ${name || 'Medical Document'}`];
  if (extraction.documentType) lines.push(`Type: ${extraction.documentType}`);
  if (extraction.documentDate) lines.push(`Printed Date: ${extraction.documentDate}`);
  if (extraction.summary) lines.push(`Summary: ${extraction.summary}`);

  if (Array.isArray(extraction.labResults) && extraction.labResults.length > 0) {
    lines.push('Lab Results:');
    for (const row of extraction.labResults) {
      lines.push(
        `- ${row.testName || 'Test'}: ${row.value ?? 'N/A'} ${row.unit || ''} | Reference Range: ${row.referenceRange || 'Not provided'} | Status: ${row.status || 'Unknown'}`.trim()
      );
    }
  }

  if (Array.isArray(extraction.medications) && extraction.medications.length > 0) {
    lines.push('Medications Printed:');
    for (const med of extraction.medications) {
      lines.push(`- ${med.name || 'Medicine'}: ${med.details || 'Not specified'}`);
    }
  }

  if (Array.isArray(extraction.termExplanations) && extraction.termExplanations.length > 0) {
    lines.push('Medical Terms:');
    for (const item of extraction.termExplanations) {
      lines.push(`- ${item.term}: ${item.meaning}`);
    }
  }

  if (extraction.extractedText) {
    lines.push(`Extracted Content:\n${String(extraction.extractedText).slice(0, 8000)}`);
  }

  if (Array.isArray(extraction.missingOrUnclear) && extraction.missingOrUnclear.length > 0) {
    lines.push(`Missing or Unclear: ${extraction.missingOrUnclear.join('; ')}`);
  }

  return lines.join('\n');
}

export async function fetchAIHealthStatus() {
  try {
    const resp = await fetch(`${API_BASE}/api/health`, { method: 'GET' });
    if (!resp.ok) {
      return { reachable: false, aiConfigured: false };
    }
    const data = await resp.json();
    return {
      reachable: true,
      aiConfigured: Boolean(data?.aiConfigured),
      model: data?.model || '',
      supportedFormats: Array.isArray(data?.supportedFormats) ? data.supportedFormats : [],
    };
  } catch {
    return { reachable: false, aiConfigured: false };
  }
}

export async function extractMedicalDocument(attachment, languageName = 'English (US)') {
  if (!attachment) {
    return { ok: false, error: 'No medical document provided.' };
  }

  try {
    const headers = await getAuthHeaders();
    const resp = await fetch(`${API_BASE}/api/documents/extract`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        attachment,
        languageName,
      }),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data?.ok) {
      return {
        ok: false,
        statusCode: resp.status,
        error: data?.error || 'Could not extract information from the uploaded document.',
      };
    }

    const extraction = data.extraction || {};
    return {
      ok: true,
      name: data.name || attachment.name,
      mimeType: data.mimeType || attachment.mimeType,
      extraction,
      extractedContent: formatDocumentExtractionForContext(extraction, data.name || attachment.name),
    };
  } catch (err) {
    if (err?.statusCode === 401) {
      return { ok: false, statusCode: 401, error: err.message };
    }
    return {
      ok: false,
      error:
        'Unable to reach the Medicare AI backend server. Make sure the backend server is running (`npm run server`) and try again.',
    };
  }
}

export const generateAIResponse = async (query, context = {}) => {
  const trimmedQuery = typeof query === 'string' ? query.trim() : '';
  const attachments = Array.isArray(context.attachments) ? context.attachments : [];
  const documentContexts = Array.isArray(context.documentContexts) ? context.documentContexts : [];

  if (!trimmedQuery && attachments.length === 0) {
    return {
      type: 'error',
      text: 'Please enter a message or attach a medical document before sending.',
    };
  }

  const mode = context.mode === 'personal' ? 'personal' : 'general';
  if (mode === 'personal' && context.consentGranted === false) {
    return {
      type: 'consent_required',
      text: 'Please grant permission first so Medicare AI can securely review your authorized health records in **My Personal Health** mode.',
    };
  }

  try {
    const headers = await getAuthHeaders();
    const resp = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        query: trimmedQuery,
        mode,
        consentGranted: Boolean(context.consentGranted),
        personalContextText: mode === 'personal' ? context.personalContextText || '' : '',
        attachments,
        documentContexts: documentContexts.map((d) => ({
          name: d.name,
          mimeType: d.mimeType,
          summary: d.summary || d.extraction?.summary || '',
          extractedContent: d.extractedContent || '',
        })),
        history: Array.isArray(context.history) ? context.history : [],
        languageName: context.languageName || 'English (US)',
      }),
    });

    const data = await resp.json().catch(() => ({}));

    if (resp.status === 403 && data?.type === 'consent_required') {
      return {
        type: 'consent_required',
        text: data.error || 'Consent is required before accessing personal health records.',
      };
    }

    if (!resp.ok || !data?.ok) {
      return {
        type: data?.type === 'emergency' ? 'emergency' : 'error',
        text:
          data?.error ||
          'Medicare AI service is currently unavailable. Please try again in a moment.',
      };
    }

    return {
      type: data.type || 'standard',
      text: data.text,
      mode: data.mode || mode,
    };
  } catch (err) {
    if (err?.statusCode === 401) {
      return { type: 'error', text: err.message };
    }
    return {
      type: 'error',
      text:
        'Unable to reach the Medicare AI backend server. Please ensure the backend server is running (`npm run server`) and check your internet connection.',
    };
  }
};
