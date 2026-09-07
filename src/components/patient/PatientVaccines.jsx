import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { Syringe, Calendar, Download, ShieldCheck, Plus, CheckCircle2, AlertCircle, Award } from 'lucide-react';

const PatientVaccines = () => {
  const { vaccines, recommendedVaccines, addVaccine, showToast } = useMediLink();
  const [activeTab, setActiveTab] = useState('history');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [selectedVaccineForBooking, setSelectedVaccineForBooking] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: 'Tetanus Booster (Tdap)',
    date: new Date().toISOString().split('T')[0],
    dose: 'Booster Dose',
    hospital: 'Apollo Hospital',
    verifiedBy: 'Dr. Christian Barnard'
  });

  const [bookingDate, setBookingDate] = useState('2026-09-25');
  const [bookingHospital, setBookingHospital] = useState('Apollo Hospital');

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.date) {
      showToast('Please enter mandatory vaccine details.', 'warning');
      return;
    }
    addVaccine(formData);
    setIsAddModalOpen(false);
  };

  const handleBookSubmit = (e) => {
    e.preventDefault();
    showToast(`Vaccination slot booked for ${selectedVaccineForBooking?.name} on ${bookingDate} at ${bookingHospital}!`, 'success');
    setIsBookModalOpen(false);
  };

  const handleDownloadCertificate = (vaccineName) => {
    showToast(`Downloading official immunization certificate for ${vaccineName}...`, 'info');
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Vaccination History & Immunization</h2>
          <p className="text-sm text-secondary m-0">Verified digital immunization records & recommended boosters</p>
        </div>

        <div className="flex gap-12">
          <button className="btn btn-outline flex align-center gap-8" onClick={() => setIsAddModalOpen(true)}>
            <Plus size={18} /> Add Vaccine Record
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-12 mb-24 border-b pb-12">
        <button 
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('history')}
        >
          Recorded Vaccinations ({vaccines.length})
        </button>
        <button 
          className={`btn ${activeTab === 'recommended' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('recommended')}
        >
          Recommended Boosters ({recommendedVaccines.length})
        </button>
      </div>

      {activeTab === 'history' ? (
        <div className="glass-card">
          <div className="flex-between mb-20 border-b pb-16">
            <div className="flex align-center gap-8">
              <Award className="text-emerald-600" size={24} />
              <div>
                <h3 className="m-0 text-base font-bold">Universal Health ID Digital Immunity Vault</h3>
                <span className="text-xs text-secondary">Authorized by Ministry of Health & Hospital Partners</span>
              </div>
            </div>
            <span className="badge badge-success flex align-center gap-4">
              <ShieldCheck size={14} /> {vaccines.length} Verified Records
            </span>
          </div>

          <div className="vertical-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {vaccines.map((v, i) => (
              <div key={v.id} className="glass-card p-20 flex-between align-center border-left-emerald" style={{ borderLeft: '4px solid #10b981', background: '#f8fafc' }}>
                <div className="flex gap-16 align-center">
                  <div className="p-12 rounded-full bg-emerald-100 text-emerald-700 flex align-center justify-center">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <div className="flex align-center gap-8 mb-4">
                      <h4 className="m-0 text-base font-bold">{v.name}</h4>
                      <span className="badge badge-primary text-xs">{v.dose}</span>
                    </div>
                    <p className="text-sm text-secondary m-0 mb-4">Administered at <strong>{v.hospital}</strong> by {v.verifiedBy}</p>
                    <span className="text-xs text-tertiary flex align-center gap-4">
                      <Calendar size={12} /> Date Administered: {v.date}
                    </span>
                  </div>
                </div>

                <div className="flex gap-8">
                  <button className="btn btn-outline btn-sm flex align-center gap-4" onClick={() => handleDownloadCertificate(v.name)}>
                    <Download size={14} /> Certificate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {recommendedVaccines.map(rv => (
            <div key={rv.id} className="glass-card flex-col flex-between p-24" style={{ borderTop: '4px solid var(--primary-color)' }}>
              <div>
                <div className="flex-between mb-12">
                  <span className="badge badge-warning flex align-center gap-4">
                    <AlertCircle size={14} /> {rv.due}
                  </span>
                  <span className="badge border">{rv.priority} Priority</span>
                </div>
                <h3 className="m-0 mb-8">{rv.name}</h3>
                <p className="text-sm text-secondary mb-20">{rv.description}</p>
              </div>

              <button 
                className="btn btn-primary w-full flex align-center justify-center gap-8"
                onClick={() => { setSelectedVaccineForBooking(rv); setIsBookModalOpen(true); }}
              >
                <Calendar size={16} /> Book Vaccination Slot
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ADD VACCINE MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Vaccination Record">
        <form onSubmit={handleAddSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Vaccine Name</label>
            <input 
              type="text" 
              className="w-full p-12 border rounded bg-slate-50 outline-none" 
              placeholder="e.g. Hepatitis B, Tdap Booster, Measles"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Dose Number / Label</label>
              <input 
                type="text" 
                className="w-full p-12 border rounded bg-slate-50 outline-none" 
                placeholder="e.g. Dose 1, Dose 2, Booster"
                value={formData.dose}
                onChange={e => setFormData({ ...formData, dose: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Date Administered</label>
              <input 
                type="date" 
                className="w-full p-12 border rounded bg-slate-50 outline-none" 
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Hospital / Clinic</label>
              <input 
                type="text" 
                className="w-full p-12 border rounded bg-slate-50 outline-none" 
                value={formData.hospital}
                onChange={e => setFormData({ ...formData, hospital: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Administered / Verified By Doctor</label>
              <input 
                type="text" 
                className="w-full p-12 border rounded bg-slate-50 outline-none" 
                value={formData.verifiedBy}
                onChange={e => setFormData({ ...formData, verifiedBy: e.target.value })}
              />
            </div>
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Vaccine Record</button>
          </div>
        </form>
      </Modal>

      {/* BOOK VACCINE SLOT MODAL */}
      <Modal isOpen={isBookModalOpen} onClose={() => setIsBookModalOpen(false)} title={`Book Slot for ${selectedVaccineForBooking?.name}`}>
        <form onSubmit={handleBookSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p className="text-sm text-secondary">Schedule your immunization appointment at an authorized center.</p>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Select Vaccination Center</label>
            <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={bookingHospital} onChange={e => setBookingHospital(e.target.value)}>
              <option value="Apollo Hospital Jubilee Hills">Apollo Hospital Jubilee Hills</option>
              <option value="Yashoda Hospital Somajiguda">Yashoda Hospital Somajiguda</option>
              <option value="CARE Hospitals Banjara Hills">CARE Hospitals Banjara Hills</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Preferred Date</label>
            <input type="date" className="w-full p-12 border rounded bg-slate-50 outline-none" value={bookingDate} onChange={e => setBookingDate(e.target.value)} required />
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsBookModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Confirm Vaccination Booking</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientVaccines;
