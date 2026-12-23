// Pure, framework-agnostic authentication validation and error-mapping helpers.
// Safe to import in both React components and Node.js unit tests.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email = '') {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function validateLoginForm({ email = '', password = '' } = {}) {
  const cleanEmail = String(email || '').trim();
  if (!cleanEmail) {
    return { valid: false, error: 'Please enter your email ID.' };
  }
  if (!isValidEmail(cleanEmail)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { valid: false, error: 'Please enter your password.' };
  }
  return { valid: true, email: cleanEmail };
}

export function validateSignUpForm({
  fullName = '',
  email = '',
  password = '',
  confirmPassword = '',
} = {}) {
  const cleanName = String(fullName || '').trim();
  const cleanEmail = String(email || '').trim();

  if (!cleanName || cleanName.length < 2) {
    return { valid: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!cleanEmail) {
    return { valid: false, error: 'Please enter your email ID.' };
  }
  if (!isValidEmail(cleanEmail)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters long.' };
  }
  if (!confirmPassword) {
    return { valid: false, error: 'Please confirm your password.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match. Please re-enter both passwords.' };
  }
  return { valid: true, fullName: cleanName, email: cleanEmail };
}

export function mapFirebaseAuthError(error, context = 'login') {
  const code = String(error?.code || '').toLowerCase();

  switch (code) {
    case 'auth/wrong-password':
      return {
        message: 'Incorrect password. Please try again or click "Forgot Password?" to reset it.',
        suggestAction: null,
      };
    case 'auth/user-not-found':
      return {
        message:
          context === 'reset'
            ? 'No account is registered with this email ID. Please sign up first.'
            : 'This email ID is not registered yet. Please sign up to create your Medicare account.',
        suggestAction: 'signup',
      };
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return {
        message:
          'Incorrect email ID or password. If you do not have an account yet, please sign up — or use "Forgot Password?" to reset your password.',
        suggestAction: 'signup',
      };
    case 'auth/email-already-in-use':
      return {
        message: 'An account already exists with this email ID. Please log in instead.',
        suggestAction: 'login',
      };
    case 'auth/invalid-email':
      return {
        message: 'Please enter a valid email address.',
        suggestAction: null,
      };
    case 'auth/weak-password':
      return {
        message: 'Password is too weak. Please use at least 6 characters.',
        suggestAction: null,
      };
    case 'auth/user-disabled':
      return {
        message: 'This account has been disabled. Please contact Medicare support.',
        suggestAction: null,
      };
    case 'auth/too-many-requests':
      return {
        message: 'Too many attempts. Please wait a few minutes and try again, or reset your password.',
        suggestAction: null,
      };
    case 'auth/network-request-failed':
      return {
        message: 'Network error. Please check your internet connection and try again.',
        suggestAction: null,
      };
    case 'auth/operation-not-allowed':
      return {
        message:
          'Email/Password authentication is not enabled in the Firebase Console yet. Enable Email/Password under Authentication → Sign-in method.',
        suggestAction: null,
      };
    default:
      return {
        message:
          context === 'signup'
            ? 'Could not create your account right now. Please try again.'
            : context === 'reset'
            ? 'Could not send a password reset email right now. Please try again.'
            : 'Login failed. Please check your credentials and try again.',
        suggestAction: null,
      };
  }
}

export function generateHealthId(uid = '') {
  const year = new Date().getFullYear();
  const suffix = String(uid || '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 5)
    .padEnd(5, 'X');
  return `ML-${year}-${suffix}`;
}

export function sanitizeProfileForFirestore(profile = {}) {
  if (!profile || typeof profile !== 'object') return {};
  const copy = { ...profile };
  // Never store plain-text passwords in Firestore
  delete copy.password;
  delete copy.confirmPassword;
  delete copy.oldPassword;
  delete copy.newPassword;
  return copy;
}
