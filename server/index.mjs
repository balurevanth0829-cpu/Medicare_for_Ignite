import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  MAX_ATTACHMENTS_PER_REQUEST,
  buildDocumentExtractionPrompt,
  buildSystemInstruction,
  buildUserMessageParts,
  detectEmergencyQuery,
  formatChatHistoryForGemini,
  parseExtractionJson,
  redactSecrets,
  validateAndNormalizeAttachment,
} from './aiHelpers.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Load .env from project root without adding extra dependencies
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, '.env'));
loadEnvFile(path.join(ROOT_DIR, '.env.local'));

const PORT = Number(process.env.API_PORT || process.env.PORT || 3001);
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
const FIREBASE_WEB_API_KEY = (process.env.FIREBASE_WEB_API_KEY || process.env.VITE_FIREBASE_API_KEY || '').trim();
const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
);

const MAX_BODY_BYTES = 26 * 1024 * 1024; // 26 MB JSON envelope for up to 10MB base64 file + history
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const rateLimitMap = new Map();
const tokenCache = new Map(); // cached by SHA-256 hash of token

let genAI = null;
function getGeminiClient() {
  if (!GEMINI_API_KEY) {
    return null;
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  }
  return genAI;
}

function setSecurityHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function checkRateLimit(key) {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now - entry.windowStart >= RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(key, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        const err = new Error('Request payload exceeds the allowed size limit.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        const err = new Error('Invalid JSON request body.');
        err.statusCode = 400;
        reject(err);
      }
    });

    req.on('error', reject);
  });
}

async function verifyFirebaseIdToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    const err = new Error('Authentication required. Please sign in to use Medicare AI.');
    err.statusCode = 401;
    throw err;
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length < 20) {
    const err = new Error('Invalid authentication token.');
    err.statusCode = 401;
    throw err;
  }

  if (!FIREBASE_WEB_API_KEY) {
    const err = new Error('Server Firebase configuration is incomplete.');
    err.statusCode = 500;
    throw err;
  }

  const cacheKey = crypto.createHash('sha256').update(idToken).digest('hex');
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.uid;
  }

  const verifyResp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!verifyResp.ok) {
    const err = new Error('Your login session has expired or is invalid. Please sign in again.');
    err.statusCode = 401;
    throw err;
  }

  const data = await verifyResp.json();
  const uid = data?.users?.[0]?.localId;
  if (!uid) {
    const err = new Error('Unable to verify authenticated user.');
    err.statusCode = 401;
    throw err;
  }

  // Cache verified token for 5 minutes (keep memory bounded)
  if (tokenCache.size > 500) {
    tokenCache.clear();
  }
  tokenCache.set(cacheKey, { uid, expiresAt: Date.now() + 5 * 60 * 1000 });
  return uid;
}

function classifyBackendAIError(error) {
  const status = error?.status || error?.statusCode;
  const msg = String(error?.message || '').toLowerCase();

  if (status === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('rate limit') || msg.includes('resource_exhausted')) {
    return {
      statusCode: 429,
      message: 'Medicare AI is temporarily busy due to API rate limits. Please wait a moment and try again.',
    };
  }

  if (status === 401 || status === 403 || msg.includes('api key not valid') || msg.includes('permission') || msg.includes('unauthorized')) {
    return {
      statusCode: 503,
      message: 'The AI service credentials are invalid or lack permission. Please verify GEMINI_API_KEY on the backend server.',
    };
  }

  if (msg.includes('fetch failed') || msg.includes('enotfound') || msg.includes('econnreset') || msg.includes('network')) {
    return {
      statusCode: 503,
      message: 'The AI service is currently unreachable. Please check the server network connection and try again.',
    };
  }

  if (msg.includes('mime') || msg.includes('unsupported') || msg.includes('invalid argument')) {
    return {
      statusCode: 400,
      message: 'The attached medical document could not be processed. Please upload a clear JPG, JPEG, PNG, WebP, PDF, or TXT file under 10 MB.',
    };
  }

  return {
    statusCode: 502,
    message: 'Medicare AI could not generate a response right now. Please try again in a moment.',
  };
}

