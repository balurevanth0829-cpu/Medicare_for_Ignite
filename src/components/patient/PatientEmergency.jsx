import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { Phone, Share2, AlertTriangle, Navigation, Heart, FileText, QrCode, Plus, Trash2, CheckCircle2, ShieldAlert, Ambulance } from 'lucide-react';

const PatientEmergency = () => {
  const { emergencyActive, triggerEmergencySOS, exitEmergencySOS, emergencyContacts, addEmergencyContact, deleteEmergencyContact, patientProfile, medicines, showToast } = useMediLink();

  // Modals
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // New Contact Form State
  const [contactForm, setContactForm] = useState({
    name: '',
    relation: 'Family Member',
    phone: '',
    isPrimary: false
  });

  const handleSosClick = () => {
    if (emergencyActive) {
      exitEmergencySOS();
    } else {
      setIsConfirmModalOpen(true);
    }
  };

  const confirmSosActivation = () => {
    setIsConfirmModalOpen(false);
    triggerEmergencySOS();
  };

  const handleAddContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone) {
      showToast('Please enter contact name and phone number.', 'warning');
      return;
    }
    addEmergencyContact(contactForm);
    setContactForm({ name: '', relation: 'Family Member', phone: '', isPrimary: false });
    setIsAddContactModalOpen(false);
  };

  const handleShareMedicalPass = () => {
    showToast('Emergency Medical Pass link copied to clipboard & sent to emergency contacts!', 'success');
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Emergency Mode & SOS Responder</h2>
          <p className="text-sm text-secondary m-0">Instant Medical SOS, Authorized Profile Sharing & 24/7 Trauma Referral</p>
        </div>

        {emergencyActive && (
          <button className="btn btn-outline text-slate-800 font-bold" onClick={exitEmergencySOS}>
            Exit Emergency Mode
          </button>
        )}
      </div>

      {/* SOS TRIGGER HERO BANNER */}
      <div className={`glass-card mb-24 text-center transition-all ${emergencyActive ? 'bg-red-50 border-2 border-red-500 shadow-2xl' : ''}`} style={{ padding: '36px 20px', background: emergencyActive ? '#fef2f2' : undefined, borderColor: emergencyActive ? '#ef4444' : undefined }}>
        <button 
          className={`btn ${emergencyActive ? 'btn-red-dark animate-pulse' : 'btn-primary'} rounded-full mx-auto flex items-center justify-center font-bold`}
          style={{ width: '160px', height: '160px', borderRadius: '50%', fontSize: '28px', margin: '0 auto', boxShadow: emergencyActive ? '0 0 50px rgba(239,68,68,0.7)' : '0 10px 30px rgba(37,99,235,0.3)', background: emergencyActive ? '#dc2626' : undefined }}
          onClick={handleSosClick}
        >
          {emergencyActive ? 'SOS ACTIVE' : 'PRESS SOS'}
        </button>

        <p className={`mt-24 mb-8 text-lg font-bold ${emergencyActive ? 'text-red-600' : 'text-slate-800'}`}>
          {emergencyActive ? '🚨 EMERGENCY SOS ACTIVE — Live GPS Location & Critical Health Records Broadcasted!' : 'Tap to Activate Emergency SOS Alert'}
        </p>

        <span className="text-xs text-secondary block">
          {emergencyActive ? 'Click button again to safely deactivate emergency mode.' : 'Includes instant automated notification to National Ambulance (108), Emergency Contacts & Apollo Trauma Care.'}
        </span>
      </div>

      <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Emergency Contacts List */}
        <div className="glass-card">
          <div className="flex-between mb-16">
            <h3 className="m-0 font-bold text-base flex align-center gap-8"><Phone className="text-emerald-600"/> Direct Dial Emergency Contacts</h3>
            <button className="btn btn-sm btn-outline flex align-center gap-4" onClick={() => setIsAddContactModalOpen(true)}>
              <Plus size={14} /> Add Contact
            </button>
          </div>

          <div className="flex-col gap-12" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* National Ambulance Line */}
            <div className="bg-red-50 p-12 border border-red-200 rounded-lg flex-between align-center" style={{ background: '#fef2f2', padding: '12px', borderRadius: '8px', border: '1px solid #fecaca' }}>
              <div>
                <h4 className="m-0 text-sm font-bold text-red-900 flex align-center gap-6"><Ambulance size={16} /> National Ambulance Service</h4>
                <p className="text-xs text-red-700 m-0">Toll Free 24x7 Direct Dispatch (108)</p>
              </div>
              <a href="tel:108" className="btn btn-sm text-white bg-red-600 hover:bg-red-700 flex align-center gap-4" style={{ textDecoration: 'none', background: '#dc2626', color: 'white', padding: '6px 12px', borderRadius: '6px' }}>
                <Phone size={14} /> Call 108
              </a>
            </div>

            {emergencyContacts.map(c => (
              <div key={c.id} className="bg-slate-50 p-12 border rounded-lg flex-between align-center" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div className="flex align-center gap-6 mb-2">
                    <h4 className="m-0 text-sm font-bold">{c.name}</h4>
                    {c.isPrimary && <span className="badge badge-primary text-xs" style={{ padding: '2px 6px' }}>Primary</span>}
                  </div>
                  <p className="text-xs text-secondary m-0">{c.relation} • {c.phone}</p>
                </div>
                <div className="flex gap-8 align-center">
                  <a href={`tel:${c.phone}`} className="btn-icon-rounded bg-emerald-100 text-emerald-700" title="Call Contact" style={{ textDecoration: 'none', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: '#dcfce7', color: '#15803d' }}>
                    <Phone size={16} />
                  </a>
                  {!c.isPrimary && (
                    <button className="btn-icon-small text-red" title="Remove Contact" onClick={() => deleteEmergencyContact(c.id)}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Medical Info Pass */}
        <div className="glass-card">
          <div className="flex-between mb-16">
            <h3 className="m-0 font-bold text-base flex align-center gap-8"><AlertTriangle className="text-red-500"/> Critical Medical Information</h3>
            <span className="badge badge-danger">Verified Patient Pass</span>
          </div>

          <div className="flex-col gap-12 mb-20">
            <div className="flex-between border-b pb-8">
              <span className="text-sm text-secondary">Patient Name & ID</span>
              <span className="font-bold text-slate-800">{patientProfile.name} ({patientProfile.healthId})</span>
            </div>

            <div className="flex-between border-b pb-8">
              <span className="text-sm text-secondary">Blood Group</span>
              <span className="font-bold text-red-600 text-lg">{patientProfile.bloodGroup}</span>
            </div>

            <div className="flex-between border-b pb-8">
              <span className="text-sm text-secondary">Documented Allergies</span>
              <span className="font-bold text-amber-600">{patientProfile.allergies.join(', ')}</span>
            </div>

            <div className="flex-between border-b pb-8">
              <span className="text-sm text-secondary">Active Medications</span>
              <span className="font-bold text-slate-800">{medicines.map(m => m.name).join(', ')}</span>
            </div>

            <div className="flex-between pb-8">
              <span className="text-sm text-secondary">Organ Donor Status</span>
              <span className="font-bold text-emerald-600">Registered Donor ✓</span>
            </div>
          </div>

          <div className="flex gap-12">
            <button className="btn btn-outline flex-1 flex align-center justify-center gap-8 text-xs" onClick={() => setIsQrModalOpen(true)}>
              <QrCode size={16} /> Show Medical Pass QR
            </button>
            <button className="btn btn-primary flex-1 flex align-center justify-center gap-8 text-xs" onClick={handleShareMedicalPass}>
              <Share2 size={16} /> Broadcast Pass
            </button>
          </div>
        </div>
      </div>

      {/* CONFIRM SOS ACTIVATION MODAL */}
      <Modal isOpen={isConfirmModalOpen} onClose={() => setIsConfirmModalOpen(false)} title="🚨 Confirm Emergency SOS Activation">
        <div className="p-16 text-center">
          <ShieldAlert size={56} className="text-red-500 mb-16 mx-auto" />
          <h3 className="m-0 mb-8 text-xl font-bold text-slate-900">Are you experiencing a medical emergency?</h3>
          <p className="text-sm text-secondary mb-24">
            Activating Emergency SOS will immediately dispatch your GPS coordinates, Blood Group ({patientProfile.bloodGroup}), Penicillin Allergy records, and notify your emergency contacts.
          </p>

          <div className="flex gap-12 justify-center">
            <button className="btn btn-outline" onClick={() => setIsConfirmModalOpen(false)}>Cancel / False Alarm</button>
            <button className="btn btn-primary bg-red-600 hover:bg-red-700 text-white font-bold" onClick={confirmSosActivation} style={{ background: '#dc2626' }}>
              YES, ACTIVATE SOS NOW
            </button>
          </div>
        </div>
      </Modal>

      {/* ADD EMERGENCY CONTACT MODAL */}
      <Modal isOpen={isAddContactModalOpen} onClose={() => setIsAddContactModalOpen(false)} title="Add Emergency Contact">
        <form onSubmit={handleAddContactSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Full Name</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="e.g. Ramesh Kumar" value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} required />
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Relationship</label>
              <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={contactForm.relation} onChange={e => setContactForm({ ...contactForm, relation: e.target.value })}>
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Spouse">Spouse</option>
                <option value="Sibling">Sibling</option>
                <option value="Friend">Friend / Guardian</option>
                <option value="Personal Physician">Personal Physician</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Phone Number</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="+91 99887 00000" value={contactForm.phone} onChange={e => setContactForm({ ...contactForm, phone: e.target.value })} required />
            </div>
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsAddContactModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Emergency Contact</button>
          </div>
        </form>
      </Modal>

      {/* EMERGENCY QR MODAL */}
      <Modal isOpen={isQrModalOpen} onClose={() => setIsQrModalOpen(false)} title="Emergency Medical Pass QR Code">
        <div className="text-center p-24">
          <div className="w-[180px] h-[180px] bg-white border-2 border-slate-800 rounded-xl mx-auto p-16 flex items-center justify-center shadow-lg mb-16" style={{ width: '180px', height: '180px', margin: '0 auto 16px auto' }}>
            <QrCode size={140} className="text-slate-900" />
          </div>
          <h4 className="m-0 mb-4 font-bold">{patientProfile.name}</h4>
          <span className="text-xs text-secondary block mb-12">Health ID: {patientProfile.healthId}</span>
          <p className="text-xs text-slate-600 bg-slate-100 p-8 rounded max-w-sm mx-auto">
            Scan with any authorized paramedic device to retrieve critical blood group, allergy warnings & emergency contact data.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default PatientEmergency;
