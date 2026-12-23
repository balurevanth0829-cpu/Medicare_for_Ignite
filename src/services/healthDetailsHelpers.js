// Pure, framework-agnostic validation and normalization helpers for Patient Health Details.
// Contains NO Firebase SDK imports so it can be unit-tested directly in Node.

const POSITIVE_DECIMAL_PATTERN = /^\d+(\.\d+)?$/;
const POSITIVE_INTEGER_PATTERN = /^\d+$/;

function normalizeRawString(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

/**
 * Validates Patient Health Details form input values.
 * @param {Object} input
 * @param {string|number} input.weight - Weight in kg (positive number, decimals allowed)
 * @param {string|number} input.height - Height in cm (positive number, decimals allowed)
 * @param {string|number} input.systolicBP - Systolic BP in mmHg (positive whole number)
 * @param {string|number} input.diastolicBP - Diastolic BP in mmHg (positive whole number)
 * @param {Object} [badInputs] - Optional map of field flags where browser native number input reported badInput
 * @returns {{ valid: boolean, errors: Record<string, string>, values: { weight: number, height: number, systolicBP: number, diastolicBP: number } | null }}
 */
export function validateHealthDetails(input = {}, badInputs = {}) {
  const errors = {};

  const rawWeight = normalizeRawString(input.weight);
  const rawHeight = normalizeRawString(input.height);
  const rawSystolic = normalizeRawString(input.systolicBP);
  const rawDiastolic = normalizeRawString(input.diastolicBP);

  let parsedWeight = null;
  if (badInputs.weight) {
    errors.weight = 'Please enter a valid number for weight (kg).';
  } else if (!rawWeight) {
    errors.weight = 'Weight is required.';
  } else if (rawWeight.startsWith('-')) {
    errors.weight = 'Weight must be a positive value greater than 0.';
  } else if (!POSITIVE_DECIMAL_PATTERN.test(rawWeight)) {
    errors.weight = 'Please enter a valid positive number for weight (decimals allowed).';
  } else {
    const num = Number(rawWeight);
    if (!Number.isFinite(num) || num <= 0) {
      errors.weight = 'Weight must be greater than 0 kg.';
    } else {
      parsedWeight = num;
    }
  }

  let parsedHeight = null;
  if (badInputs.height) {
    errors.height = 'Please enter a valid number for height (cm).';
  } else if (!rawHeight) {
    errors.height = 'Height is required.';
  } else if (rawHeight.startsWith('-')) {
    errors.height = 'Height must be a positive value greater than 0.';
  } else if (!POSITIVE_DECIMAL_PATTERN.test(rawHeight)) {
    errors.height = 'Please enter a valid positive number for height (decimals allowed).';
  } else {
    const num = Number(rawHeight);
    if (!Number.isFinite(num) || num <= 0) {
      errors.height = 'Height must be greater than 0 cm.';
    } else {
      parsedHeight = num;
    }
  }

  let parsedSystolic = null;
  if (badInputs.systolicBP) {
    errors.systolicBP = 'Please enter a valid whole number for systolic blood pressure.';
  } else if (!rawSystolic) {
    errors.systolicBP = 'Systolic blood pressure is required.';
  } else if (rawSystolic.startsWith('-')) {
    errors.systolicBP = 'Systolic blood pressure must be a positive whole number.';
  } else if (!POSITIVE_INTEGER_PATTERN.test(rawSystolic)) {
    errors.systolicBP = 'Systolic blood pressure must be a positive whole number (no decimals).';
  } else {
    const num = Number(rawSystolic);
    if (!Number.isInteger(num) || num <= 0) {
      errors.systolicBP = 'Systolic blood pressure must be greater than 0 mmHg.';
    } else {
      parsedSystolic = num;
    }
  }

  let parsedDiastolic = null;
  if (badInputs.diastolicBP) {
    errors.diastolicBP = 'Please enter a valid whole number for diastolic blood pressure.';
  } else if (!rawDiastolic) {
    errors.diastolicBP = 'Diastolic blood pressure is required.';
  } else if (rawDiastolic.startsWith('-')) {
    errors.diastolicBP = 'Diastolic blood pressure must be a positive whole number.';
  } else if (!POSITIVE_INTEGER_PATTERN.test(rawDiastolic)) {
    errors.diastolicBP = 'Diastolic blood pressure must be a positive whole number (no decimals).';
  } else {
    const num = Number(rawDiastolic);
    if (!Number.isInteger(num) || num <= 0) {
      errors.diastolicBP = 'Diastolic blood pressure must be greater than 0 mmHg.';
    } else {
      parsedDiastolic = num;
    }
  }

  if (parsedSystolic !== null && parsedDiastolic !== null && parsedSystolic <= parsedDiastolic) {
    errors.systolicBP = 'Systolic blood pressure must be higher than diastolic blood pressure.';
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    values: valid
      ? {
          weight: parsedWeight,
          height: parsedHeight,
          systolicBP: parsedSystolic,
          diastolicBP: parsedDiastolic,
        }
      : null,
  };
}

/**
 * Converts a Firestore Timestamp, Date, ISO string, or epoch ms into a JS Date object.
 */
export function toDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value.toDate === 'function') {
    const d = value.toDate();
    return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
  }
  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const d = new Date(value.seconds * 1000);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

