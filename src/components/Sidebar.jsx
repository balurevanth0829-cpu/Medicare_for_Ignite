import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, FolderOpen, Upload, UserRound, Pill, Brain, 
  MapPin, CalendarPlus, Calendar, MessageSquare, 
  Settings, LogOut, Activity, QrCode, HeartPulse, 
  Syringe, ShieldCheck, Phone, Users, Watch, Bell, PieChart, FileText, AlertTriangle
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ isDoctor }) => {
  const patientNav = [
    { icon: <Home className="nav-icon" />, label: 'Dashboard', path: '/dashboard/patient' },
    { icon: <Upload className="nav-icon" />, label: 'Upload Reports', path: '/dashboard/patient/upload' },
    { icon: <QrCode className="nav-icon" />, label: 'Health ID', path: '/dashboard/patient/health-id' },
    { icon: <Pill className="nav-icon" />, label: 'Prescriptions', path: '/dashboard/patient/prescriptions' },
    { icon: <Calendar className="nav-icon" />, label: 'Appointments', path: '/dashboard/patient/appointments' },
    { icon: <MapPin className="nav-icon" />, label: 'Nearby Hospitals', path: '/dashboard/patient/hospitals' },
    { icon: <Syringe className="nav-icon" />, label: 'Vaccination History', path: '/dashboard/patient/vaccines' },
    { icon: <ShieldCheck className="nav-icon" />, label: 'Insurance', path: '/dashboard/patient/insurance' },
    { icon: <Phone className="nav-icon" />, label: 'Emergency Contacts', path: '/dashboard/patient/emergency' },
    { icon: <Users className="nav-icon" />, label: 'Family Medical History', path: '/dashboard/patient/family' },
    { icon: <Watch className="nav-icon" />, label: 'Connected Devices', path: '/dashboard/patient/devices' },
    { icon: <Settings className="nav-icon" />, label: 'Settings', path: '/dashboard/patient/settings' },
    { icon: <UserRound className="nav-icon" />, label: 'Profile', path: '/dashboard/patient/profile' },
  ];

  const doctorNav = [
    { icon: <Home className="nav-icon" />, label: 'Dashboard', path: '/dashboard/doctor' },
    { icon: <Calendar className="nav-icon" />, label: 'Appointments', path: '/dashboard/doctor/appointments' },
    { icon: <Users className="nav-icon" />, label: 'My Patients', path: '/dashboard/doctor/patients' },
    { icon: <FileText className="nav-icon" />, label: 'Reports', path: '/dashboard/doctor/reports' },
    { icon: <Pill className="nav-icon" />, label: 'Prescriptions', path: '/dashboard/doctor/prescriptions' },
    { icon: <AlertTriangle className="nav-icon" />, label: 'Emergency Cases', path: '/dashboard/doctor/emergency' },
    { icon: <Bell className="nav-icon" />, label: 'Notifications', path: '/dashboard/doctor/notifications' },
    { icon: <PieChart className="nav-icon" />, label: 'Analytics', path: '/dashboard/doctor/analytics' },
    { icon: <Settings className="nav-icon" />, label: 'Settings', path: '/dashboard/doctor/settings' },
    { icon: <UserRound className="nav-icon" />, label: 'Profile', path: '/dashboard/doctor/profile' },
  ];

  const navItems = isDoctor ? doctorNav : patientNav;

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <Activity className="logo-icon" size={28} />
        <span className="text-gray-900 font-bold">MediCare</span>
      </div>

      <div className="sidebar-profile">
        {isDoctor ? (
          <div className="profile-card">
            <div className="profile-img-wrapper">
              <img src="/dr-barnard.png" alt="Dr. Christian Barnard" className="profile-img" />
              <div className="hospital-badge" title="Apollo Hospital">
                <img src="https://upload.wikimedia.org/wikipedia/en/thumb/3/30/Apollo_Hospitals_Logo.svg/1200px-Apollo_Hospitals_Logo.svg.png" alt="" />
              </div>
            </div>
            <div className="profile-info">
              <h4 className="profile-name">Dr. Christian Barnard</h4>
              <p className="profile-specialty">Cardiologist</p>
            </div>
          </div>
        ) : (
          <div className="profile-card">
            <div className="profile-img-wrapper">
              <img src="/patient-avatar.png" alt="Vinay" className="profile-img" />
            </div>
            <div className="profile-info">
              <h4 className="profile-name">Vinay</h4>
              <p className="profile-specialty">ML-2026-7G5K9</p>
            </div>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, index) => (
          <NavLink 
            key={index} 
            to={item.path} 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            end={item.path === '/dashboard/patient' || item.path === '/dashboard/doctor'}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="nav-item logout-item" onClick={() => window.location.href = '/'}>
        <LogOut className="nav-icon" />
        <span>Logout</span>
      </div>

      {!isDoctor && (
        <div className="health-id-card">
          <div className="qr-code">
            <QrCode size={32} />
          </div>
          <p>Scan to view Health ID</p>
          <span>ML-2026-7G5K9</span>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
