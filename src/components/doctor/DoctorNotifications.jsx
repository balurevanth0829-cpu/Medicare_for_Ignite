import React from 'react';
import PatientNotifications from '../patient/PatientNotifications';

// Reuse the generic notifications UI
const DoctorNotifications = () => {
  return (
    <div className="doctor-context-wrapper">
       <PatientNotifications />
    </div>
  );
};

export default DoctorNotifications;
