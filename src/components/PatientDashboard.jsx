import React from 'react';
import { Routes, Route } from 'react-router-dom';
import PatientHome from './patient/PatientHome';
import PatientUploadReports from './patient/PatientUploadReports';
import PatientHealthID from './patient/PatientHealthID';
import PatientPrescriptions from './patient/PatientPrescriptions';
import PatientAppointments from './patient/PatientAppointments';
import PatientHospitals from './patient/PatientHospitals';
import PatientEmergency from './patient/PatientEmergency';
import PatientEmergencyNav from './patient/PatientEmergencyNav';
import PatientProfile from './patient/PatientProfile';
import PatientSettings from './patient/PatientSettings';
import PatientVaccines from './patient/PatientVaccines';
import PatientInsurance from './patient/PatientInsurance';
import PatientFamily from './patient/PatientFamily';
import PatientDevices from './patient/PatientDevices';
import PatientAIDisease from './patient/PatientAIDisease';
import PatientNotifications from './patient/PatientNotifications';

const PatientDashboard = () => {
  return (
    <Routes>
      <Route path="/" element={<PatientHome />} />
      <Route path="/upload" element={<PatientUploadReports />} />
      <Route path="/health-id" element={<PatientHealthID />} />
      <Route path="/prescriptions" element={<PatientPrescriptions />} />
      <Route path="/ai-prediction" element={<PatientAIDisease />} />
      <Route path="/reminders" element={<PatientPrescriptions />} /> {/* Medicine Reminder goes to prescriptions view */}
      <Route path="/appointments" element={<PatientAppointments />} />
      <Route path="/hospitals" element={<PatientHospitals />} />
      <Route path="/vaccines" element={<PatientVaccines />} />
      <Route path="/insurance" element={<PatientInsurance />} />
      <Route path="/emergency" element={<PatientEmergency />} />
      <Route path="/emergency-nav" element={<PatientEmergencyNav />} />
      <Route path="/family" element={<PatientFamily />} />
      <Route path="/devices" element={<PatientDevices />} />
      <Route path="/notifications" element={<PatientNotifications />} />
      <Route path="/settings" element={<PatientSettings />} />
      <Route path="/profile" element={<PatientProfile />} />
    </Routes>
  );
};

export default PatientDashboard;
