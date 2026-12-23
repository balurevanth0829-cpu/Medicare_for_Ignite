import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { auth, db } from '../firebase';
import {
  generateHealthId,
  isValidEmail,
  mapFirebaseAuthError,
  validateLoginForm,
  validateSignUpForm,
} from '../services/authHelpers';
import { useMediLink } from '../context/MediLinkContext';
import './Auth.css';

const PatientLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useMediLink();

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorAction, setErrorAction] = useState(null); // 'login' | 'signup' | null
  const [infoMessage, setInfoMessage] = useState('');

  const redirectPath = location.state?.from?.pathname || '/dashboard/patient';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setErrorAction(null);
    setInfoMessage('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (nextMode !== 'signup') {
      setConfirmPassword('');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrorAction(null);
    setInfoMessage('');

    const validation = validateLoginForm({ email, password });
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, validation.email, password);
      showToast('Logged in successfully! Welcome back to MediCare.', 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const mapped = mapFirebaseAuthError(err, 'login');
      setError(mapped.message);
      setErrorAction(mapped.suggestAction);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrorAction(null);
    setInfoMessage('');

    const validation = validateSignUpForm({
      fullName,
      email,
      password,
      confirmPassword,
    });
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        validation.email,
        password
      );
      const user = credential.user;

      // Update display name in Firebase Auth
      await updateProfile(user, { displayName: validation.fullName });

      // Save profile details to Firestore (never store plain-text passwords!)
      await setDoc(
        doc(db, 'patients', user.uid),
        {
          uid: user.uid,
          name: validation.fullName,
          fullName: validation.fullName,
          email: validation.email,
          healthId: generateHealthId(user.uid),
          role: 'patient',
          photo: '/patient-avatar.png',
          allergies: [],
          conditions: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      showToast('Account created successfully! Welcome to MediCare.', 'success');
      navigate('/dashboard/patient', { replace: true });
    } catch (err) {
      const mapped = mapFirebaseAuthError(err, 'signup');
      setError(mapped.message);
      setErrorAction(mapped.suggestAction);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrorAction(null);
    setInfoMessage('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your registered email ID.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setInfoMessage(
        `A password reset link has been sent to ${cleanEmail}. Please check your inbox (and spam folder).`
      );
      showToast('Password reset email sent!', 'success');
    } catch (err) {
      const mapped = mapFirebaseAuthError(err, 'reset');
      setError(mapped.message);
      setErrorAction(mapped.suggestAction);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-form-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Activity size={28} color="#2563EB" />
            <span
              style={{
                fontSize: '1.5rem',
                fontWeight: 800,
                background: 'linear-gradient(90deg, #1D4ED8 0%, #2563EB 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.02em',
              }}
            >
              MediCare
            </span>
          </div>

          {mode !== 'forgot' ? (
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
                disabled={loading}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => switchMode('signup')}
                disabled={loading}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="back-btn"
              onClick={() => switchMode('login')}
              disabled={loading}
            >
              <ArrowLeft size={16} /> Back to Login
            </button>
          )}

          {mode === 'login' && (
            <>
              <h2 className="auth-title">Welcome Back</h2>
              <p className="auth-subtitle">
                Login with your email ID and password to access your medical records.
              </p>

              {error && (
                <div className="auth-alert auth-alert-error" role="alert">
                  <AlertCircle size={18} className="auth-alert-icon" />
                  <div>
                    <span>{error}</span>
                    {errorAction === 'signup' && (
                      <button
                        type="button"
                        className="auth-inline-action"
                        onClick={() => switchMode('signup')}
                      >
                        Go to Sign Up
                      </button>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="login-email">Email ID</label>
                  <div className="auth-input-wrap">
                    <Mail size={18} className="auth-input-icon" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      className="form-input auth-input-padded"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                  <label htmlFor="login-password">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={18} className="auth-input-icon" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="form-input auth-input-padded auth-input-padded-right"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="form-row" style={{ marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldCheck size={14} color="#2563EB" /> Secured by Firebase Auth
                  </span>
                  <button
                    type="button"
                    className="forgot-link auth-link-btn"
                    onClick={() => switchMode('forgot')}
                    disabled={loading}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button type="submit" className="btn-primary auth-submit-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 size={18} className="auth-spin" /> Logging in...
                    </>
                  ) : (
                    'Login'
                  )}
                </button>

                <div className="auth-footer">
                  Don't have an account?{' '}
                  <a
                    href="#signup"
                    onClick={(e) => {
                      e.preventDefault();
                      switchMode('signup');
                    }}
                  >
                    Sign Up
                  </a>
                </div>
              </form>
            </>
          )}

          {mode === 'signup' && (
            <>
              <h2 className="auth-title">Create Account</h2>
              <p className="auth-subtitle">
                Register to manage your health records and chat with Medicare AI.
              </p>

              {error && (
                <div className="auth-alert auth-alert-error" role="alert">
                  <AlertCircle size={18} className="auth-alert-icon" />
                  <div>
                    <span>{error}</span>
                    {errorAction === 'login' && (
                      <button
                        type="button"
                        className="auth-inline-action"
                        onClick={() => switchMode('login')}
                      >
                        Go to Login
                      </button>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSignUpSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="signup-name">Full Name</label>
                  <div className="auth-input-wrap">
                    <User size={18} className="auth-input-icon" />
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      className="form-input auth-input-padded"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="signup-email">Email ID</label>
                  <div className="auth-input-wrap">
                    <Mail size={18} className="auth-input-icon" />
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      className="form-input auth-input-padded"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="signup-password">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={18} className="auth-input-icon" />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className="form-input auth-input-padded auth-input-padded-right"
                      placeholder="Create a password (min. 6 characters)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="signup-confirm">Confirm Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={18} className="auth-input-icon" />
                    <input
                      id="signup-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className="form-input auth-input-padded auth-input-padded-right"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={loading}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-primary auth-submit-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 size={18} className="auth-spin" /> Creating account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>

                <div className="auth-footer">
                  Already have an account?{' '}
                  <a
                    href="#login"
                    onClick={(e) => {
                      e.preventDefault();
                      switchMode('login');
                    }}
                  >
                    Login
                  </a>
                </div>
              </form>
            </>
          )}

          {mode === 'forgot' && (
            <>
              <h2 className="auth-title">Reset Password</h2>
              <p className="auth-subtitle">
                Enter your registered email ID and we'll send you a secure password reset link.
              </p>

              {error && (
                <div className="auth-alert auth-alert-error" role="alert">
                  <AlertCircle size={18} className="auth-alert-icon" />
                  <div>
                    <span>{error}</span>
                    {errorAction === 'signup' && (
                      <button
                        type="button"
                        className="auth-inline-action"
                        onClick={() => switchMode('signup')}
                      >
                        Go to Sign Up
                      </button>
                    )}
                  </div>
                </div>
              )}

              {infoMessage && (
                <div className="auth-alert auth-alert-success" role="status">
                  <CheckCircle2 size={18} className="auth-alert-icon" />
                  <span>{infoMessage}</span>
                </div>
              )}

              <form onSubmit={handleForgotPasswordSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="reset-email">Email ID</label>
                  <div className="auth-input-wrap">
                    <Mail size={18} className="auth-input-icon" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      className="form-input auth-input-padded"
                      placeholder="Enter your registered email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary auth-submit-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 size={18} className="auth-spin" /> Sending reset link...
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>

                <div className="auth-footer">
                  Remember your password?{' '}
                  <a
                    href="#login"
                    onClick={(e) => {
                      e.preventDefault();
                      switchMode('login');
                    }}
                  >
                    Back to Login
                  </a>
                </div>
              </form>
            </>
          )}
        </div>

        <div className="auth-illustration">
          <div style={{ textAlign: 'center' }}>
            <User size={120} color="#2563EB" style={{ marginBottom: '20px' }} />
            <h3 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#1e293b' }}>Your Health, Centralized</h3>
            <p style={{ color: '#475569', maxWidth: '250px', margin: '0 auto' }}>
              Access your complete medical history and AI health predictions securely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientLogin;