function ensureEmergencyNotice(text) {
  const lower = String(text || '').toLowerCase();
  const mentionsEmergency =
    lower.includes('emergency') || lower.includes('108') || lower.includes('112') || lower.includes('911');
  if (mentionsEmergency) return text;

  return [
    '> **Urgent Safety Notice:** If you are experiencing a medical emergency, please **call local emergency services immediately** (e.g., **108 / 112** in India or **911** in the US) or go to the nearest emergency room.',
    '',
    text,
  ].join('\n');
}

async function handleHealth(req, res) {
  sendJson(res, 200, {
    ok: true,
    service: 'medicare-ai-backend',
    aiConfigured: Boolean(GEMINI_API_KEY),
    model: GEMINI_MODEL,
    supportedFormats: ['JPG', 'JPEG', 'PNG', 'WebP', 'PDF', 'TXT', 'CSV', 'JSON'],
    maxFileSizeMB: 10,
  });
}

async function handleExtractDocument(req, res) {
  const uid = await verifyFirebaseIdToken(req);
  if (!checkRateLimit(`extract:${uid}`)) {
    sendJson(res, 429, { ok: false, error: 'Too many requests. Please wait a minute before trying again.' });
    return;
  }

  const client = getGeminiClient();
  if (!client) {
    sendJson(res, 503, {
      ok: false,
      error: 'AI document analysis is not configured yet. Add GEMINI_API_KEY to your server .env file and restart the backend server.',
    });
    return;
  }

  const body = await readJsonBody(req);
  const validation = validateAndNormalizeAttachment(body?.attachment);
  if (!validation.valid) {
    sendJson(res, 400, { ok: false, error: validation.reason });
    return;
  }

  const { attachment } = validation;
  const languageName = String(body?.languageName || 'English (US)').slice(0, 40);

  try {
    const model = client.getGenerativeModel({ model: GEMINI_MODEL });
    const prompt = buildDocumentExtractionPrompt(attachment.name, languageName);
    const parts = buildUserMessageParts(prompt, [attachment]);
    const result = await model.generateContent(parts);
    const rawText = result?.response?.text?.()?.trim();

    if (!rawText) {
      sendJson(res, 502, { ok: false, error: 'Could not extract readable text from the uploaded document.' });
      return;
    }

    const extraction = parseExtractionJson(rawText);
    sendJson(res, 200, {
      ok: true,
      name: attachment.name,
      mimeType: attachment.mimeType,
      extraction,
    });
  } catch (error) {
    console.error(`[Medicare Backend] Document extraction failed: ${redactSecrets(error?.message)}`);
    const mapped = classifyBackendAIError(error);
    sendJson(res, mapped.statusCode, { ok: false, error: mapped.message });
  }
}

