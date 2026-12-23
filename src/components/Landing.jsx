import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Brain, Ambulance, User, Lock, Upload, FileText, Bot, Download, QrCode } from 'lucide-react';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <div className="landing-left">
        <div className="landing-brand">
          <div className="landing-brand-header">
            <h1 className="landing-title">MediCare</h1>
            <div className="ecg-container">
              <svg className="ecg-line" viewBox="0 0 500 100" preserveAspectRatio="none">
                <path
                  className="ecg-path"
                  d="M 0 50 L 30 50 L 40 35 L 50 50 L 65 50 L 75 10 L 85 90 L 95 50 L 120 50 L 130 35 L 140 50 L 500 50"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="feature-badges">
          <div className="badge">
            <ShieldCheck size={20} className="badge-icon" />
            <span>Secure Medical Records</span>
          </div>
          <div className="badge">
            <Brain size={20} className="badge-icon" />
            <span>AI Disease Prediction</span>
          </div>
          <div className="badge">
            <Ambulance size={20} className="badge-icon" />
            <span>Emergency Access</span>
          </div>
        </div>

        <div className="landing-footer">
          <Lock size={14} className="lock-icon" />
          <span>HIPAA Secure • End-to-End Encryption • Cloud Based • AI Powered</span>
        </div>
      </div>

      <div className="landing-right">
        <div className="role-cards-container" style={{ maxWidth: '460px' }}>
          <div className="role-card patient-card">
            <div className="card-header">
              <div className="icon-wrapper patient-icon-wrapper">
                <User size={32} />
              </div>
              <h3>Patient Portal</h3>
            </div>
            <ul className="card-features">
              <li>
                <div className="feature-icon-wrapper">
                  <Upload size={18} className="feature-icon" />
                </div>
                Upload Medical Reports
              </li>
              <li>
                <div className="feature-icon-wrapper">
                  <FileText size={18} className="feature-icon" />
                </div>
                View Health History
              </li>
              <li>
                <div className="feature-icon-wrapper">
                  <Brain size={18} className="feature-icon" />
                </div>
                AI Disease Prediction
              </li>
              <li>
                <div className="feature-icon-wrapper">
                  <Bot size={18} className="feature-icon" />
                </div>
                AI Health Assistant
              </li>
              <li>
                <div className="feature-icon-wrapper">
                  <Download size={18} className="feature-icon" />
                </div>
                Download Reports
              </li>
              <li>
                <div className="feature-icon-wrapper">
                  <QrCode size={18} className="feature-icon" />
                </div>
                Health ID & QR Code
              </li>
            </ul>
            <button
              className="role-action-btn patient-btn"
              onClick={() => navigate('/')}
            >
              Continue to Patient Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
