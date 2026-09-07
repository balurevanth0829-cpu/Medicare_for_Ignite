import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { Calendar, Clock, Video, CheckCircle, XCircle, UserRound, MapPin, AlertCircle, Phone, FileText, Check } from 'lucide-react';

const DoctorAppointments = () => {
  const { appointments, updateAppointmentStatus, rescheduleAppointment, patientProfile, showToast } = useMediLink();
  const [activeTab, setActiveTab] = useState('today');

  // Modals
  const [patientSummaryModal, setPatientSummaryModal] = useState(null);
  const [rescheduleModalApp, setRescheduleModalApp] = useState(null);
  const [rejectModalApp, setRejectModalApp] = useState(null);

  // Form States
  const [rescheduleData, setRescheduleData] = useState({ date: '2026-09-18', time: '11:00 AM' });
  const [rejectReason, setRejectReason] = useState('Doctor unavailable / Emergency surgery scheduled');

  const filteredAppointments = appointments.filter(app => {
    if (activeTab === 'today') return app.status === 'Upcoming';
    if (activeTab === 'upcoming') return app.status === 'Upcoming';
    return app.status === 'Completed' || app.status === 'Rejected' || app.status === 'Cancelled';
  });

  const handleAccept = (appId) => {
    updateAppointmentStatus(appId, 'Accepted & Scheduled');
    showToast('Appointment request accepted!', 'success');
  };

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (rejectModalApp) {
      updateAppointmentStatus(rejectModalApp.id, 'Rejected');
      showToast(`Appointment rejected. Patient notified: "${rejectReason}"`, 'warning');
      setRejectModalApp(null);
    }
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (rescheduleModalApp) {
      rescheduleAppointment(rescheduleModalApp.id, rescheduleData.date, rescheduleData.time);
      setRescheduleModalApp(null);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Doctor Appointment Manager</h2>
          <p className="text-sm text-secondary m-0">Review consultation requests, triage patient history & conduct sessions</p>
        </div>

        <button className="btn btn-outline flex align-center gap-8" onClick={() => showToast('Calendar synced with hospital EHR system!', 'info')}>
          <Calendar size={18} /> Sync Hospital EHR
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-12 mb-24 border-b pb-12">
        <button className={`btn ${activeTab === 'today' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('today')}>
          Today's Queue ({appointments.filter(a => a.status === 'Upcoming').length})
        </button>
        <button className={`btn ${activeTab === 'upcoming' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('upcoming')}>
          Upcoming Requests
        </button>
        <button className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('history')}>
          Completed / Rejected
        </button>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="glass-card text-center p-32">
          <Calendar size={48} className="text-secondary mb-12" />
          <h3>No Appointments in Queue</h3>
          <p className="text-secondary">There are no {activeTab} patient consultations at this moment.</p>
        </div>
      ) : (
        <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {filteredAppointments.map(app => (
            <div key={app.id} className="glass-card p-24 flex-col justify-between" style={{ borderTop: `4px solid ${app.status === 'Completed' ? '#10b981' : app.status === 'Rejected' ? '#ef4444' : '#2563eb'}` }}>
              <div>
                <div className="flex-between mb-16">
                  <span className="text-sm font-bold text-secondary flex align-center gap-4">
                    <Clock size={14} className="text-primary" /> {app.time} ({app.date})
                  </span>
                  <span className={`badge ${app.status === 'Completed' ? 'badge-success' : app.status === 'Rejected' ? 'badge-danger' : 'badge-primary'}`}>
                    {app.status}
                  </span>
                </div>

                <div className="flex gap-16 align-center mb-16">
                  <div className="p-12 rounded-full bg-blue-100 text-blue-700 font-bold text-lg flex align-center justify-center" style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#dbeafe', color: '#1d4ed8' }}>
                    <UserRound size={28} />
                  </div>
                  <div>
                    <h3 className="m-0 text-base font-bold">{app.patientName || 'Vinay Kumar'}</h3>
                    <p className="text-xs text-secondary m-0">Health ID: <strong>{app.patientId || 'ML-2026-7G5K9'}</strong></p>
                    <span className="text-xs text-slate-600 block mt-2">Type: {app.type} • Reason: {app.reason || 'General Consultation'}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-16 mt-12 flex-col gap-8" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button className="btn btn-outline btn-sm flex align-center justify-center gap-6" onClick={() => setPatientSummaryModal(app)}>
                  <FileText size={14} /> View Pre-Consultation Patient Record
                </button>

                {app.status === 'Upcoming' && (
                  <div className="flex gap-8 mt-4" style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-primary btn-sm flex-1 flex align-center justify-center gap-4" onClick={() => updateAppointmentStatus(app.id, 'Completed')}>
                      <Check size={14} /> Mark Completed
                    </button>

                    <button className="btn btn-outline btn-sm flex-1" onClick={() => { setRescheduleModalApp(app); setRescheduleData({ date: app.date, time: app.time }); }}>
                      Reschedule
                    </button>

                    <button className="btn btn-outline btn-sm text-red hover-bg-red" onClick={() => setRejectModalApp(app)}>
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PATIENT PRE-CONSULTATION SUMMARY MODAL */}
      <Modal isOpen={!!patientSummaryModal} onClose={() => setPatientSummaryModal(null)} title={`Pre-Consultation Summary: ${patientSummaryModal?.patientName || 'Vinay Kumar'}`}>
        <div>
          <div className="bg-slate-50 p-16 rounded-lg border mb-16 grid-2" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <span className="text-xs text-secondary block">Health ID</span>
              <strong className="text-sm">{patientSummaryModal?.patientId || 'ML-2026-7G5K9'}</strong>
            </div>
            <div>
              <span className="text-xs text-secondary block">Blood Group</span>
              <strong className="text-sm text-red-600">{patientProfile.bloodGroup}</strong>
            </div>
            <div>
              <span className="text-xs text-secondary block">Known Allergies</span>
              <strong className="text-sm text-amber-600">{patientProfile.allergies.join(', ')}</strong>
            </div>
            <div>
              <span className="text-xs text-secondary block">Scheduled Time</span>
              <strong className="text-sm">{patientSummaryModal?.date} ({patientSummaryModal?.time})</strong>
            </div>
          </div>

          <div className="mb-20">
            <h4 className="m-0 mb-8 text-sm font-bold">Chief Complaint & Visit Reason</h4>
            <p className="text-sm text-slate-700 bg-blue-50 p-12 rounded border border-blue-200 m-0">
              "{patientSummaryModal?.reason || 'Routine follow-up & medication review.'}"
            </p>
          </div>

          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={() => setPatientSummaryModal(null)}>Done Reviewing</button>
          </div>
        </div>
      </Modal>

      {/* REJECT APPOINTMENT MODAL */}
      <Modal isOpen={!!rejectModalApp} onClose={() => setRejectModalApp(null)} title="Reject Appointment Request">
        <form onSubmit={handleRejectSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p className="text-sm text-secondary">Rejecting appointment request for <strong>{rejectModalApp?.patientName}</strong></p>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Select Reason</label>
            <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={rejectReason} onChange={e => setRejectReason(e.target.value)}>
              <option value="Doctor unavailable / Emergency surgery scheduled">Doctor unavailable / Emergency surgery scheduled</option>
              <option value="Slot double booked">Slot double booked</option>
              <option value="Specialty mismatch - Please refer to General OPD">Specialty mismatch - Please refer to General OPD</option>
            </select>
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setRejectModalApp(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary bg-red-600 text-white font-bold" style={{ background: '#dc2626' }}>Confirm Rejection</button>
          </div>
        </form>
      </Modal>

      {/* RESCHEDULE MODAL */}
      <Modal isOpen={!!rescheduleModalApp} onClose={() => setRescheduleModalApp(null)} title="Reschedule Doctor Consultation">
        <form onSubmit={handleRescheduleSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">New Date</label>
            <input type="date" className="w-full p-12 border rounded bg-slate-50 outline-none" value={rescheduleData.date} onChange={e => setRescheduleData({ ...rescheduleData, date: e.target.value })} required />
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">New Time Slot</label>
            <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={rescheduleData.time} onChange={e => setRescheduleData({ ...rescheduleData, time: e.target.value })}>
              <option value="09:30 AM">09:30 AM</option>
              <option value="11:30 AM">11:30 AM</option>
              <option value="02:30 PM">02:30 PM</option>
              <option value="04:30 PM">04:30 PM</option>
            </select>
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setRescheduleModalApp(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save New Schedule</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DoctorAppointments;
