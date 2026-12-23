import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import PatientDashboard from './components/PatientDashboard';
import PatientLogin from './components/PatientLogin';
import ProtectedRoute from './components/ProtectedRoute';
import { MediLinkProvider, useMediLink } from './context/MediLinkContext';
import Toast from './components/shared/Toast';
import './App.css';

const DashboardLayout = ({ children }) => {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <div className="top-nav flex-between mb-24">
          <div className="logo-mobile text-gradient font-bold" style={{ display: 'none' }}>
            MediCare
          </div>
          <div className="ml-auto" style={{ fontWeight: 600, color: '#475569' }}>
            Portal
          </div>
        </div>
        {children}
      </main>
    </div>
  );
};

const AuthGate = () => {
  const { authUser, authLoading } = useMediLink();
  if (!authLoading && authUser) {
    return <Navigate to="/dashboard/patient" replace />;
  }
  return <PatientLogin />;
};

function App() {
  return (
    <MediLinkProvider>
      <Toast />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AuthGate />} />
          <Route path="/login/patient" element={<Navigate to="/" replace />} />

          <Route
            path="/dashboard/patient/*"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <PatientDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MediLinkProvider>
  );
}

export default App;
