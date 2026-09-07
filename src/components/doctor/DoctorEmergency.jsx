import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { AlertTriangle, Phone, MapPin, UserRound, ArrowRight, Scan, Search, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FaceIdentificationModal from './FaceIdentificationModal';
import Modal from '../shared/Modal';

const DoctorEmergency = () => {
  const navigate = useNavigate();
  const { patientProfile, emergencyContacts, medicines, showToast } = useMediLink();

  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [searchCode, setSearchCode] = useState('');
  const [activeOverride, setActiveOverride] = useState(true);
  const [accessLoggedModal, setAccessLoggedModal] = useState(false);

  const handleAuditLogClick = () => {
    setAccessLoggedModal(true);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0 flex align-center gap-8 text-red-600">
            <AlertTriangle className="text-red-600"/> Emergency Triage & Trauma Access
          </h2>
          <p className="text-sm text-secondary m-0">High-priority Emergency Health ID Access & Facial Recognition Protocol</p>
        </div>

        <button className="btn btn-outline text-slate-800 flex align-center gap-8" onClick={handleAuditLogClick}>
          <ShieldAlert size={16} /> View Audit Trail Log
        </button>
      </div>

      {/* Emergency Face Identification Hero */}
      <div className="glass-card py-32 px-40 border-l-4 border-red-500 mb-24" style={{ backgroundColor: '#fffcfc', borderLeft: '4px solid #ef4444' }}>
        <div className="flex items-start gap-24 flex-wrap">
          <div className="bg-red-50 p-16 rounded-full text-red-500 flex align-center justify-center" style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#fef2f2', color: '#ef4444' }}>
            <Scan size={36} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-800 m-0 mb-8 flex items-center gap-8">
              Biometric Emergency Face Identification
            </h3>
            <p className="text-slate-600 mb-20 leading-relaxed text-sm">
              Instant facial biometric scan to match patient's Universal Health ID in trauma cases when patient is unresponsive or lacking physical ID.
            </p>
            <button 
              className="btn btn-primary bg-red-600 hover:bg-red-700 text-white flex items-center gap-8 py-12 px-24 rounded-full font-bold shadow-sm"
              onClick={() => setIsFaceModalOpen(true)}
              style={{ background: '#dc2626', color: 'white', borderRadius: '24px' }}
            >
              <Scan size={20} /> Launch Facial Biometric Scanner
            </button>
          </div>
        </div>
      </div>

      <FaceIdentificationModal 
        isOpen={isFaceModalOpen} 
        onClose={() => setIsFaceModalOpen(false)} 
      />

      {/* Active ER Cases Grid */}
      <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Active Emergency Case Card */}
        <div className="glass-card border-red border bg-red-50/40 relative overflow-hidden p-24" style={{ background: 'rgba(254, 242, 242, 0.4)', border: '2px solid #ef4444' }}>
          <div className="absolute top-0 right-0 p-8 bg-red-600 text-white font-bold text-xs" style={{ background: '#dc2626', color: 'white', padding: '4px 12px', borderRadius: '0 0 0 8px' }}>
            HIGH PRIORITY ER
          </div>
          
          <div className="flex gap-16 mb-20 align-center mt-12">
            <div className="p-16 rounded-full bg-red-200 text-red-700 animate-pulse flex align-center justify-center" style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#fecaca', color: '#b91c1c' }}>
              <AlertTriangle size={32}/>
            </div>
            <div>
              <h3 className="m-0 text-xl font-bold text-red-900">{patientProfile.name}</h3>
              <p className="text-xs text-red-700 m-0 font-bold flex align-center gap-4 mt-2">
                <Clock size={14} /> SOS Broadcast Activated • Health ID: {patientProfile.healthId}
              </p>
            </div>
          </div>

          {/* Triage Summary Box */}
          <div className="bg-white p-16 rounded-lg border border-red-200 mb-20 flex-col gap-10 text-sm" style={{ background: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #fecaca', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="flex-between"><span className="text-secondary">Blood Group:</span> <strong className="text-red-700 text-base">{patientProfile.bloodGroup}</strong></div>
            <div className="flex-between"><span className="text-secondary">CRITICAL ALLERGIES:</span> <strong className="text-amber-600">{patientProfile.allergies.join(', ')}</strong></div>
            <div className="flex-between"><span className="text-secondary">Active Medications:</span> <strong className="text-slate-800">{medicines.map(m => m.name).join(', ')}</strong></div>
            <div className="flex-between"><span className="text-secondary">Primary Contact:</span> <strong className="text-slate-800">{emergencyContacts[0]?.name} ({emergencyContacts[0]?.phone})</strong></div>
          </div>

          <div className="flex gap-12">
            <button className="btn btn-primary bg-red-600 hover:bg-red-700 text-white flex-1 flex align-center justify-center gap-8" onClick={() => navigate('/dashboard/doctor/patient-profile/ML-2026-7G5K9')} style={{ background: '#dc2626', color: 'white' }}>
              Open Full Triage EHR <ArrowRight size={16} />
            </button>
            <a href={`tel:${emergencyContacts[0]?.phone}`} className="btn btn-outline text-red-700 border-red-300 flex align-center justify-center" style={{ textDecoration: 'none', padding: '12px' }} title="Call Primary Emergency Contact">
              <Phone size={18} />
            </a>
          </div>
        </div>

        {/* Search Emergency Health ID Card */}
        <div className="glass-card p-24 flex-col justify-between">
          <div>
            <h3 className="m-0 mb-8 font-bold text-base flex align-center gap-8"><Search className="text-primary"/> Manual Health ID Emergency Search</h3>
            <p className="text-xs text-secondary mb-16">Enter patient Health ID or Emergency Pass Key to pull instant medical triage data.</p>

            <div className="flex align-center border rounded bg-slate-50 p-8 mb-16" style={{ background: '#f8fafc', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
              <Search size={18} className="text-secondary mr-8" />
              <input 
                type="text" 
                className="w-full bg-transparent border-none outline-none text-sm"
                placeholder="Enter Health ID (e.g. ML-2026-7G5K9)..."
                value={searchCode}
                onChange={e => setSearchCode(e.target.value)}
                style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none' }}
              />
            </div>

            <button className="btn btn-primary w-full" onClick={() => { showToast(`Emergency record loaded for ${searchCode || 'ML-2026-7G5K9'}`, 'success'); navigate('/dashboard/doctor/patient-profile/ML-2026-7G5K9'); }}>
              Search & Load Emergency EHR
            </button>
          </div>

          <div className="mt-20 pt-16 border-t text-xs text-secondary flex align-center gap-6">
            <ShieldAlert size={16} className="text-amber-600 flex-shrink-0" />
            <span>All emergency record accesses are logged in compliance with HIPAA & Medical Privacy Regulations.</span>
          </div>
        </div>
      </div>

      {/* AUDIT LOG MODAL */}
      <Modal isOpen={accessLoggedModal} onClose={() => setAccessLoggedModal(false)} title="HIPAA Emergency Triage Access Log">
        <div>
          <div className="bg-slate-50 p-16 rounded border mb-16 text-xs text-slate-700" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', lineHeight: '1.6' }}>
            <p className="m-0 mb-8 font-bold text-slate-900">Recent Authenticated Triage Accesses (Dr. Christian Barnard - MED-9932-IND):</p>
            <ol className="pl-16 space-y-4 m-0" style={{ paddingLeft: '16px' }}>
              <li>2026-09-06 14:32 - Emergency Override Access for Vinay Kumar (ML-2026-7G5K9) - Reason: ER Triage</li>
              <li>2026-09-06 10:15 - Routine Prescription Signoff for ML-2026-7G5K9</li>
              <li>2026-06-12 11:00 - Brain MRI Diagnostic Verification</li>
            </ol>
          </div>

          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={() => setAccessLoggedModal(false)}>Close Audit Log</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DoctorEmergency;
