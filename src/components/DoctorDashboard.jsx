import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DoctorHome from './doctor/DoctorHome';
import DoctorPatientProfile from './doctor/DoctorPatientProfile';
import DoctorAppointments from './doctor/DoctorAppointments';
import DoctorPatients from './doctor/DoctorPatients';
import DoctorAIAssistant from './doctor/DoctorAIAssistant';
import DoctorReports from './doctor/DoctorReports';
import DoctorPrescriptions from './doctor/DoctorPrescriptions';
import DoctorEmergency from './doctor/DoctorEmergency';
import DoctorNotifications from './doctor/DoctorNotifications';
import DoctorAnalytics from './doctor/DoctorAnalytics';
import DoctorSettings from './doctor/DoctorSettings';
import DoctorProfile from './doctor/DoctorProfile';

const DoctorDashboard = () => {
  return (
    <Routes>
      <Route path="/" element={<DoctorHome />} />
      <Route path="/patient-profile/:id" element={<DoctorPatientProfile />} />
      <Route path="/appointments" element={<DoctorAppointments />} />
      <Route path="/patients" element={<DoctorPatients />} />
      <Route path="/ai-assistant" element={<DoctorAIAssistant />} />
      <Route path="/reports" element={<DoctorReports />} />
      <Route path="/prescriptions" element={<DoctorPrescriptions />} />
      <Route path="/emergency" element={<DoctorEmergency />} />
      <Route path="/notifications" element={<DoctorNotifications />} />
      <Route path="/analytics" element={<DoctorAnalytics />} />
      <Route path="/settings" element={<DoctorSettings />} />
      <Route path="/profile" element={<DoctorProfile />} />
    </Routes>
  );
};

export default DoctorDashboard;
