import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import './Auth.css';

const PatientLogin = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('aadhaar'); // aadhaar, otp, verifying, success, details
  const [isRegistering, setIsRegistering] = useState(false);
  const [aadhaar, setAadhaar] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(0);
  
  // Registration Details
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');

  useEffect(() => {
    let interval = null;
    if (timer > 0 && step === 'otp') {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer, step]);

  const handleAadhaarSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanAadhaar = aadhaar.replace(/\D/g, '');
    if (cleanAadhaar.length !== 12) {
      setError('Please enter a valid 12-digit Aadhaar number.');
      return;
    }
    setStep('otp');
    setTimer(30);
    setOtp('');
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanOtp = otp.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setError('Invalid OTP. Please try again.');
      return;
    }
    
    // Demo verification logic
    if (cleanOtp === '111111') {
       setError('OTP expired. Please request a new OTP.');
       return;
    }

    setStep('verifying');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        if (isRegistering) {
          setStep('details');
        } else {
          navigate('/dashboard/patient');
        }
      }, 1500);
    }, 1500);
  };

  const handleResendOtp = () => {
    if (timer === 0) {
      setTimer(30);
      setOtp('');
      setError('');
      // simulate resend
    }
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    if (!name || !dob) {
      setError('Please fill in all details.');
      return;
    }
    setStep('verifying');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        navigate('/dashboard/patient');
      }, 1500);
    }, 1500);
  };

  const resetFlow = () => {
    setStep('aadhaar');
    setAadhaar('');
    setOtp('');
    setError('');
    setIsRegistering(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-form-section">
          {step === 'aadhaar' && (
            <button className="back-btn" onClick={() => navigate('/')}>
              <ArrowLeft size={16} /> Back to roles
            </button>
          )}
          {(step === 'otp' || step === 'details') && (
            <button className="back-btn" onClick={resetFlow}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          
          {step === 'aadhaar' && (
            <>
              <h2 className="auth-title">{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
              <p className="auth-subtitle">{isRegistering ? 'Register using your Aadhaar to create your Health ID.' : 'Login to access your medical records.'}</p>
              
              {error && <div className="text-red-500 mb-16 text-sm bg-red-50 p-8 rounded border border-red-100">{error}</div>}
              
              <form onSubmit={handleAadhaarSubmit}>
                <div className="form-group">
                  <label>Aadhaar Number</label>
                  <input 
                    type="password" 
                    className="form-input tracking-widest text-lg font-mono" 
                    placeholder="Enter 12-digit Aadhaar number"
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    required
                  />
                  <p className="text-xs text-slate-500 mt-8 flex items-start gap-4">
                    <ShieldCheck size={14} className="text-primary flex-shrink-0 mt-2" />
                    Your Aadhaar information is used only for secure patient authentication.
                  </p>
                </div>
                
                <button type="submit" className="btn-primary" style={{ marginTop: '24px' }}>
                  Get OTP
                </button>
                
                <div className="auth-footer" style={{ marginTop: '32px' }}>
                  {isRegistering ? (
                    <>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(false); }}>Login</a></>
                  ) : (
                    <>Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(true); }}>Create New Account</a></>
                  )}
                </div>
              </form>
            </>
          )}

          {step === 'otp' && (
            <>
              <h2 className="auth-title">Verify OTP</h2>
              <p className="auth-subtitle text-green-600 mb-24 bg-green-50 p-12 rounded border border-green-100">
                OTP sent successfully to your registered mobile number.
              </p>
              
              {error && <div className="text-red-500 mb-16 text-sm bg-red-50 p-8 rounded border border-red-100">{error}</div>}
              
              <form onSubmit={handleOtpSubmit}>
                <div className="form-group">
                  <label>Enter the 6-digit OTP</label>
                  <input 
                    type="text" 
                    className="form-input tracking-widest text-2xl text-center font-mono letter-spacing-2" 
                    placeholder="_ _ _ _ _ _"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                  />
                </div>
                
                <button type="submit" className="btn-primary" style={{ marginTop: '24px' }}>
                  Verify OTP
                </button>
                
                <div className="text-center mt-24 text-sm">
                  <span className="text-slate-600">Didn't receive OTP? </span>
                  {timer > 0 ? (
                    <span className="text-slate-400">Resend OTP in {timer}s</span>
                  ) : (
                    <a href="#" onClick={(e) => { e.preventDefault(); handleResendOtp(); }} className="text-primary font-medium hover:underline">Resend OTP</a>
                  )}
                </div>

                <div className="mt-32 p-12 bg-slate-50 border rounded text-xs text-slate-500 text-center">
                  <strong>Demo Mode:</strong> Any 6-digit OTP will work except '111111' which simulates an expired OTP.
                </div>
              </form>
            </>
          )}

          {step === 'verifying' && (
            <div className="flex flex-col items-center justify-center py-64">
              <Loader2 size={48} className="text-primary animate-spin mb-24" />
              <h3 className="text-xl font-medium text-slate-800">Verifying your identity...</h3>
              <p className="text-slate-500 mt-8">Please wait securely.</p>
            </div>
          )}

          {step === 'success' && (
            <div className="flex flex-col items-center justify-center py-64 animate-fade-in">
              <CheckCircle2 size={64} className="text-green-500 mb-24" />
              <h3 className="text-2xl font-bold text-slate-800">Identity Verified ✓</h3>
              <p className="text-slate-500 mt-8">
                {isRegistering ? 'Preparing your dashboard...' : 'Redirecting to your dashboard...'}
              </p>
            </div>
          )}

          {step === 'details' && (
            <>
              <h2 className="auth-title">Complete Registration</h2>
              <p className="auth-subtitle">Enter your basic details to create your Patient Account and Health ID.</p>
              
              {error && <div className="text-red-500 mb-16 text-sm bg-red-50 p-8 rounded border border-red-100">{error}</div>}
              
              <form onSubmit={handleDetailsSubmit}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Vinay Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    required
                  />
                </div>
                
                <button type="submit" className="btn-primary" style={{ marginTop: '24px' }}>
                  Create Patient Account
                </button>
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
