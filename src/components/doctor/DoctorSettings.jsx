import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { Stethoscope, Building, Lock, Bell, Shield, LogOut, Save, Clock, Key, CheckCircle2, Award } from 'lucide-react';

const DoctorSettings = () => {
  const navigate = useNavigate();
  const { doctorProfile, updateDoctorProfile, showToast } = useMediLink();
  const [activeTab, setActiveTab] = useState('profile');

  // Modals
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: doctorProfile.name,
    specialty: doctorProfile.specialty,
    hospital: doctorProfile.hospital,
    regNumber: doctorProfile.regNumber,
    email: doctorProfile.email,
    phone: doctorProfile.phone,
    photo: doctorProfile.photo
  });

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Availability Schedule State
  const [schedule, setSchedule] = useState([
    { day: 'Monday', shift: '09:00 AM - 02:00 PM', active: true },
    { day: 'Wednesday', shift: '10:00 AM - 04:00 PM', active: true },
    { day: 'Friday', shift: '09:00 AM - 01:00 PM', active: true },
    { day: 'Saturday', shift: '10:00 AM - 01:00 PM', active: false }
  ]);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    updateDoctorProfile(profileForm);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwordForm.oldPassword) {
      showToast('Please enter your current password.', 'warning');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters long.', 'warning');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('Passwords do not match.', 'danger');
      return;
    }
    showToast('Doctor security password updated successfully!', 'success');
    setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
  };

  const toggleScheduleDay = (idx) => {
    const updated = [...schedule];
    updated[idx].active = !updated[idx].active;
    setSchedule(updated);
    showToast(`Updated OPD schedule for ${updated[idx].day}`, 'info');
  };

  const handleLogout = () => {
    showToast('Doctor session logged out securely.', 'info');
    navigate('/');
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Doctor Professional Settings</h2>
          <p className="text-sm text-secondary m-0">Manage hospital affiliation, OPD schedule, credentials & security</p>
        </div>

        <button className="btn btn-outline text-red hover-bg-red flex align-center gap-8" onClick={() => setIsLogoutModalOpen(true)}>
          <LogOut size={18} /> Doctor Logout
        </button>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex gap-12 mb-24 border-b pb-12 overflow-x-auto">
        <button className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('profile')}>
          <Stethoscope size={16} className="mr-8 inline" /> Professional Profile
        </button>
        <button className={`btn ${activeTab === 'schedule' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('schedule')}>
          <Clock size={16} className="mr-8 inline" /> OPD Appointment Schedule
        </button>
        <button className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('security')}>
          <Lock size={16} className="mr-8 inline" /> Password & Security
        </button>
      </div>

      {/* TAB 1: PROFESSIONAL PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleProfileSubmit} className="glass-card flex-col gap-24" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="flex align-center gap-24 border-b pb-20">
            <img src={profileForm.photo} alt="Doctor" className="w-[100px] h-[100px] rounded-full object-cover border-4 border-primary" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <h3 className="m-0 text-lg font-bold">{profileForm.name}</h3>
              <p className="text-sm text-secondary m-0">{profileForm.specialty} • {profileForm.hospital}</p>
              <span className="badge badge-success mt-4 inline-block font-bold">Medical Council Reg: {profileForm.regNumber}</span>
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Doctor Full Name</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} required />
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Specialty & Department</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.specialty} onChange={e => setProfileForm({ ...profileForm, specialty: e.target.value })} required />
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Primary Hospital Affiliation</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.hospital} onChange={e => setProfileForm({ ...profileForm, hospital: e.target.value })} required />
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Medical Registration Number</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.regNumber} onChange={e => setProfileForm({ ...profileForm, regNumber: e.target.value })} required />
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Professional Email</label>
              <input type="email" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} required />
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Contact Phone Number</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} required />
            </div>
          </div>

          <div className="flex justify-end mt-8">
            <button type="submit" className="btn btn-primary flex align-center gap-8">
              <Save size={18} /> Update Doctor Profile
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: OPD APPOINTMENT SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="glass-card flex-col gap-20">
          <h3 className="m-0 text-base font-bold flex align-center gap-8"><Clock className="text-primary"/> Configure Weekly OPD Consultation Hours</h3>
          <p className="text-xs text-secondary m-0 mb-12">Patients can book slots only during active OPD shift hours.</p>

          <div className="flex-col gap-12" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {schedule.map((item, idx) => (
              <div key={idx} className="p-16 border rounded-lg bg-slate-50 flex-between align-center" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <h4 className="m-0 text-sm font-bold">{item.day}</h4>
                  <span className="text-xs text-secondary">{item.shift}</span>
                </div>

                <div className="flex align-center gap-12">
                  <span className={`badge ${item.active ? 'badge-success' : 'badge-danger'}`}>
                    {item.active ? 'OPD Active' : 'Off / Closed'}
                  </span>
                  <button className={`btn btn-sm ${item.active ? 'btn-outline' : 'btn-primary'}`} onClick={() => toggleScheduleDay(idx)}>
                    {item.active ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PASSWORD & SECURITY */}
      {activeTab === 'security' && (
        <form onSubmit={handlePasswordSubmit} className="glass-card flex-col gap-24" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '600px' }}>
          <h3 className="m-0 text-base font-bold flex align-center gap-8"><Key className="text-primary"/> Doctor Portal Password Update</h3>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Current Password</label>
            <input type="password" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="••••••••" value={passwordForm.oldPassword} onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} required />
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">New Password</label>
            <input type="password" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="Minimum 6 characters" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Confirm New Password</label>
            <input type="password" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="Re-enter new password" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required />
          </div>

          <div className="flex justify-end mt-8">
            <button type="submit" className="btn btn-primary flex align-center gap-8">
              <Lock size={16} /> Save Security Credentials
            </button>
          </div>
        </form>
      )}

      {/* DOCTOR LOGOUT CONFIRMATION MODAL */}
      <Modal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} title="Doctor Session Logout">
        <div className="p-16 text-center">
          <LogOut size={48} className="text-red-500 mb-16 mx-auto" />
          <h3 className="m-0 mb-8 font-bold text-slate-900">Are you sure you want to end your doctor session?</h3>
          <p className="text-sm text-secondary mb-24">Active patient consultation queues will be saved securely under your Doctor EHR credentials.</p>
          <div className="flex gap-12 justify-center">
            <button className="btn btn-outline" onClick={() => setIsLogoutModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary bg-red-600 text-white font-bold" onClick={handleLogout} style={{ background: '#dc2626' }}>
              Yes, Doctor Logout
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DoctorSettings;
