import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Upload, UserRound, Pill,
  MapPin, Calendar, Settings, LogOut, Activity, QrCode,
  Syringe, Phone
} from 'lucide-react';
import { useMediLink } from '../context/MediLinkContext';
import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const { patientProfile, authUser, logoutUser } = useMediLink();
  const displayName = patientProfile?.name || authUser?.displayName || 'Patient';
  const displayHealthId = patientProfile?.healthId || 'Health ID';

  const patientNav = [
    { icon: <Home className="nav-icon" />, label: 'Dashboard', path: '/dashboard/patient' },
    { icon: <Upload className="nav-icon" />, label: 'Upload Reports', path: '/dashboard/patient/upload' },
    { icon: <QrCode className="nav-icon" />, label: 'Health ID', path: '/dashboard/patient/health-id' },
    { icon: <Pill className="nav-icon" />, label: 'Prescriptions', path: '/dashboard/patient/prescriptions' },
    { icon: <Calendar className="nav-icon" />, label: 'Appointments', path: '/dashboard/patient/appointments' },
    { icon: <MapPin className="nav-icon" />, label: 'Nearby Hospitals', path: '/dashboard/patient/hospitals' },
    { icon: <Syringe className="nav-icon" />, label: 'Vaccination History', path: '/dashboard/patient/vaccines' },
    { icon: <Phone className="nav-icon" />, label: 'Emergency Contacts', path: '/dashboard/patient/emergency' },
    { icon: <Settings className="nav-icon" />, label: 'Settings', path: '/dashboard/patient/settings' },
    { icon: <UserRound className="nav-icon" />, label: 'Profile', path: '/dashboard/patient/profile' },
  ];

  const handleLogout = async () => {
    await logoutUser();
    navigate('/', { replace: true });
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <Activity className="logo-icon" size={28} />
        <span className="text-gray-900 font-bold">MediCare</span>
      </div>

      <div className="sidebar-profile">
        <div className="profile-card">
          <div className="profile-img-wrapper">
            <img src={patientProfile?.photo || '/patient-avatar.png'} alt={displayName} className="profile-img" />
          </div>
          <div className="profile-info">
            <h4 className="profile-name">{displayName}</h4>
            <p className="profile-specialty">{displayHealthId}</p>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {patientNav.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            end={item.path === '/dashboard/patient'}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        className="nav-item logout-item"
        onClick={handleLogout}
        style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
      >
        <LogOut className="nav-icon" />
        <span>Logout</span>
      </button>

      <div className="health-id-card">
        <div className="qr-code">
          <QrCode size={32} />
        </div>
        <p>Scan to view Health ID</p>
        <span>{displayHealthId}</span>
      </div>
    </div>
  );
};

export default Sidebar;