/**
 * Formats a timestamp value for display as a readable date & time string.
 */
export function formatHealthDetailsDate(value) {
  const date = toDateValue(value);
  if (!date) return '';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function parsePositiveNumber(val) {
  if (typeof val === 'number') {
    return Number.isFinite(val) && val > 0 ? val : null;
  }
  if (typeof val === 'string') {
    const match = val.trim().match(/^(\d+(?:\.\d+)?)(?:\s*(?:kg|cm|mmhg))?$/i);
    if (!match) return null;
    const num = Number(match[1]);
    return Number.isFinite(num) && num > 0 ? num : null;
  }
  return null;
}

/**
 * Extracts normalized health details from a Firestore `patients/{uid}` document.
 * Returns null if all four required health metrics are not saved yet.
 */
export function normalizeHealthDetailsRecord(patientDoc) {
  if (!patientDoc || typeof patientDoc !== 'object') return null;

  const nested =
    patientDoc.healthDetails && typeof patientDoc.healthDetails === 'object'
      ? patientDoc.healthDetails
      : null;

  const weight = parsePositiveNumber(nested?.weight ?? patientDoc.weightKg ?? patientDoc.weight);
  const height = parsePositiveNumber(nested?.height ?? patientDoc.heightCm ?? patientDoc.height);
  const systolicBP = parsePositiveNumber(nested?.systolicBP ?? patientDoc.systolicBP);
  const diastolicBP = parsePositiveNumber(nested?.diastolicBP ?? patientDoc.diastolicBP);

  if (
    weight === null ||
    height === null ||
    systolicBP === null ||
    diastolicBP === null ||
    !Number.isInteger(systolicBP) ||
    !Number.isInteger(diastolicBP)
  ) {
    return null;
  }

  const rawUpdated =
    nested?.updatedAt ?? patientDoc.healthDetailsUpdatedAt ?? patientDoc.updatedAt ?? null;
  const updatedAtDate = toDateValue(rawUpdated);

  return {
    weight,
    height,
    systolicBP,
    diastolicBP,
    updatedAt: updatedAtDate ? updatedAtDate.toISOString() : null,
  };
}

export function hasSavedHealthDetails(details) {
  if (!details || typeof details !== 'object') return false;
  return (
    typeof details.weight === 'number' &&
    details.weight > 0 &&
    typeof details.height === 'number' &&
    details.height > 0 &&
    typeof details.systolicBP === 'number' &&
    Number.isInteger(details.systolicBP) &&
    details.systolicBP > 0 &&
    typeof details.diastolicBP === 'number' &&
    Number.isInteger(details.diastolicBP) &&
    details.diastolicBP > 0
  );
}
