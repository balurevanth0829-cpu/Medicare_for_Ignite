import React from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { calculateAgeFromDob } from '../../services/patientDataCore';
import { UserRound, Mail, Phone, MapPin, Edit3, Shield, Key, Download, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PatientProfile = () => {
  const { patientProfile, showToast } = useMediLink();
  const navigate = useNavigate();
  const age = calculateAgeFromDob(patientProfile?.dob);

  const handleExportData = () => {
    showToast(`Exporting full medical profile archive for ${patientProfile.name}...`, 'info');
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Patient Universal Profile</h2>
          <p className="text-sm text-secondary m-0">Universal Health ID Pass & Personal Demographics</p>
        </div>

        <div className="flex gap-8">
          <button className="btn btn-outline flex align-center gap-8" onClick={handleExportData}>
            <Download size={16} /> Export Health Pass JSON/PDF
          </button>
          <button className="btn btn-primary flex align-center gap-8" onClick={() => navigate('/dashboard/patient/settings')}>
            <Edit3 size={16} /> Edit Profile Settings
          </button>
        </div>
      </div>

      <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '24px' }}>
        <div className="glass-card flex-col align-center text-center p-24">
          <div className="relative mb-16">
            <img src={patientProfile.photo} alt="Avatar" className="rounded-full w-[120px] h-[120px] border-4 border-primary object-cover" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover' }} />
            <button className="btn-icon-rounded absolute bottom-0 right-0 bg-primary text-white border-2 border-white" style={{ position: 'absolute', bottom: 0, right: 0, width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#2563eb', color: 'white', borderRadius: '50%' }} onClick={() => navigate('/dashboard/patient/settings')}>
              <Edit3 size={14}/>
            </button>
          </div>
          <h2 className="m-0 text-xl font-bold">{patientProfile.name}</h2>
          <p className="text-secondary m-0 mb-8 font-mono text-sm">{patientProfile.healthId}</p>
          <span className="badge badge-success mb-16">Verified Health Pass User ✓</span>
          
          <div className="w-full text-left mt-24 flex-col gap-16 border-t pt-24 text-sm" style={{ borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="flex align-center gap-12">
              <Mail className="text-primary" size={18}/>
              <span>{patientProfile.email}</span>
            </div>
            <div className="flex align-center gap-12">
              <Phone className="text-primary" size={18}/>
              <span>{patientProfile.phone}</span>
            </div>
            <div className="flex align-center gap-12">
              <MapPin className="text-primary" size={18}/>
              <span>{patientProfile.address}</span>
            </div>
          </div>
        </div>

        <div className="flex-col gap-24" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card p-24">
            <h3 className="m-0 mb-16 font-bold text-base flex align-center gap-8"><UserRound className="text-primary"/> Personal & Vitals Summary</h3>
            <div className="grid-2 gap-16 text-sm" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="p-12 bg-slate-50 border rounded-lg" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <p className="text-xs text-secondary m-0">Date of Birth</p>
                <p className="font-bold text-slate-800 m-0 mt-4">
                  {patientProfile.dob ? `${patientProfile.dob}${age !== null ? ` (${age} yrs)` : ''}` : 'Not set'}
                </p>
              </div>
              <div className="p-12 bg-slate-50 border rounded-lg" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <p className="text-xs text-secondary m-0">Gender</p>
                <p className="font-bold text-slate-800 m-0 mt-4">{patientProfile.gender}</p>
              </div>
              <div className="p-12 bg-slate-50 border rounded-lg" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <p className="text-xs text-secondary m-0">Blood Group</p>
                <p className="font-bold text-red-600 text-base m-0 mt-4">{patientProfile.bloodGroup}</p>
              </div>
              <div className="p-12 bg-slate-50 border rounded-lg" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <p className="text-xs text-secondary m-0">Height / Weight</p>
                <p className="font-bold text-slate-800 m-0 mt-4">
                  {patientProfile.height || '—'} / {patientProfile.weight || '—'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-24">
            <h3 className="m-0 mb-16 font-bold text-base flex align-center gap-8"><Shield className="text-primary"/> Account Security & 2FA</h3>
            <div className="flex-between p-12 border rounded bg-slate-50 mb-12" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div className="flex align-center gap-12"><Key size={18} className="text-primary"/> Account Security Password</div>
              <button className="btn btn-sm btn-outline" onClick={() => navigate('/dashboard/patient/settings')}>Update Password</button>
            </div>
            <div className="flex-between p-12 border rounded bg-slate-50" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div className="flex align-center gap-12"><Shield size={18} className="text-emerald-600"/> Mobile OTP 2-Factor Authentication</div>
              <span className="badge badge-success">Verified Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
