import React from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { UserRound, Mail, Phone, MapPin, Edit3, Shield, Award, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DoctorProfile = () => {
  const { doctorProfile } = useMediLink();
  const navigate = useNavigate();

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24">
        <h2 className="section-title m-0">Doctor Profile Card</h2>
        <button className="btn btn-primary flex align-center gap-8" onClick={() => navigate('/dashboard/doctor/settings')}>
          <Edit3 size={16} /> Edit Professional Profile
        </button>
      </div>

      <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '24px' }}>
        <div className="glass-card flex-col align-center text-center p-24">
          <div className="relative mb-16">
            <img src={doctorProfile.photo} alt={doctorProfile.name} className="rounded-full w-[120px] h-[120px] border-4 border-primary object-cover" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover' }} />
          </div>
          <h2 className="m-0 text-xl font-bold">{doctorProfile.name}</h2>
          <p className="text-secondary m-0 mb-8">{doctorProfile.specialty}</p>
          <span className="badge badge-success mb-16">Verified Medical Practitioner ✓</span>
          
          <div className="w-full text-left mt-24 flex-col gap-16 border-t pt-24 text-sm" style={{ borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="flex align-center gap-12">
              <Award className="text-primary" size={18}/>
              <span>Registration: <strong>{doctorProfile.regNumber}</strong></span>
            </div>
            <div className="flex align-center gap-12">
              <Mail className="text-primary" size={18}/>
              <span>{doctorProfile.email}</span>
            </div>
            <div className="flex align-center gap-12">
              <Phone className="text-primary" size={18}/>
              <span>{doctorProfile.phone}</span>
            </div>
            <div className="flex align-center gap-12">
              <MapPin className="text-primary" size={18}/>
              <span>{doctorProfile.hospital}</span>
            </div>
          </div>
        </div>

        <div className="glass-card flex-col justify-between p-24">
          <div>
            <h3 className="m-0 mb-16 font-bold text-base flex align-center gap-8"><Clock className="text-primary"/> Configured Consultation Availability</h3>
            <div className="flex-col gap-12" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {doctorProfile.availability.map((slot, i) => (
                <div key={i} className="p-16 border rounded-lg bg-slate-50 flex-between align-center" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <span className="font-bold text-sm text-slate-800">{slot}</span>
                  <span className="badge badge-primary">OPD Active</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-24 pt-16 border-t text-xs text-secondary">
            <span>To modify availability shifts or update hospital credentials, navigate to Doctor Settings.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
