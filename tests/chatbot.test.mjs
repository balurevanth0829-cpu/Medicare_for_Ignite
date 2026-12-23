import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertAuthorizedPatientPath,
  assertMatchingPatientUid,
  classifyPersonalDataIntent,
  formatClinicalContextForPrompt,
  isPersonalHealthQuery,
  sanitizeAppointmentForAI,
  sanitizeFamilyMemberForAI,
  sanitizeFileName,
  sanitizeProfileForAI,
  sanitizeRecordForAI,
  selectRelevantReports,
  validateReportFile,
} from '../src/services/patientDataCore.js';

// --- Privacy & Authorization Tests ---

test('Patient A cannot access Patient B UID', () => {
  assert.equal(assertMatchingPatientUid('patientA', 'patientA'), 'patientA');
  assert.throws(
    () => assertMatchingPatientUid('patientA', 'patientB'),
    /patient ID mismatch/i
  );
  assert.throws(
    () => assertMatchingPatientUid(null, 'patientB'),
    /Authentication required/i
  );
});

test('Patient A cannot access Patient B Storage paths or traverse directories', () => {
  assert.equal(
    assertAuthorizedPatientPath('patientA', 'patients/patientA/reports/r1/blood.pdf'),
    'patients/patientA/reports/r1/blood.pdf'
  );
  assert.throws(
    () => assertAuthorizedPatientPath('patientA', 'patients/patientB/reports/r1/blood.pdf'),
    /does not belong/i
  );
  assert.throws(
    () => assertAuthorizedPatientPath('patientA', 'patients/patientA/../patientB/reports/r1/blood.pdf'),
    /Invalid medical report storage path/i
  );
  assert.throws(
    () => assertAuthorizedPatientPath('patientA', 'reports/r1/blood.pdf'),
    /does not belong/i
  );
});

test('PII is stripped from patient profile, records, appointments, and family history', () => {
  const sanitizedProfile = sanitizeProfileForAI({
    name: 'Vinay Kumar',
    healthId: 'ML-2026-7G5K9',
    email: 'vinay@example.com',
    phone: '+91 98765 43210',
    address: 'Banjara Hills, Hyderabad',
    photo: '/patient-avatar.png',
    dob: '2005-08-14',
    gender: 'Male',
    bloodGroup: 'O+',
    height: '175 cm',
    weight: '70 kg',
    allergies: ['Penicillin', 'Dust'],
  });

  assert.equal(sanitizedProfile.name, undefined);
  assert.equal(sanitizedProfile.email, undefined);
  assert.equal(sanitizedProfile.phone, undefined);
  assert.equal(sanitizedProfile.address, undefined);
  assert.equal(sanitizedProfile.healthId, undefined);
  assert.equal(sanitizedProfile.photo, undefined);
  assert.equal(sanitizedProfile.bloodGroup, 'O+');
  assert.equal(sanitizedProfile.bmi, 22.9);
  assert.ok(typeof sanitizedProfile.ageYears === 'number' && sanitizedProfile.ageYears >= 20);
  assert.deepEqual(sanitizedProfile.allergies, ['Penicillin', 'Dust']);

  const sanitizedRecord = sanitizeRecordForAI({
    id: 'r1',
    title: 'Blood Test (CBC)',
    type: 'Blood Reports',
    date: '2026-06-10',
    status: 'Verified',
    doctor: 'Dr. Priya',
    aiSummary: 'Hemoglobin 14.5 g/dL.',
    timeline: ['Uploaded by Dr. Christian Barnard', 'AI Analysis Complete'],
    clinicalNotes: [{ id: 'cn1', text: 'Normal count', author: 'Dr. Priya', date: '2026-06-11' }],
  });
  assert.equal(sanitizedRecord.doctor, undefined);
  assert.equal(sanitizedRecord.clinicalNotes[0].author, undefined);
  assert.equal(sanitizedRecord.timeline[0], 'Uploaded by Physician');

  const sanitizedAppt = sanitizeAppointmentForAI({
    patientName: 'Vinay Kumar',
    patientId: 'ML-2026-7G5K9',
    doctor: 'Dr. Christian Barnard',
    specialty: 'Cardiologist',
    date: '2026-09-10',
    status: 'Upcoming',
    reason: 'Routine Heart Checkup',
  });
  assert.equal(sanitizedAppt.patientName, undefined);
  assert.equal(sanitizedAppt.patientId, undefined);
  assert.equal(sanitizedAppt.doctor, undefined);
  assert.equal(sanitizedAppt.specialty, 'Cardiologist');

  const sanitizedFam = sanitizeFamilyMemberForAI({
    name: 'Rajesh Kumar',
    relation: 'Father',
    age: 48,
    bloodGroup: 'O+',
    conditions: ['Hypertension'],
  });
  assert.equal(sanitizedFam.name, undefined);
  assert.equal(sanitizedFam.relation, 'Father');
});

// --- Selective Retrieval & Follow-Up Context Tests ---

