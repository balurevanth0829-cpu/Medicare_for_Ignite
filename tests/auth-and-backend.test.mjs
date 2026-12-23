import assert from 'node:assert/strict';
import test from 'node:test';
import {
  generateHealthId,
  mapFirebaseAuthError,
  sanitizeProfileForFirestore,
  validateLoginForm,
  validateSignUpForm,
} from '../src/services/authHelpers.js';
import {
  MEDICARE_AI_SYSTEM_PROMPT,
  buildSystemInstruction,
  detectEmergencyQuery,
  formatChatHistoryForGemini,
  hasValidMagicBytes,
  parseExtractionJson,
  redactSecrets,
  stripUnnecessaryPII,
  validateAndNormalizeAttachment,
} from '../server/aiHelpers.mjs';

test('Login validation checks email format and required fields', () => {
  assert.equal(validateLoginForm({ email: '', password: 'secret' }).valid, false);
  assert.equal(validateLoginForm({ email: 'not-an-email', password: 'secret' }).valid, false);
  assert.equal(validateLoginForm({ email: 'user@example.com', password: '' }).valid, false);
  assert.equal(validateLoginForm({ email: ' user@example.com ', password: 'secret' }).valid, true);
});

test('Sign Up validation checks all fields, password length, and matching passwords', () => {
  assert.equal(
    validateSignUpForm({ fullName: 'A', email: 'a@b.com', password: 'password', confirmPassword: 'password' }).valid,
    false
  );
  assert.equal(
    validateSignUpForm({ fullName: 'Test User', email: 'bad', password: 'password', confirmPassword: 'password' }).valid,
    false
  );
  assert.equal(
    validateSignUpForm({ fullName: 'Test User', email: 'a@b.com', password: '123', confirmPassword: '123' }).valid,
    false
  );
  assert.equal(
    validateSignUpForm({ fullName: 'Test User', email: 'a@b.com', password: 'password1', confirmPassword: 'password2' }).valid,
    false
  );
  assert.equal(
    validateSignUpForm({ fullName: 'Test User', email: 'a@b.com', password: 'password1', confirmPassword: 'password1' }).valid,
    true
  );
});

test('Firebase Auth errors map to clear user-friendly messages and actions', () => {
  const wrongPw = mapFirebaseAuthError({ code: 'auth/wrong-password' }, 'login');
  assert.match(wrongPw.message, /incorrect password/i);

  const notFound = mapFirebaseAuthError({ code: 'auth/user-not-found' }, 'login');
  assert.match(notFound.message, /sign up/i);
  assert.equal(notFound.suggestAction, 'signup');

  const exists = mapFirebaseAuthError({ code: 'auth/email-already-in-use' }, 'signup');
  assert.match(exists.message, /already exists/i);
  assert.equal(exists.suggestAction, 'login');
});

test('Profile sanitizer never allows plain-text passwords in Firestore', () => {
  const clean = sanitizeProfileForFirestore({
    name: 'Test Patient',
    email: 'patient@example.com',
    password: 'secret-password',
    confirmPassword: 'secret-password',
    oldPassword: 'old',
    newPassword: 'new',
  });
  assert.equal(clean.password, undefined);
  assert.equal(clean.confirmPassword, undefined);
  assert.equal(clean.oldPassword, undefined);
  assert.equal(clean.newPassword, undefined);
  assert.equal(clean.name, 'Test Patient');
  assert.match(generateHealthId('abc123def'), /^ML-\d{4}-ABC12$/);
});

test('Medicare AI backend includes exact safety instructions and document context', () => {
  assert.match(MEDICARE_AI_SYSTEM_PROMPT, /You are Medicare AI, a healthcare information assistant\./);
  assert.match(MEDICARE_AI_SYSTEM_PROMPT, /Never fabricate medical results/i);
  assert.match(MEDICARE_AI_SYSTEM_PROMPT, /Do not prescribe medicines or recommend changing dosages/i);

  const prompt = buildSystemInstruction({
    mode: 'general',
    languageName: 'English (US)',
    documentContexts: [{ name: 'blood_test.pdf', extractedContent: 'Hemoglobin: 11.2 g/dL (Ref: 13.0-17.0)' }],
  });
  assert.match(prompt, /You are Medicare AI, a healthcare information assistant\./);
  assert.match(prompt, /blood_test\.pdf/);
  assert.match(prompt, /Hemoglobin: 11\.2 g\/dL/);
});

test('Emergency detection and PII/secret redaction work properly', () => {
  assert.equal(detectEmergencyQuery('I am having severe chest pain and difficulty breathing'), true);
  assert.equal(detectEmergencyQuery('What foods help lower cholesterol?'), false);

  const scrubbed = stripUnnecessaryPII('Email: test@example.com\nPhone: +91 9876543210\nHemoglobin: 14.2 g/dL');
  assert.doesNotMatch(scrubbed, /test@example\.com/);
  assert.doesNotMatch(scrubbed, /9876543210/);
  assert.match(scrubbed, /Hemoglobin: 14\.2 g\/dL/);

  assert.doesNotMatch(redactSecrets('error with AIzaSyDUMMYKEY1234567890'), /AIzaSyDUMMYKEY/);
});

test('Attachment validation verifies MIME types and magic bytes', () => {
  const validPdf = Buffer.from('%PDF-1.7 test content').toString('base64');
  assert.equal(
    validateAndNormalizeAttachment({
      name: 'lab.pdf',
      mimeType: 'application/pdf',
      kind: 'inlineData',
      base64Data: validPdf,
    }).valid,
    true
  );

  const fakePdf = Buffer.from('not a real pdf').toString('base64');
  assert.equal(
    validateAndNormalizeAttachment({
      name: 'fake.pdf',
      mimeType: 'application/pdf',
      kind: 'inlineData',
      base64Data: fakePdf,
    }).valid,
    false
  );

  assert.equal(hasValidMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'image/png'), true);
  assert.equal(hasValidMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg'), true);
});

test('Gemini chat history preserves turn alternation and extraction parser handles JSON/fences', () => {
  const history = formatChatHistoryForGemini([
    { sender: 'ai', text: 'Welcome' },
    { sender: 'user', text: 'What is hemoglobin?' },
    { sender: 'ai', text: 'Hemoglobin carries oxygen.' },
    { sender: 'user', text: 'Unanswered follow-up' },
  ]);
  assert.equal(history.length, 2);
  assert.equal(history[0].role, 'user');
  assert.equal(history[1].role, 'model');

  const parsed = parseExtractionJson('```json\n{"documentType":"Blood Test","summary":"CBC report","labResults":[{"testName":"Hb","value":"14.2","unit":"g/dL","referenceRange":"13-17","status":"Normal"}]}\n```');
  assert.equal(parsed.documentType, 'Blood Test');
  assert.equal(parsed.labResults.length, 1);
  assert.equal(parsed.labResults[0].status, 'Normal');
});
