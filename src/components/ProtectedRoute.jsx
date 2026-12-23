import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, Activity } from 'lucide-react';
import { useMediLink } from '../context/MediLinkContext';

const ProtectedRoute = ({ children }) => {
  const { authUser, authLoading } = useMediLink();
  const location = useLocation();

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          background: '#f8fafc',
          color: '#1e293b',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity size={28} color="#2563EB" />
          <span
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              color: '#1D4ED8',
              letterSpacing: '-0.02em',
            }}
          >
            MediCare
          </span>
        </div>
        <Loader2 size={32} color="#2563EB" className="auth-spin" />
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem' }}>
          Verifying your secure session...
        </p>
      </div>
    );
  }

  if (!authUser) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;
