import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, Pill, AlertTriangle, Stethoscope, 
  Download, Eye, Activity, Send, Mic, Paperclip, 
  Share2, Phone, Navigation, Upload, MapPin, 
  MessageSquare, Moon, Sun, Heart, Syringe,
  ShieldCheck, Watch, Plus, ArrowRight, Zap, QrCode, Calendar,
  Clock, CheckCircle, XCircle, ChevronRight, BarChart2, Star, Printer, Brain,
  Trash2
} from 'lucide-react';
import '../PatientDashboard.css';

const PatientDashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`dashboard patient-dashboard ${isDarkMode ? 'dark-theme' : ''} animate-fade-in`} style={{ position: 'relative' }}>
      
      {/* HEADER */}
      <div className="dashboard-header flex-between sticky-header">
        <div>
          <h1 className="page-title m-0">Welcome, Vinay 👋</h1>
          <p className="body-text m-0 mt-4 font-bold text-primary">Your Health. Anywhere. Anytime.</p>
        </div>

        <div className="header-actions flex-row gap-16">
          <div className="glass-pill">
            <Clock size={16} /> {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          
          <button className="btn-icon-rounded" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <div className="cursor-pointer flex items-center gap-12 ml-12" onClick={() => navigate('/dashboard/patient/profile')}>
            <img src="/patient-avatar.png" alt="Avatar" className="header-avatar" />
            <div className="hidden md-block">
              <span className="font-bold text-sm block leading-none mb-4">Vinay</span>
              <span className="caption block leading-none">ML-2026-7G5K9</span>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">

        {/* TOP: EMERGENCY BUTTON */}
        <div className="section-wrapper mb-24" style={{ gridColumn: '1 / -1' }}>
          <button 
            className="w-full btn bg-red-600 hover-bg-red-700 text-white flex-between p-24 rounded-xl shadow-lg border-none cursor-pointer transition-all hover-scale"
            onClick={() => navigate('/dashboard/patient/emergency-nav')}
            style={{ animation: 'pulse-border 2s infinite' }}
          >
            <div className="flex items-center gap-16">
              <div className="bg-white text-red-600 p-12 rounded-full">
                <AlertTriangle size={32} />
              </div>
              <div className="text-left">
                <h2 className="m-0 text-2xl font-bold">EMERGENCY ASSISTANCE</h2>
                <p className="m-0 opacity-90 mt-4 text-sm font-medium">Click here for immediate SOS and ambulance navigation.</p>
              </div>
            </div>
            <ArrowRight size={32} className="opacity-70" />
          </button>
        </div>
        
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes pulse-border {
            0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); }
            70% { box-shadow: 0 0 0 15px rgba(220, 38, 38, 0); }
            100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
          }
          .hover-scale:hover { transform: translateY(-2px); }
          .clickable-card { cursor: pointer; transition: all 0.2s ease; }
          .clickable-card:hover { transform: translateY(-4px); box-shadow: 0 10px 25px rgba(0,0,0,0.1); border-color: var(--primary); }
        `}} />

        {/* MAIN: Health Summary + Health Score */}
        <div className="grid-4">
          <div className="section-wrapper" style={{ gridColumn: 'span 3' }}>
            <h2 className="section-title">Health Summary</h2>
            <div className="premium-card clickable-card" onClick={() => navigate('/dashboard/patient/profile')}>
              <div className="summary-grid">
                <div className="summary-mini-card">
                  <span className="summary-label">Blood Group</span>
                  <span className="summary-value text-danger">O+</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Age</span>
                  <span className="summary-value">20 yrs</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Height</span>
                  <span className="summary-value">175 cm</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Weight</span>
                  <span className="summary-value">70 kg</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">BMI</span>
                  <span className="summary-value">22.8 (Normal)</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Insurance</span>
                  <span className="summary-value text-success">Active</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Organ Donor</span>
                  <span className="summary-value text-success">Yes</span>
                </div>
              </div>
            </div>
          </div>

          <div className="section-wrapper">
            <h2 className="section-title">Health Score</h2>
            <div className="premium-card flex-center flex-col h-full clickable-card" style={{ padding: '32px 20px' }} onClick={() => navigate('/dashboard/patient/profile')}>
              <div className="flex-center mb-16 relative" style={{ width: 120, height: 120 }}>
                <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#22C55E" strokeWidth="3" strokeDasharray="88, 100" />
                </svg>
                <div style={{ position: 'absolute', textAlign: 'center' }}>
                  <span style={{ fontSize: 32, fontWeight: 700, color: 'var(--gray-900)', display: 'block', lineHeight: 1 }}>88</span>
                  <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>/100</span>
                </div>
              </div>
              <p className="font-bold text-success m-0">Excellent</p>
              <p className="caption text-center mt-8">Your vitals are in optimal range.</p>
            </div>
          </div>
        </div>

        {/* MAIN: Today's Medicines + Upcoming Appointment */}
        <div className="grid-2">
          <div className="section-wrapper">
            <h2 className="section-title">Today's Medicines</h2>
            <div className="premium-card clickable-card h-full" onClick={() => navigate('/dashboard/patient/prescriptions')} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="medicine-card">
                <div className="med-info-wrapper">
                  <div className="med-icon-box active"><Pill size={24} /></div>
                  <div>
                    <h3 className="card-title m-0 mb-4">Sumatriptan</h3>
                    <p className="caption m-0">50mg • After Food • 1 Pill</p>
                  </div>
                </div>
                <div className="flex-row gap-8">
                  <span className="badge badge-success"><CheckCircle size={14}/> Taken</span>
                </div>
              </div>

              <div className="medicine-card">
                <div className="med-info-wrapper">
                  <div className="med-icon-box upcoming"><Pill size={24} /></div>
                  <div>
                    <h3 className="card-title m-0 mb-4">Vitamin D3</h3>
                    <p className="caption m-0">60k IU • Night • 1 Pill</p>
                  </div>
                </div>
                <div className="flex-row gap-8">
                  <span className="badge badge-warning">Upcoming</span>
                </div>
              </div>
            </div>
          </div>

          <div className="section-wrapper">
            <h2 className="section-title">Upcoming Appointment</h2>
            <div className="premium-card clickable-card h-full" onClick={() => navigate('/dashboard/patient/appointments')}>
              <div className="appointment-card" style={{ background: 'transparent', padding: 0, border: 'none' }}>
                <div className="doctor-profile-row mb-16">
                  <img src="/dr-barnard.png" alt="Dr. Christiaan Barnard" className="doctor-avatar-lg" />
                  <div>
                    <h3 className="card-title m-0 mb-4">Dr. Christiaan Barnard</h3>
                    <p className="body-text m-0 text-primary font-bold">Neurologist</p>
                  </div>
                </div>
                
                <div className="appt-details-grid bg-gray-50 p-16 rounded-lg mb-16">
                  <div className="flex-row gap-8">
                    <Calendar size={16} className="text-secondary" />
                    <span className="font-bold text-sm">Tomorrow, 10:30 AM</span>
                  </div>
                  <div className="flex-row gap-8">
                    <MapPin size={16} className="text-secondary" />
                    <span className="font-bold text-sm">Apollo Hospital</span>
                  </div>
                </div>

                <div className="flex-row gap-12 mt-auto">
                  <span className="text-primary font-bold text-sm flex items-center gap-4"><Activity size={16}/> View Details <ChevronRight size={16}/></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LARGE: AI Health Assistant */}
        <div className="section-wrapper">
          <h2 className="section-title">AI Health Assistant</h2>
          <div className="premium-card clickable-card flex flex-col items-center justify-center text-center py-40" onClick={() => navigate('/dashboard/patient/ai-prediction')} style={{ minHeight: '300px' }}>
            <div className="bg-blue-50 p-24 rounded-full text-primary mb-24">
              <Brain size={48} />
            </div>
            <h3 className="text-2xl font-bold m-0 mb-12">How can I help with your health today?</h3>
            <p className="text-secondary text-lg m-0 mb-32 max-w-lg">
              Chat with MediCare AI to understand your reports, or use our advanced Disease Prediction to analyze your symptoms.
            </p>
            <div className="flex gap-16">
              <button className="btn btn-primary btn-lg shadow-md hover-scale flex items-center gap-8">
                <MessageSquare size={20} /> Open AI Chatbot
              </button>
              <button className="btn btn-outline btn-lg shadow-sm hover-scale flex items-center gap-8">
                <Brain size={20} /> Disease Prediction
              </button>
            </div>
          </div>
        </div>

        {/* OTHER: Upload Reports & Nearby Hospitals */}
        <div className="grid-2">
          <div className="section-wrapper">
            <h2 className="section-title">Upload Reports</h2>
            <div className="premium-card clickable-card h-full flex-center flex-col text-center" style={{ padding: '40px 20px' }} onClick={() => navigate('/dashboard/patient/upload')}>
              <div className="bg-blue-50 p-20 rounded-full text-primary mb-16">
                <Upload size={32} />
              </div>
              <h3 className="text-lg font-bold m-0 mb-8">Manage Medical Reports</h3>
              <p className="text-secondary text-sm m-0 mb-24">Upload new reports or view your previously uploaded medical history safely.</p>
              <span className="text-primary font-bold text-sm flex items-center gap-4">Open Reports <ChevronRight size={16}/></span>
            </div>
          </div>

          <div className="section-wrapper">
            <h2 className="section-title">Nearby Hospitals</h2>
            <div className="premium-card clickable-card h-full" onClick={() => navigate('/dashboard/patient/hospitals')}>
              <div className="hospital-card" style={{ border: 'none', padding: 0, boxShadow: 'none' }}>
                <img src="https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?q=80&w=600&auto=format&fit=crop" alt="Apollo Hospital" className="hospital-img rounded-lg mb-16" style={{ height: '140px', objectFit: 'cover' }} />
                <div className="hospital-info">
                  <div className="flex-between">
                    <h3 className="card-title m-0">Apollo Hospital</h3>
                    <span className="badge badge-success">Open</span>
                  </div>
                  <div className="flex-row gap-16 caption mb-16 mt-8">
                    <span className="flex-row gap-4"><MapPin size={14}/> 3.2 km</span>
                    <span className="flex-row gap-4 text-warning"><Star size={14} fill="currentColor"/> 4.8</span>
                  </div>
                  <span className="text-primary font-bold text-sm flex items-center gap-4"><Navigation size={16}/> View All Nearby Hospitals <ChevronRight size={16}/></span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PatientDashboard;
