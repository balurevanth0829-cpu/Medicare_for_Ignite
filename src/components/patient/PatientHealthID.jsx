import React from 'react';
import { QrCode, Download, Printer, Share2, Smartphone } from 'lucide-react';

const PatientHealthID = () => {
  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <h2 className="section-title m-0 mb-24">Universal Health ID</h2>

      <div className="grid-2">
        <div className="health-card glass-card relative overflow-hidden" style={{ minHeight: '350px' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary rounded-full opacity-10" style={{ transform: 'translate(30%, -30%)' }}></div>
          
          <div className="flex-between mb-24">
            <h3 className="m-0 text-primary font-bold">MediLink National Health ID</h3>
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Emblem_of_India.svg/200px-Emblem_of_India.svg.png" alt="Gov" style={{ width: '40px', opacity: 0.5 }} />
          </div>

          <div className="flex gap-24 align-center mb-32">
            <img src="/patient-avatar.png" alt="Avatar" style={{ width: '100px', height: '100px', borderRadius: '12px', border: '3px solid var(--primary-color)', objectFit: 'cover' }} />
            <div>
              <h2 className="m-0 mb-8">Vinay</h2>
              <p className="text-secondary m-0 mb-4">DOB: 14 Aug 2005</p>
              <p className="text-secondary m-0">Gender: Male</p>
            </div>
          </div>

          <div className="bg-slate-50 p-16 rounded border text-center">
            <p className="text-sm text-secondary m-0 mb-4">ABHA / Health ID Number</p>
            <h2 className="m-0 tracking-widest font-mono">ML-2026-7G5K9</h2>
          </div>
        </div>

        <div className="actions-card glass-card">
          <div className="flex-center mb-24 p-16 bg-white rounded border">
            {/* Fake QR Code using CSS/SVG for demo */}
            <svg viewBox="0 0 100 100" style={{ width: '150px', height: '150px' }}>
              <rect x="10" y="10" width="30" height="30" fill="currentColor" />
              <rect x="60" y="10" width="30" height="30" fill="currentColor" />
              <rect x="10" y="60" width="30" height="30" fill="currentColor" />
              <rect x="20" y="20" width="10" height="10" fill="white" />
              <rect x="70" y="20" width="10" height="10" fill="white" />
              <rect x="20" y="70" width="10" height="10" fill="white" />
              <rect x="50" y="50" width="40" height="40" fill="currentColor" />
              <rect x="60" y="60" width="10" height="10" fill="white" />
              <rect x="10" y="50" width="20" height="5" fill="currentColor" />
              <rect x="40" y="10" width="10" height="30" fill="currentColor" />
            </svg>
          </div>
          <p className="text-center text-sm text-secondary mb-24">Scan to view complete medical history in emergency.</p>

          <div className="grid-2 gap-12">
            <button className="btn btn-outline"><Download size={18} className="mr-8"/> Download Card</button>
            <button className="btn btn-outline"><Printer size={18} className="mr-8"/> Print</button>
            <button className="btn btn-outline"><Share2 size={18} className="mr-8"/> Share ID</button>
            <button className="btn btn-primary"><Smartphone size={18} className="mr-8"/> Add to Wallet</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientHealthID;
