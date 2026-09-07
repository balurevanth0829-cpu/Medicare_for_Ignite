import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Stethoscope, Building } from 'lucide-react';
import './Auth.css';

const DoctorLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hospital, setHospital] = useState('');
  const [regNumber, setRegNumber] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    // Proceed to Doctor Dashboard
    navigate('/dashboard/doctor');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-form-section">
          <button className="back-btn" onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to roles
          </button>
          
          <h2 className="auth-title">Doctor Portal</h2>
          <p className="auth-subtitle">Access your professional medical dashboard.</p>
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Doctor Email</label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="dr.name@hospital.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Hospital Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. City General Hospital"
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Medical Registration Number (Optional)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. MED-12345"
                value={regNumber}
                onChange={(e) => setRegNumber(e.target.value)}
              />
            </div>
            
            <div className="form-row" style={{justifyContent: 'flex-end'}}>
              <a href="#" className="forgot-link">Forgot Password?</a>
            </div>
            
            <button type="submit" className="btn-primary doctor-btn-primary">
              Login to Dashboard
            </button>
          </form>
        </div>
        
        <div className="auth-illustration doctor-illustration">
          <div style={{ textAlign: 'center' }}>
            <Stethoscope size={120} color="rgba(255,255,255,0.8)" style={{ marginBottom: '20px' }} />
            <h3 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>Secure Healthcare</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '250px', margin: '0 auto' }}>
              Advanced tools for modern medical professionals to manage patient care effectively.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorLogin;
