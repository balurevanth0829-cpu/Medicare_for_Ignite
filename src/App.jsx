import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import PatientDashboard from './components/PatientDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import Landing from './components/Landing';
import PatientLogin from './components/PatientLogin';
import DoctorLogin from './components/DoctorLogin';
import { MediLinkProvider } from './context/MediLinkContext';
import Toast from './components/shared/Toast';
import './App.css';

const DashboardLayout = ({ children, isDoctor }) => {
  return (
    <div className="app-container">
      <Sidebar isDoctor={isDoctor} />
      <main className="main-content">
        <div className="top-nav flex-between mb-24">
          <div className="logo-mobile text-gradient font-bold" style={{display: 'none'}}>
            MediCare
          </div>
          <div className="ml-auto" style={{ fontWeight: 600, color: '#475569' }}>
            {isDoctor ? 'Doctor Portal' : 'Patient Portal'}
          </div>
        </div>
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <MediLinkProvider>
      <Toast />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login/patient" element={<PatientLogin />} />
          <Route path="/login/doctor" element={<DoctorLogin />} />
          
          <Route 
            path="/dashboard/patient/*" 
            element={
              <DashboardLayout isDoctor={false}>
                <PatientDashboard />
              </DashboardLayout>
            } 
          />
          <Route 
            path="/dashboard/doctor/*" 
            element={
              <DashboardLayout isDoctor={true}>
                <DoctorDashboard />
              </DashboardLayout>
            } 
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MediLinkProvider>
  );
}

export default App;
