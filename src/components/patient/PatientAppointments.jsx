import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { Calendar, Clock, MapPin, Video, UserRound, X, Check, Plus, AlertCircle, PhoneCall } from 'lucide-react';

const PatientAppointments = () => {
  const { appointments, bookAppointment, rescheduleAppointment, cancelAppointment, showToast } = useMediLink();
  const [activeTab, setActiveTab] = useState('upcoming');

  // Modals
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [rescheduleApp, setRescheduleApp] = useState(null);
  const [videoCallApp, setVideoCallApp] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    doctor: 'Dr. Christian Barnard',
    specialty: 'Cardiologist',
    hospital: 'Apollo Hospital',
    date: '2026-09-15',
    time: '11:00 AM',
    type: 'In-person',
    reason: 'Follow-up Consultation'
  });

  const [rescheduleData, setRescheduleData] = useState({
    date: '2026-09-20',
    time: '02:30 PM'
  });

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (!formData.doctor || !formData.date || !formData.time) {
      showToast('Please fill in all mandatory fields.', 'warning');
      return;
    }
    bookAppointment({
      ...formData,
      patientName: 'Vinay Kumar',
      patientId: 'ML-2026-7G5K9'
    });
    setIsBookModalOpen(false);
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (rescheduleApp) {
      rescheduleAppointment(rescheduleApp.id, rescheduleData.date, rescheduleData.time);
      setRescheduleApp(null);
    }
  };

  const filteredAppointments = appointments.filter(app => {
    if (activeTab === 'upcoming') return app.status === 'Upcoming';
    return app.status === 'Completed' || app.status === 'Cancelled';
  });

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">My Appointments</h2>
          <p className="text-sm text-secondary m-0">Schedule and manage your consultations</p>
        </div>
        <button className="btn btn-primary flex align-center gap-8" onClick={() => setIsBookModalOpen(true)}>
          <Plus size={18} /> Book New Appointment
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-12 mb-24 border-b pb-12">
        <button 
          className={`btn ${activeTab === 'upcoming' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming ({appointments.filter(a => a.status === 'Upcoming').length})
        </button>
        <button 
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('history')}
        >
          History & Past ({appointments.filter(a => a.status !== 'Upcoming').length})
        </button>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="glass-card text-center p-32">
          <Calendar size={48} className="text-secondary mb-12" />
          <h3>No Appointments Found</h3>
          <p className="text-secondary">You have no {activeTab} appointments scheduled.</p>
          {activeTab === 'upcoming' && (
            <button className="btn btn-primary mt-16" onClick={() => setIsBookModalOpen(true)}>Book Appointment Now</button>
          )}
        </div>
      ) : (
        <div className="grid-2">
          {filteredAppointments.map(app => (
            <div key={app.id} className="glass-card" style={{ borderTop: `4px solid ${app.status === 'Upcoming' ? 'var(--primary-color)' : app.status === 'Cancelled' ? 'var(--danger-color, #ef4444)' : 'var(--success-color, #10b981)'}` }}>
              <div className="flex-between mb-16">
                <span className={`badge ${app.status === 'Upcoming' ? 'badge-primary' : app.status === 'Cancelled' ? 'badge-danger' : 'badge-success'}`}>
                  {app.status}
                </span>
                <span className="badge border">{app.type}</span>
              </div>

              <div className="flex gap-16 mb-20 align-center">
                <div className="p-12 rounded-full bg-slate-100 text-secondary">
                  <UserRound size={32} />
                </div>
                <div>
                  <h3 className="m-0 text-lg font-bold">{app.doctor}</h3>
                  <p className="text-sm text-secondary m-0">{app.specialty}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-12 rounded border mb-20 flex-col gap-12" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div className="flex gap-8 align-center text-sm"><Calendar size={16} className="text-secondary" /> {app.date}</div>
                <div className="flex gap-8 align-center text-sm"><Clock size={16} className="text-secondary" /> {app.time}</div>
                <div className="flex gap-8 align-center text-sm"><MapPin size={16} className="text-secondary" /> {app.hospital}</div>
                {app.reason && (
                  <div className="flex gap-8 align-center text-xs text-secondary mt-4 border-t pt-8">
                    <AlertCircle size={14} /> Reason: {app.reason}
                  </div>
                )}
              </div>

              {app.status === 'Upcoming' ? (
                <div className="flex gap-8">
                  {app.type === 'Video Call' && (
                    <button className="btn btn-primary flex-1 flex align-center justify-center gap-4" onClick={() => setVideoCallApp(app)}>
                      <Video size={16} /> Join Call
                    </button>
                  )}
                  <button className="btn btn-outline flex-1" onClick={() => { setRescheduleApp(app); setRescheduleData({ date: app.date, time: app.time }); }}>
                    Reschedule
                  </button>
                  <button className="btn btn-outline text-red hover-bg-red" onClick={() => cancelAppointment(app.id)} title="Cancel Appointment">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-8">
                  <button className="btn btn-outline flex-1 flex align-center justify-center gap-8" onClick={() => { setFormData({ ...formData, doctor: app.doctor, specialty: app.specialty, hospital: app.hospital }); setIsBookModalOpen(true); }}>
                    <Calendar size={16} /> Book Again
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* BOOK APPOINTMENT MODAL */}
      <Modal isOpen={isBookModalOpen} onClose={() => setIsBookModalOpen(false)} title="Book New Appointment">
        <form onSubmit={handleBookSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Select Doctor</label>
            <select 
              className="w-full p-12 border rounded bg-slate-50 outline-none"
              value={formData.doctor}
              onChange={e => {
                const doc = e.target.value;
                let spec = 'Cardiologist';
                let hosp = 'Apollo Hospital';
                if (doc.includes('Priya')) { spec = 'General Physician'; hosp = 'Yashoda Hospital'; }
                setFormData({ ...formData, doctor: doc, specialty: spec, hospital: hosp });
              }}
            >
              <option value="Dr. Christian Barnard">Dr. Christian Barnard (Cardiologist - Apollo Hospital)</option>
              <option value="Dr. Priya">Dr. Priya (General Physician - Yashoda Hospital)</option>
              <option value="Dr. Ramesh Kumar">Dr. Ramesh Kumar (Neurologist - City Care Hospital)</option>
            </select>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Specialty</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-100 outline-none" value={formData.specialty} readOnly />
            </div>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Consultation Type</label>
              <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                <option value="In-person">In-person Hospital Visit</option>
                <option value="Video Call">Tele-consultation Video Call</option>
              </select>
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Date</label>
              <input type="date" className="w-full p-12 border rounded bg-slate-50 outline-none" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
            </div>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Time Slot</label>
              <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={formData.time} onChange={e => setFormData({ ...formData, time: e.target.value })}>
                <option value="09:30 AM">09:30 AM</option>
                <option value="10:30 AM">10:30 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="02:30 PM">02:30 PM</option>
                <option value="04:00 PM">04:00 PM</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Reason for Visit</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="e.g. Chest discomfort, Follow-up, Routine checkup" value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })} />
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsBookModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Confirm Booking</button>
          </div>
        </form>
      </Modal>

      {/* RESCHEDULE MODAL */}
      <Modal isOpen={!!rescheduleApp} onClose={() => setRescheduleApp(null)} title="Reschedule Appointment">
        <form onSubmit={handleRescheduleSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p className="text-sm text-secondary">Rescheduling appointment with <strong>{rescheduleApp?.doctor}</strong></p>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">New Date</label>
            <input type="date" className="w-full p-12 border rounded bg-slate-50 outline-none" value={rescheduleData.date} onChange={e => setRescheduleData({ ...rescheduleData, date: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">New Time Slot</label>
            <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={rescheduleData.time} onChange={e => setRescheduleData({ ...rescheduleData, time: e.target.value })}>
              <option value="09:30 AM">09:30 AM</option>
              <option value="11:00 AM">11:00 AM</option>
              <option value="02:30 PM">02:30 PM</option>
              <option value="05:00 PM">05:00 PM</option>
            </select>
          </div>
          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setRescheduleApp(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save New Schedule</button>
          </div>
        </form>
      </Modal>

      {/* VIDEO CALL MODAL */}
      <Modal isOpen={!!videoCallApp} onClose={() => setVideoCallApp(null)} title="Video Consultation Room">
        <div className="text-center p-24">
          <div className="w-[120px] h-[120px] rounded-full bg-slate-900 mx-auto mb-16 flex items-center justify-center text-white" style={{ width: '120px', height: '120px', margin: '0 auto 16px auto', borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyCenter: 'center' }}>
            <Video size={48} className="animate-pulse text-emerald-400" />
          </div>
          <h3 className="m-0 mb-8">Connecting to {videoCallApp?.doctor}...</h3>
          <p className="text-sm text-secondary mb-24">Secure HIPAA End-to-End Encrypted Telehealth Session</p>
          <div className="flex gap-12 justify-center">
            <button className="btn btn-primary flex align-center gap-8" onClick={() => { showToast('Microphone & Camera Connected!', 'success'); }}>
              <PhoneCall size={16} /> Start Call
            </button>
            <button className="btn btn-outline text-red" onClick={() => setVideoCallApp(null)}>Leave Call Room</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PatientAppointments;
