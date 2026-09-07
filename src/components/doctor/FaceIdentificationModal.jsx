import React, { useState, useEffect } from 'react';
import { Camera, X, Upload, Scan, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FaceIdentificationModal = ({ isOpen, onClose }) => {
  const [scanState, setScanState] = useState('idle'); // idle, initializing, detecting, identifying, success, error
  const navigate = useNavigate();

  useEffect(() => {
    if (scanState === 'initializing') {
      setTimeout(() => setScanState('detecting'), 1500);
    } else if (scanState === 'detecting') {
      setTimeout(() => setScanState('identifying'), 2000);
    } else if (scanState === 'identifying') {
      setTimeout(() => setScanState('success'), 2500);
    } else if (scanState === 'success') {
      setTimeout(() => {
        onClose();
        navigate('/dashboard/doctor/patient-profile/ML-2026-7G5K9'); // Mock successful identification
      }, 1500);
    }
  }, [scanState, navigate, onClose]);

  const handleStartScan = () => {
    setScanState('initializing');
  };

  const handleReset = () => {
    setScanState('idle');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '24px', position: 'relative', borderRadius: '12px', backgroundColor: 'white', overflow: 'hidden' }}>
        
        <button 
          onClick={onClose} 
          style={{ position: 'absolute', top: '16px', right: '16px', border: 'none', background: 'transparent', cursor: 'pointer' }}
        >
          <X size={24} className="text-secondary hover:text-red-500 transition-colors" />
        </button>

        <div className="text-center mb-16">
          <div className="flex justify-center mb-8 text-red-500">
            <Scan size={40} />
          </div>
          <h2 className="m-0 text-xl font-bold">Emergency Face Identification</h2>
          <p className="text-secondary text-sm mt-4">Identify unconscious or unknown patients securely.</p>
        </div>

        {/* Camera Preview Area */}
        <div style={{ position: 'relative', width: '100%', height: '300px', backgroundColor: '#000', borderRadius: '8px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
          
          {scanState === 'idle' && (
            <div className="text-center text-white p-4">
               <Camera size={48} className="mx-auto mb-8 opacity-50" />
               <p>Camera is ready</p>
            </div>
          )}

          {scanState !== 'idle' && scanState !== 'success' && (
             <div className="text-white text-center" style={{ zIndex: 10 }}>
                 <Scan className={`mx-auto mb-4 ${scanState === 'identifying' ? 'animate-pulse' : 'animate-spin'}`} size={48} />
                 <p className="font-medium">
                   {scanState === 'initializing' && 'Initializing camera...'}
                   {scanState === 'detecting' && 'Detecting face...'}
                   {scanState === 'identifying' && 'Identifying patient...'}
                 </p>
             </div>
          )}

          {scanState === 'success' && (
             <div className="text-green-500 text-center" style={{ zIndex: 10 }}>
                 <AlertCircle className="mx-auto mb-4" size={48} />
                 <p className="font-medium">Match Found!</p>
                 <p className="text-sm text-white">Redirecting to profile...</p>
             </div>
          )}

          {/* Face Detection Frame Outline */}
          <div style={{ 
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: '200px', height: '240px', border: '2px dashed rgba(255,255,255,0.5)', borderRadius: '100px',
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.6)',
            pointerEvents: 'none',
            borderColor: scanState === 'success' ? '#22c55e' : scanState === 'identifying' ? '#3b82f6' : 'rgba(255,255,255,0.5)'
          }}></div>
          
          {scanState === 'identifying' && (
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '4px', backgroundColor: '#3b82f6',
              boxShadow: '0 0 10px #3b82f6', animation: 'scanline 2s linear infinite'
            }}></div>
          )}
        </div>

        <div className="text-center mb-16">
          <p className="text-sm font-medium text-slate-700">
             {scanState === 'idle' ? "Position the patient's face inside the frame" : "Hold still for accurate scanning"}
          </p>
        </div>

        <div className="flex flex-col gap-12">
          {scanState === 'idle' ? (
            <>
              <button 
                className="btn btn-primary w-full flex justify-center items-center gap-8 py-12"
                onClick={handleStartScan}
              >
                <Scan size={20} />
                Start Face Scan
              </button>
              <button className="btn border w-full flex justify-center items-center gap-8 py-12 bg-slate-50 hover:bg-slate-100">
                <Upload size={20} />
                Upload Patient Photo
              </button>
            </>
          ) : (
            <button 
              className="btn border w-full flex justify-center items-center gap-8 py-12 bg-slate-50 hover:bg-slate-100 text-slate-600"
              onClick={handleReset}
              disabled={scanState === 'success'}
            >
              Cancel Scan
            </button>
          )}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scanline {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}} />
    </div>
  );
};

export default FaceIdentificationModal;
