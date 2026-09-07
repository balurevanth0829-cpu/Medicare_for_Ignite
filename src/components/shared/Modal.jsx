import React from 'react';
import { X } from 'lucide-react';
import './Shared.css'; // We will create this

const Modal = ({ isOpen, onClose, title, children, maxWidth = '800px' }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div className="modal-content glass-card" onClick={e => e.stopPropagation()} style={{ maxWidth }}>
        <div className="modal-header flex-between mb-16">
          <h2 className="m-0">{title}</h2>
          <button className="btn-icon-small" onClick={onClose}><X size={20}/></button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
