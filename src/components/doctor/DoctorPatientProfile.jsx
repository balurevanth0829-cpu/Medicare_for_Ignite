import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { UserRound, Activity, FileText, Pill, AlertTriangle, ArrowLeft, Plus, Save, Eye, CheckCircle2, ShieldCheck, Stethoscope } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const DoctorPatientProfile = () => {
  const { records, medicines, addClinicalNote, showToast, patientProfile } = useMediLink();
  const navigate = useNavigate();
  const { id } = useParams();

  const [activeTab, setActiveTab] = useState('overview');
  const [emergencyOverride, setEmergencyOverride] = useState(false);

  // Modals
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const [selectedRecordForNote, setSelectedRecordForNote] = useState(null);
  const [previewRecord, setPreviewRecord] = useState(null);

  // Form State
  const [noteText, setNoteText] = useState('');

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    if (!noteText.trim()) {
      showToast('Please enter clinical note text.', 'warning');
      return;
    }
    const recId = selectedRecordForNote ? selectedRecordForNote.id : records[0]?.id;
    if (recId) {
      addClinicalNote(recId, noteText);
      setNoteText('');
      setIsAddNoteModalOpen(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex gap-16 align-center mb-24 flex-wrap">
        <button className="btn-icon-rounded bg-white border" onClick={() => navigate('/dashboard/doctor/patients')}>
          <ArrowLeft size={18}/>
        </button>
        <div>
          <h2 className="section-title m-0">Patient EHR: {patientProfile.name} ({id || 'ML-2026-7G5K9'})</h2>
          <p className="text-secondary m-0 text-sm">Universal Medical Record Access • Authenticated: Dr. Christian Barnard</p>
        </div>
        <button 
          className={`btn ml-auto ${emergencyOverride ? 'btn-red-dark' : 'btn-outline text-red hover-bg-red'}`}
          onClick={() => {
            const updated = !emergencyOverride;
            setEmergencyOverride(updated);
            if (updated) showToast('🚨 CRITICAL EMERGENCY OVERRIDE UNLOCKED — Access logged in audit trail.', 'danger');
            else showToast('Emergency override mode deactivated.', 'info');
          }}
        >
          <AlertTriangle size={16} className="mr-8"/> 
          {emergencyOverride ? 'EMERGENCY OVERRIDE ACTIVE' : 'Emergency Override'}
        </button>
      </div>

      {emergencyOverride && (
        <div className="glass-card border-red border mb-24 bg-red-50 text-red-800 p-20 animate-pulse" style={{ background: '#fef2f2', border: '2px solid #ef4444' }}>
          <h3 className="m-0 mb-8 flex align-center gap-8 text-red-900 font-bold"><AlertTriangle/> CRITICAL TRIAGE DATA UNLOCKED (Audit ID: ER-99201)</h3>
          <div className="grid-4 gap-16 font-bold mt-16 text-sm" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            <div>Blood Group: <span className="text-red-700 text-base font-black">O+</span></div>
            <div>Allergies: <span className="text-red-700">Penicillin (High Risk)</span></div>
            <div>Active Meds: <span>Sumatriptan 50mg</span></div>
            <div>Emergency Contact: <span>+91 99887 11223</span></div>
          </div>
        </div>
      )}

      <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
        {/* Left Profile Sidebar */}
        <div className="glass-card self-start flex-col align-center text-center p-24">
          <img src={patientProfile.photo} alt="Patient" className="rounded-full w-[120px] h-[120px] mb-16 border-4 border-primary object-cover" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover' }} />
          <h2 className="m-0 text-xl font-bold">{patientProfile.name}</h2>
          <p className="text-secondary m-0 mb-12 font-mono text-sm">{id || 'ML-2026-7G5K9'}</p>
          <div className="flex gap-8 mb-16 justify-center">
            <span className="badge border">20 yrs</span>
            <span className="badge border">Male</span>
            <span className="badge border text-red-600 font-bold">{patientProfile.bloodGroup}</span>
          </div>
          
          <div className="w-full mt-16 pt-16 border-t text-left flex-col gap-12 text-sm" style={{ width: '100%', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="flex-between">
              <span className="text-secondary">Health Index Score</span>
              <span className="text-emerald-600 font-bold">88/100</span>
            </div>
            <div className="flex-between">
              <span className="text-secondary">Allergies Warning</span>
              <span className="text-amber-600 font-bold">Penicillin</span>
            </div>
            <button className="btn btn-primary w-full mt-8 flex align-center justify-center gap-8" onClick={() => navigate('/dashboard/doctor')}>
              <Stethoscope size={16} /> Open Prescription Drafter
            </button>
          </div>
        </div>

        {/* Right Main Tabs Container */}
        <div className="glass-card p-0 overflow-hidden" style={{ minHeight: '600px', borderRadius: '16px' }}>
          <div className="flex border-b bg-slate-50 px-16 pt-16 gap-8 overflow-x-auto" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '12px 16px 0 16px' }}>
            {['overview', 'records', 'timeline', 'medicines', 'clinicalNotes'].map(tab => (
              <button 
                key={tab}
                className={`btn text-sm font-bold capitalize ${activeTab === tab ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveTab(tab)}
                style={{ borderRadius: '8px 8px 0 0', textTransform: 'capitalize' }}
              >
                {tab.replace(/([A-Z])/g, ' $1')}
              </button>
            ))}
          </div>
          
          <div className="p-24">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div>
                  <h3 className="m-0 mb-16 flex align-center gap-8 font-bold text-base"><Activity className="text-primary"/> Recorded Patient Vitals</h3>
                  <div className="flex-col gap-12 bg-slate-50 p-16 rounded-lg border text-sm" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className="flex-between"><span className="text-secondary">Heart Rate</span><span className="font-bold text-slate-800">72 bpm (Normal)</span></div>
                    <div className="flex-between"><span className="text-secondary">Blood Pressure</span><span className="font-bold text-slate-800">120/80 mmHg</span></div>
                    <div className="flex-between"><span className="text-secondary">Respiratory Rate</span><span className="font-bold text-slate-800">16 breaths/min</span></div>
                    <div className="flex-between"><span className="text-secondary">BMI Status</span><span className="font-bold text-emerald-600">22.3 (Healthy)</span></div>
                  </div>
                </div>

                <div>
                  <h3 className="m-0 mb-16 flex align-center gap-8 font-bold text-base"><FileText className="text-primary"/> AI Clinical Diagnostic Brief</h3>
                  <div className="bg-blue-50 p-16 rounded-lg border border-blue-200 text-sm line-height-lg text-blue-950" style={{ background: '#eff6ff', padding: '16px', borderRadius: '8px', border: '1px solid #bfdbfe', lineHeight: '1.6' }}>
                    Patient has no prior cardiovascular surgeries. Recent Brain MRI (12 Jun 2026) verified clean with no mass effect. Prescribed Sumatriptan for migraine relief. Maintain Penicillin allergy protocol.
                  </div>
                </div>
              </div>
            )}

            {/* MEDICAL RECORDS TAB */}
            {activeTab === 'records' && (
              <div className="flex-col gap-12" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="flex-between mb-8">
                  <h3 className="m-0 font-bold text-base">Uploaded Lab Reports & Scans</h3>
                  <button className="btn btn-sm btn-primary flex align-center gap-4" onClick={() => { setSelectedRecordForNote(records[0]); setIsAddNoteModalOpen(true); }}>
                    <Plus size={14} /> Add Clinical Note
                  </button>
                </div>

                {records.map(rec => (
                  <div key={rec.id} className="flex-between p-16 border rounded-lg hover:border-primary cursor-pointer transition-all bg-slate-50" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div className="flex align-center gap-12">
                      <div className="p-12 bg-blue-100 text-primary rounded-lg" style={{ padding: '10px', borderRadius: '8px', background: '#dbeafe', color: '#2563eb' }}><FileText size={20}/></div>
                      <div>
                        <h4 className="m-0 text-sm font-bold">{rec.title}</h4>
                        <p className="text-xs text-secondary m-0">{rec.date} • {rec.hospital} • Doctor: {rec.doctor}</p>
                      </div>
                    </div>
                    <div className="flex gap-8">
                      <button className="btn btn-outline btn-sm" onClick={() => setPreviewRecord(rec)}>Preview</button>
                      <button className="btn btn-primary btn-sm" onClick={() => { setSelectedRecordForNote(rec); setIsAddNoteModalOpen(true); }}>+ Note</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TIMELINE TAB */}
            {activeTab === 'timeline' && (
              <div className="vertical-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {records.map((rec, idx) => (
                  <div key={idx} className="p-16 border rounded-lg bg-slate-50" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <h4 className="m-0 text-sm font-bold">{rec.title} Record Verified</h4>
                    <p className="text-xs text-secondary mt-4 m-0">{rec.date} • {rec.hospital} • Verified by {rec.doctor}</p>
                  </div>
                ))}
              </div>
            )}

            {/* MEDICINES TAB */}
            {activeTab === 'medicines' && (
              <div className="flex-col gap-12" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {medicines.map(med => (
                  <div key={med.id} className="p-16 border rounded-lg bg-slate-50 flex-between align-center" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <h4 className="m-0 text-sm font-bold flex align-center gap-8"><Pill size={16} className="text-emerald-600"/> {med.name}</h4>
                      <p className="text-xs text-secondary m-0 mt-4">Dosage: {med.dosage} • Frequency: {med.frequency} • {med.timing}</p>
                    </div>
                    <span className="badge badge-success">{med.status}</span>
                  </div>
                ))}
              </div>
            )}

            {/* CLINICAL NOTES TAB */}
            {activeTab === 'clinicalNotes' && (
              <div className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="flex-between">
                  <h3 className="m-0 font-bold text-base">Doctor Progress Notes</h3>
                  <button className="btn btn-sm btn-primary" onClick={() => setIsAddNoteModalOpen(true)}>+ Add Progress Note</button>
                </div>

                {records.flatMap(r => r.clinicalNotes || []).length === 0 ? (
                  <p className="text-sm text-secondary italic">No progress notes added yet for this patient.</p>
                ) : (
                  records.flatMap(r => r.clinicalNotes || []).map(note => (
                    <div key={note.id} className="p-16 border rounded-lg bg-blue-50/50" style={{ background: 'rgba(239, 246, 255, 0.5)', padding: '16px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                      <p className="m-0 text-sm text-slate-800 whitespace-pre-wrap">{note.text}</p>
                      <span className="text-xs text-secondary block mt-8 font-bold">— {note.author} ({note.date})</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ADD CLINICAL NOTE MODAL */}
      <Modal isOpen={isAddNoteModalOpen} onClose={() => setIsAddNoteModalOpen(false)} title={`Add Clinical Progress Note for ${patientProfile.name}`}>
        <form onSubmit={handleNoteSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Clinical Note & Treatment Updates</label>
            <textarea 
              className="w-full p-12 border rounded bg-slate-50 outline-none text-sm min-h-[120px]" 
              placeholder="Record progress observations, dosage adjustments, or recommended diagnostic follow-up..."
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              required
              rows={5}
              style={{ width: '100%', minHeight: '120px', padding: '12px' }}
            />
          </div>

          <div className="flex gap-12 justify-end">
            <button type="button" className="btn btn-outline" onClick={() => setIsAddNoteModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary flex align-center gap-4"><Save size={16} /> Save Clinical Note</button>
          </div>
        </form>
      </Modal>

      {/* PREVIEW RECORD MODAL */}
      <Modal isOpen={!!previewRecord} onClose={() => setPreviewRecord(null)} title={`Record Detail: ${previewRecord?.title}`}>
        <div>
          <div className="bg-slate-50 p-16 rounded border mb-16 text-sm" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <p className="m-0 mb-4"><strong>Hospital:</strong> {previewRecord?.hospital}</p>
            <p className="m-0 mb-4"><strong>Date:</strong> {previewRecord?.date}</p>
            <p className="m-0"><strong>Status:</strong> {previewRecord?.status}</p>
          </div>

          <h4 className="m-0 mb-8 text-sm font-bold">AI Summary</h4>
          <p className="text-sm text-slate-700 bg-blue-50 p-12 rounded border border-blue-200 m-0 mb-20">{previewRecord?.aiSummary}</p>

          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={() => setPreviewRecord(null)}>Close Preview</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DoctorPatientProfile;