async function handleChat(req, res) {
  const uid = await verifyFirebaseIdToken(req);
  if (!checkRateLimit(`chat:${uid}`)) {
    sendJson(res, 429, { ok: false, error: 'Too many requests. Please wait a minute before sending another message.' });
    return;
  }

  const body = await readJsonBody(req);
  const rawQuery = typeof body?.query === 'string' ? body.query.trim() : '';
  const rawAttachments = Array.isArray(body?.attachments) ? body.attachments : [];
  const mode = body?.mode === 'personal' ? 'personal' : 'general';
  const consentGranted = Boolean(body?.consentGranted);
  const languageName = String(body?.languageName || 'English (US)').slice(0, 40);
  const history = Array.isArray(body?.history) ? body.history : [];
  const documentContexts = Array.isArray(body?.documentContexts) ? body.documentContexts : [];
  const personalContextText = mode === 'personal' && consentGranted ? String(body?.personalContextText || '') : '';

  if (rawAttachments.length > MAX_ATTACHMENTS_PER_REQUEST) {
    sendJson(res, 400, {
      ok: false,
      error: `Please attach at most ${MAX_ATTACHMENTS_PER_REQUEST} medical files per message.`,
    });
    return;
  }

  const normalizedAttachments = [];
  for (const rawAtt of rawAttachments) {
    const result = validateAndNormalizeAttachment(rawAtt);
    if (!result.valid) {
      sendJson(res, 400, { ok: false, error: result.reason });
      return;
    }
    normalizedAttachments.push(result.attachment);
  }

  if (!rawQuery && normalizedAttachments.length === 0) {
    sendJson(res, 400, { ok: false, error: 'Please enter a health question or attach a medical document.' });
    return;
  }

  if (mode === 'personal' && !consentGranted) {
    sendJson(res, 403, {
      ok: false,
      type: 'consent_required',
      error: 'Please grant permission before accessing your personal health records.',
    });
    return;
  }

  const effectiveQuery =
    rawQuery ||
    'Please explain the attached medical document in simple English, highlight any abnormal values when reference ranges are printed, explain medical terms, and list questions to discuss with a doctor.';
  const isEmergency = detectEmergencyQuery(effectiveQuery);

  const client = getGeminiClient();
  if (!client) {
    if (isEmergency) {
      sendJson(res, 503, {
        ok: false,
        type: 'emergency',
        error:
          'Medicare AI is not configured yet (missing server GEMINI_API_KEY). However, your message mentions possible emergency symptoms — please call local emergency services (108/112 in India, 911 in the US) or go to the nearest emergency room immediately.',
      });
      return;
    }
    sendJson(res, 503, {
      ok: false,
      error:
        'Medicare AI service is not configured yet. Please add GEMINI_API_KEY to your project .env file (without VITE_ prefix) and restart the backend server.',
    });
    return;
  }

  try {
    const systemInstruction = buildSystemInstruction({
      mode,
      languageName,
      personalContextText,
      documentContexts,
      isEmergency,
    });

    const model = client.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction,
    });

    const chatHistory = formatChatHistoryForGemini(history);
    const chat = model.startChat({ history: chatHistory });
    const messageParts = buildUserMessageParts(effectiveQuery, normalizedAttachments);
    const result = await chat.sendMessage(messageParts);
    const rawReply = result?.response?.text?.()?.trim();

    if (!rawReply) {
      sendJson(res, 502, {
        ok: false,
        error: 'The AI service returned an empty response. Please try rephrasing your question.',
      });
      return;
    }

    const finalReply = isEmergency ? ensureEmergencyNotice(rawReply) : rawReply;
    sendJson(res, 200, {
      ok: true,
      type: isEmergency ? 'emergency' : 'standard',
      text: finalReply,
      mode,
    });
  } catch (error) {
    console.error(`[Medicare Backend] Chat request failed: ${redactSecrets(error?.message)}`);
    const mapped = classifyBackendAIError(error);
    sendJson(res, mapped.statusCode, {
      ok: false,
      type: isEmergency ? 'emergency' : 'error',
      error: isEmergency
        ? `${mapped.message} Because your message mentions urgent symptoms, please call local emergency services (108/112 or 911) or seek immediate medical care.`
        : mapped.message,
    });
  }
}

const server = http.createServer(async (req, res) => {
  setSecurityHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = reqUrl.pathname;

  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      await handleHealth(req, res);
      return;
    }
    if (req.method === 'POST' && pathname === '/api/chat') {
      await handleChat(req, res);
      return;
    }
    if (req.method === 'POST' && pathname === '/api/documents/extract') {
      await handleExtractDocument(req, res);
      return;
    }
    sendJson(res, 404, { ok: false, error: 'Endpoint not found.' });
  } catch (err) {
    const statusCode = err?.statusCode || 500;
    const message = statusCode < 500 ? err.message : 'Internal server error.';
    if (statusCode >= 500) {
      console.error(`[Medicare Backend] Unhandled error: ${redactSecrets(err?.message)}`);
    }
    sendJson(res, statusCode, { ok: false, error: message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(
    `[Medicare AI Backend] Listening on http://127.0.0.1:${PORT} | model=${GEMINI_MODEL} | aiConfigured=${Boolean(GEMINI_API_KEY)}`
  );
  if (!GEMINI_API_KEY) {
    console.warn(
      '[Medicare AI Backend] GEMINI_API_KEY is not set in .env. Set GEMINI_API_KEY=<your-key> (server-only, no VITE_ prefix) to enable AI responses.'
    );
  }
});
