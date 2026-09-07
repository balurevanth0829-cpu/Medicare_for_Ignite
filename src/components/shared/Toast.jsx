import React from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import './Shared.css';

const Toast = () => {
  const { toast } = useMediLink();

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 size={20} className="text-emerald-500" />;
      case 'warning':
        return <AlertTriangle size={20} className="text-amber-500" />;
      case 'danger':
        return <XCircle size={20} className="text-rose-500" />;
      default:
        return <Info size={20} className="text-blue-500" />;
    }
  };

  const getBgClass = () => {
    switch (toast.type) {
      case 'success':
        return 'border-l-4 border-emerald-500 bg-emerald-50 text-emerald-900';
      case 'warning':
        return 'border-l-4 border-amber-500 bg-amber-50 text-amber-900';
      case 'danger':
        return 'border-l-4 border-rose-500 bg-rose-50 text-rose-900';
      default:
        return 'border-l-4 border-blue-500 bg-blue-50 text-blue-900';
    }
  };

  return (
    <div className="fixed bottom-24 right-24 z-50 animate-bounce-in max-w-md shadow-lg rounded-lg p-16 flex items-center gap-12" style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999 }}>
      <div className={`p-12 rounded-lg flex items-center gap-12 ${getBgClass()}`} style={{ border: '1px solid var(--border-color)', boxShadow: '0 10px 25px rgba(0,0,0,0.15)', background: '#ffffff', color: '#1e293b', padding: '12px 16px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        {getIcon()}
        <span className="font-semibold text-sm" style={{ fontWeight: 600, fontSize: '14px' }}>{toast.message}</span>
      </div>
    </div>
  );
};

export default Toast;