test('General medical questions do not trigger unnecessary personal data retrieval', () => {
  assert.equal(isPersonalHealthQuery('What is diabetes?'), false);
  assert.equal(isPersonalHealthQuery('What causes high blood pressure?'), false);
  assert.equal(isPersonalHealthQuery('What foods are good for heart health?'), false);

  const intent1 = classifyPersonalDataIntent('What is diabetes?');
  assert.equal(intent1.needsPersonalData, false);
  assert.deepEqual(intent1.categories, []);

  const intent2 = classifyPersonalDataIntent('What foods are good for heart health?');
  assert.equal(intent2.needsPersonalData, false);
});

test('Personal queries retrieve only relevant categories', () => {
  const bloodGroup = classifyPersonalDataIntent('What is my blood group?');
  assert.equal(bloodGroup.needsPersonalData, true);
  assert.deepEqual(bloodGroup.categories, ['profile']);

  const meds = classifyPersonalDataIntent('What medications am I currently taking?');
  assert.deepEqual(meds.categories, ['medications']);

  const allergies = classifyPersonalDataIntent('What allergies are recorded in my profile?');
  assert.deepEqual(allergies.categories, ['allergies']);

  const latestBlood = classifyPersonalDataIntent('Explain my latest blood report');
  assert.ok(latestBlood.categories.includes('reports'));
  assert.equal(latestBlood.wantsCompare, false);

  const compare = classifyPersonalDataIntent('Compare my previous and latest blood reports');
  assert.ok(compare.categories.includes('reports'));
  assert.equal(compare.wantsCompare, true);

  const summary = classifyPersonalDataIntent('Summarize my health records');
  assert.ok(summary.categories.includes('profile'));
  assert.ok(summary.categories.includes('medications'));
  assert.ok(summary.categories.includes('reports'));
  assert.ok(summary.categories.includes('vaccines'));
  assert.ok(summary.categories.includes('allergies'));
});

test('Follow-up pronoun context carries over accurately', () => {
  const history = [
    { sender: 'user', text: 'What is diabetes?' },
    { sender: 'ai', text: 'Diabetes is a chronic condition affecting blood sugar regulation.' },
    { sender: 'user', text: 'What are its symptoms?' },
    { sender: 'ai', text: 'Common symptoms include increased thirst, frequent urination, and fatigue.' },
  ];

  const followUp = classifyPersonalDataIntent('Can you compare this with my medical report?', history);
  assert.equal(followUp.needsPersonalData, true);
  assert.ok(followUp.categories.includes('reports'));
  assert.ok(followUp.categories.includes('profile'));
  assert.ok(followUp.categories.includes('conditions'));
});

test('Missing records are explicitly marked so AI never fabricates data', () => {
  const text = formatClinicalContextForPrompt({
    source: 'firebase',
    categories: ['conditions', 'reports'],
    wantsCompare: true,
    data: {
      conditions: [],
      reports: [{ title: 'Blood Test (CBC)', date: '2026-06-10', type: 'Blood Reports', status: 'Verified' }],
    },
  });

  assert.match(text, /No existing medical conditions are recorded/i);
  assert.match(text, /Only 1 report was found for comparison/i);
  assert.match(text, /NEVER invent, estimate, or assume missing values/i);
});

test('Report selection sorts newest first and selects comparable reports', () => {
  const records = [
    { id: 'r1', title: 'Old Blood Test', type: 'Blood Reports', date: '2025-11-01' },
    { id: 'r2', title: 'Brain MRI', type: 'MRI', date: '2026-06-12' },
    { id: 'r3', title: 'Latest Blood Test (CBC)', type: 'Blood Reports', date: '2026-06-10' },
  ];

  const bloodCompare = selectRelevantReports(records, 'Compare my previous and latest blood reports', true);
  assert.equal(bloodCompare.length, 2);
  assert.equal(bloodCompare[0].id, 'r3');
  assert.equal(bloodCompare[1].id, 'r1');

  const latestMri = selectRelevantReports(records, 'Explain my latest MRI report', false);
  assert.equal(latestMri[0].id, 'r2');
});

test('Report validation accepts valid PDF/image/text files and rejects invalid ones', () => {
  assert.equal(validateReportFile({ name: 'cbc.pdf', type: 'application/pdf', size: 102400 }).valid, true);
  assert.equal(validateReportFile({ name: 'scan.png', type: 'image/png', size: 204800 }).valid, true);
  assert.equal(validateReportFile({ name: 'lab.txt', type: 'text/plain', size: 512 }).valid, true);
  assert.equal(validateReportFile({ name: 'malware.exe', type: 'application/x-msdownload', size: 1024 }).valid, false);
  assert.equal(validateReportFile({ name: 'empty.pdf', type: 'application/pdf', size: 0 }).valid, false);
  assert.equal(validateReportFile({ name: 'huge.pdf', type: 'application/pdf', size: 15 * 1024 * 1024 }).valid, false);
  assert.equal(sanitizeFileName('../../evil name?.pdf'), 'evil_name_.pdf');
});
