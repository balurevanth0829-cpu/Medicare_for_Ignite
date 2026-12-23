import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  formatHealthDetailsDate,
  hasSavedHealthDetails,
  normalizeHealthDetailsRecord,
  validateHealthDetails,
} from '../src/services/healthDetailsHelpers.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

test('validateHealthDetails accepts valid integer and decimal values', () => {
  const intResult = validateHealthDetails({
    weight: '70',
    height: '175',
    systolicBP: '120',
    diastolicBP: '80',
  });
  assert.equal(intResult.valid, true);
  assert.deepEqual(intResult.errors, {});
  assert.deepEqual(intResult.values, {
    weight: 70,
    height: 175,
    systolicBP: 120,
    diastolicBP: 80,
  });

  const decResult = validateHealthDetails({
    weight: '68.5',
    height: '172.3',
    systolicBP: '118',
    diastolicBP: '76',
  });
  assert.equal(decResult.valid, true);
  assert.deepEqual(decResult.values, {
    weight: 68.5,
    height: 172.3,
    systolicBP: 118,
    diastolicBP: 76,
  });
});

test('validateHealthDetails rejects empty and whitespace-only values', () => {
  const result = validateHealthDetails({
    weight: '',
    height: '   ',
    systolicBP: null,
    diastolicBP: undefined,
  });
  assert.equal(result.valid, false);
  assert.equal(result.values, null);
  assert.ok(result.errors.weight);
  assert.ok(result.errors.height);
  assert.ok(result.errors.systolicBP);
  assert.ok(result.errors.diastolicBP);
});

test('validateHealthDetails rejects zero and negative values for all fields', () => {
  const zeros = validateHealthDetails({
    weight: '0',
    height: '0.0',
    systolicBP: '0',
    diastolicBP: '0',
  });
  assert.equal(zeros.valid, false);
  assert.ok(zeros.errors.weight);
  assert.ok(zeros.errors.height);
  assert.ok(zeros.errors.systolicBP);
  assert.ok(zeros.errors.diastolicBP);

  const negatives = validateHealthDetails({
    weight: '-65',
    height: '-170',
    systolicBP: '-120',
    diastolicBP: '-80',
  });
  assert.equal(negatives.valid, false);
  assert.ok(negatives.errors.weight);
  assert.ok(negatives.errors.height);
  assert.ok(negatives.errors.systolicBP);
  assert.ok(negatives.errors.diastolicBP);
});

test('validateHealthDetails requires positive whole numbers for blood pressure', () => {
  const decimalBP = validateHealthDetails({
    weight: '72.4',
    height: '180.5',
    systolicBP: '120.5',
    diastolicBP: '80.2',
  });
  assert.equal(decimalBP.valid, false);
  assert.equal(decimalBP.errors.weight, undefined);
  assert.equal(decimalBP.errors.height, undefined);
  assert.match(decimalBP.errors.systolicBP, /whole number/i);
  assert.match(decimalBP.errors.diastolicBP, /whole number/i);
});

test('validateHealthDetails rejects invalid non-numeric and badInput values', () => {
  const bad = validateHealthDetails(
    { weight: 'abc', height: '1e2', systolicBP: '120', diastolicBP: '' },
    { diastolicBP: true }
  );
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.weight);
  assert.ok(bad.errors.height);
  assert.ok(bad.errors.diastolicBP);
});

test('validateHealthDetails enforces systolic BP higher than diastolic BP', () => {
  const equalBP = validateHealthDetails({
    weight: '70',
    height: '175',
    systolicBP: '90',
    diastolicBP: '90',
  });
  assert.equal(equalBP.valid, false);
  assert.match(equalBP.errors.systolicBP, /higher than diastolic/i);

  const lowerSystolic = validateHealthDetails({
    weight: '70',
    height: '175',
    systolicBP: '75',
    diastolicBP: '110',
  });
  assert.equal(lowerSystolic.valid, false);
  assert.match(lowerSystolic.errors.systolicBP, /higher than diastolic/i);
});

