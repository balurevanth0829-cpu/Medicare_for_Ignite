import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { useMediLink } from '../../context/MediLinkContext';
import { auth } from '../../firebase';
import Modal from '../shared/Modal';
import { User, Lock, Bell, Globe, Shield, LogOut, Save, Camera, CheckCircle2, AlertTriangle, Key } from 'lucide-react';

const PatientSettings = () => {
  const navigate = useNavigate();
  const { patientProfile, updatePatientProfile, logoutUser, showToast } = useMediLink();
  const [activeTab, setActiveTab] = useState('profile');

  // Modals
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: patientProfile.name,
    email: patientProfile.email,
    phone: patientProfile.phone,
    dob: patientProfile.dob,
    address: patientProfile.address,
    bloodGroup: patientProfile.bloodGroup,
    photo: patientProfile.photo
  });

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Preferences State
  const [language, setLanguage] = useState('English (US)');
  const [notifications, setNotifications] = useState({
    appointments: true,
    medicines: true,
    reports: true,
    emergencyBroadcast: true
  });

  useEffect(() => {
    setProfileForm({
      name: patientProfile.name || '',
      email: patientProfile.email || '',
      phone: patientProfile.phone || '',
      dob: patientProfile.dob || '',
      address: patientProfile.address || '',
      bloodGroup: patientProfile.bloodGroup || '',
      photo: patientProfile.photo || '/patient-avatar.png'
    });
  }, [patientProfile]);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    updatePatientProfile(profileForm);
  };

  const handlePasswordSubmit = async (e) => {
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
      showToast('New password and confirm password do not match.', 'danger');
      return;
    }
    if (!auth?.currentUser || !auth.currentUser.email) {
      showToast('Please sign in again to update your password.', 'warning');
      return;
    }
    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, passwordForm.oldPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, passwordForm.newPassword);
      showToast('Password updated successfully!', 'success');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const msg =
        err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential'
          ? 'Current password is incorrect.'
          : err?.code === 'auth/weak-password'
          ? 'New password is too weak. Use at least 6 characters.'
          : 'Could not update password. Please try again.';
      showToast(msg, 'danger');
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileForm({ ...profileForm, photo: reader.result });
        showToast('Profile photo updated!', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogout = async () => {
    setIsLogoutModalOpen(false);
    await logoutUser();
    navigate('/', { replace: true });
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Patient Account Settings</h2>
          <p className="text-sm text-secondary m-0">Manage profile data, password security, privacy & notifications</p>
        </div>

        <button className="btn btn-outline text-red hover-bg-red flex align-center gap-8" onClick={() => setIsLogoutModalOpen(true)}>
          <LogOut size={18} /> Logout
        </button>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex gap-12 mb-24 border-b pb-12 overflow-x-auto">
        <button className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('profile')}>
          <User size={16} className="mr-8 inline" /> Personal Profile
        </button>
        <button className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('security')}>
          <Lock size={16} className="mr-8 inline" /> Security & Password
        </button>
        <button className={`btn ${activeTab === 'notifications' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('notifications')}>
          <Bell size={16} className="mr-8 inline" /> Notifications & Language
        </button>
        <button className={`btn ${activeTab === 'privacy' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('privacy')}>
          <Shield size={16} className="mr-8 inline" /> Privacy & Permissions
        </button>
      </div>

      {/* TAB 1: PERSONAL PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleProfileSubmit} className="glass-card flex-col gap-24" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="flex align-center gap-24 border-b pb-20">
            <div className="relative">
              <img src={profileForm.photo} alt="Avatar" className="w-[100px] h-[100px] rounded-full object-cover border-4 border-primary" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }} />
              <label htmlFor="settings-photo-input" className="btn-icon-rounded absolute bottom-0 right-0 bg-primary text-white border-2 border-white cursor-pointer" style={{ position: 'absolute', bottom: 0, right: 0, width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyCenter: 'center', background: '#2563eb', color: 'white', borderRadius: '50%', cursor: 'pointer' }}>
                <Camera size={14} />
              </label>
              <input type="file" id="settings-photo-input" className="hidden" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            </div>

            <div>
              <h3 className="m-0 text-lg font-bold">{profileForm.name}</h3>
              <p className="text-sm text-secondary m-0">Universal Health ID: <strong>{patientProfile.healthId}</strong></p>
              <span className="text-xs text-emerald-600 font-bold block mt-4">Verified Citizen Health Pass ✓</span>
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Full Name</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} required />
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Email Address</label>
              <input type="email" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} required />
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Phone Number</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} required />
            </div>

            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Date of Birth</label>
              <input type="date" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.dob} onChange={e => setProfileForm({ ...profileForm, dob: e.target.value })} required />
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Residential Address</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={profileForm.address} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} required />
          </div>

          <div className="flex justify-end mt-8">
            <button type="submit" className="btn btn-primary flex align-center gap-8">
              <Save size={18} /> Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SECURITY & PASSWORD */}
      {activeTab === 'security' && (
        <form onSubmit={handlePasswordSubmit} className="glass-card flex-col gap-24" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '600px' }}>
          <h3 className="m-0 text-base font-bold flex align-center gap-8"><Key className="text-primary"/> Change Account Password</h3>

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
              <Lock size={16} /> Update Password
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: NOTIFICATIONS & LANGUAGE */}
      {activeTab === 'notifications' && (
        <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="glass-card flex-col gap-16">
            <h3 className="m-0 text-base font-bold flex align-center gap-8"><Globe className="text-primary"/> App Language & Interface</h3>
            <div className="p-16 border rounded bg-slate-50" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <label className="text-sm font-bold text-secondary mb-8 block">Select Primary Language</label>
              <select className="w-full p-12 border rounded bg-white outline-none font-bold" value={language} onChange={e => { setLanguage(e.target.value); showToast(`App language set to ${e.target.value}`, 'success'); }}>
                <option value="English (US)">English (US)</option>
                <option value="Hindi (हिन्दी)">Hindi (हिन्दी)</option>
                <option value="Telugu (తెలుగు)">Telugu (తెలుగు)</option>
                <option value="Tamil (தமிழ்)">Tamil (தமிழ்)</option>
                <option value="Marathi (मराठी)">Marathi (मराठी)</option>
              </select>
            </div>
          </div>

          <div className="glass-card flex-col gap-16">
            <h3 className="m-0 text-base font-bold flex align-center gap-8"><Bell className="text-primary"/> Alert Channels</h3>
            {Object.keys(notifications).map((key) => (
              <div key={key} className="flex-between p-12 border-b last:border-0 align-center">
                <span className="capitalize text-sm font-medium">{key.replace(/([A-Z])/g, ' $1')} Notifications</span>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-blue-600 cursor-pointer"
                  checked={notifications[key]} 
                  onChange={() => {
                    const updated = { ...notifications, [key]: !notifications[key] };
                    setNotifications(updated);
                    showToast('Notification preference saved.', 'info');
                  }}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PRIVACY & LOGOUT */}
      {activeTab === 'privacy' && (
        <div className="glass-card flex-col gap-16" style={{ maxWidth: '650px' }}>
          <h3 className="m-0 text-base font-bold flex align-center gap-8 text-slate-900"><Shield className="text-emerald-600"/> Privacy & EHR Data Permissions</h3>
          
          <div className="p-16 border rounded bg-slate-50 flex-between align-center" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div>
              <h4 className="m-0 text-sm font-bold">Emergency Doctor Record Access</h4>
              <p className="text-xs text-secondary m-0">Allow verified ER doctors to view allergy & blood group data during triage</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600 cursor-pointer" style={{ width: '20px', height: '20px' }} />
          </div>

          <div className="p-16 border rounded bg-slate-50 flex-between align-center" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div>
              <h4 className="m-0 text-sm font-bold">AI Clinical Analysis Opt-In</h4>
              <p className="text-xs text-secondary m-0">Use uploaded MRI and blood lab reports for AI disease prediction</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600 cursor-pointer" style={{ width: '20px', height: '20px' }} />
          </div>

          <div className="border-t pt-16 mt-8 flex justify-end">
            <button className="btn btn-outline text-red hover-bg-red flex align-center gap-8" onClick={() => setIsLogoutModalOpen(true)}>
              <LogOut size={16} /> Logout from Patient Account
            </button>
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRMATION MODAL */}
      <Modal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)} title="Confirm Logout">
        <div className="p-16 text-center">
          <LogOut size={48} className="text-red-500 mb-16 mx-auto" />
          <h3 className="m-0 mb-8 font-bold text-slate-900">Are you sure you want to logout?</h3>
          <p className="text-sm text-secondary mb-24">You will need to log in again with your email ID and password to access your Health ID records.</p>
          <div className="flex gap-12 justify-center">
            <button className="btn btn-outline" onClick={() => setIsLogoutModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary bg-red-600 text-white font-bold" onClick={handleLogout} style={{ background: '#dc2626' }}>
              Yes, Logout Now
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PatientSettings;