test('normalizeHealthDetailsRecord parses Firestore Timestamps and rejects incomplete records', () => {
  const sampleDate = new Date('2026-12-20T10:30:00.000Z');
  const fromNested = normalizeHealthDetailsRecord({
    healthDetails: {
      weight: 67.5,
      height: 170.2,
      systolicBP: 122,
      diastolicBP: 78,
      updatedAt: { toDate: () => sampleDate },
    },
  });
  assert.deepEqual(fromNested, {
    weight: 67.5,
    height: 170.2,
    systolicBP: 122,
    diastolicBP: 78,
    updatedAt: sampleDate.toISOString(),
  });
  assert.equal(hasSavedHealthDetails(fromNested), true);
  assert.ok(formatHealthDetailsDate(fromNested.updatedAt).length > 0);

  const fromSeconds = normalizeHealthDetailsRecord({
    weight: '70 kg',
    height: '175 cm',
    systolicBP: 120,
    diastolicBP: 80,
    healthDetailsUpdatedAt: { seconds: 1766226600 },
  });
  assert.equal(fromSeconds.weight, 70);
  assert.equal(fromSeconds.height, 175);
  assert.equal(hasSavedHealthDetails(fromSeconds), true);

  assert.equal(normalizeHealthDetailsRecord({ weight: '70 kg', height: '175 cm' }), null);
  assert.equal(normalizeHealthDetailsRecord({}), null);
  assert.equal(hasSavedHealthDetails(null), false);
});

test('Firestore rules enforce owner-only access and validate healthDetails schema', () => {
  const rules = fs.readFileSync(path.join(ROOT_DIR, 'firestore.rules'), 'utf8');
  assert.match(rules, /function isOwner\(patientId\)/);
  assert.match(rules, /request\.auth\.uid == patientId/);
  assert.match(rules, /allow read: if isOwner\(patientId\)/);
  assert.match(rules, /isValidHealthDetails\(request\.resource\.data\)/);
  assert.match(rules, /data\.healthDetails\.systolicBP > data\.healthDetails\.diastolicBP/);
  assert.match(rules, /data\.healthDetails\.systolicBP is int/);
  assert.match(rules, /data\.healthDetails\.diastolicBP is int/);
});

test('Doctor Portal navigation is removed and patient appointments remain wired', () => {
  const activeUiFiles = [
    'src/App.jsx',
    'src/components/Sidebar.jsx',
    'src/components/PatientLogin.jsx',
    'src/components/Landing.jsx',
    'src/components/PatientDashboard.jsx',
    'src/components/patient/PatientHome.jsx',
  ];

  for (const relPath of activeUiFiles) {
    const content = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    assert.doesNotMatch(content, /Doctor Portal/i, `Found "Doctor Portal" in ${relPath}`);
    assert.doesNotMatch(content, /\/login\/doctor/i, `Found "/login/doctor" in ${relPath}`);
    assert.doesNotMatch(content, /\/dashboard\/doctor/i, `Found "/dashboard/doctor" in ${relPath}`);
  }

  const patientDashboard = fs.readFileSync(path.join(ROOT_DIR, 'src/components/PatientDashboard.jsx'), 'utf8');
  assert.match(patientDashboard, /path="\/appointments"/);
  assert.match(patientDashboard, /PatientAppointments/);

  const sidebar = fs.readFileSync(path.join(ROOT_DIR, 'src/components/Sidebar.jsx'), 'utf8');
  assert.match(sidebar, /\/dashboard\/patient\/appointments/);
});

test('Health details are never persisted in localStorage', () => {
  const contextContent = fs.readFileSync(path.join(ROOT_DIR, 'src/context/MediLinkContext.jsx'), 'utf8');
  const homeContent = fs.readFileSync(path.join(ROOT_DIR, 'src/components/patient/PatientHome.jsx'), 'utf8');
  assert.doesNotMatch(contextContent, /localStorage\s*[.[]/i);
  assert.doesNotMatch(contextContent, /sessionStorage\s*[.[]/i);
  assert.doesNotMatch(homeContent, /localStorage\s*[.[]/i);
  assert.doesNotMatch(homeContent, /sessionStorage\s*[.[]/i);
});
