import React from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { Pill, Download, Printer, RefreshCw, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PatientPrescriptions = () => {
  const { medicines } = useMediLink();
  const navigate = useNavigate();

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24">
        <h2 className="section-title m-0">My Prescriptions</h2>
        <button className="btn btn-outline" onClick={() => navigate('/dashboard/patient/records')}>
          View Uploaded Prescriptions
        </button>
      </div>

      <div className="grid-2">
        {medicines.map(med => (
          <div key={med.id} className="glass-card border-l-4" style={{ borderLeftColor: med.status === 'Active' ? 'var(--green)' : 'var(--border-color)' }}>
            <div className="flex-between mb-16">
              <div className="flex align-center gap-12">
                <div className="p-8 rounded bg-primary-100 text-primary">
                  <Pill size={24} />
                </div>
                <div>
                  <h3 className="m-0 text-lg">{med.name}</h3>
                  <p className="text-sm text-secondary m-0">Prescribed by {med.doctor}</p>
                </div>
              </div>
              <span className={`badge ${med.status === 'Active' ? 'badge-success' : ''}`}>{med.status}</span>
            </div>

            <div className="grid-2 gap-12 mb-20 bg-slate-50 p-12 rounded border">
              <div>
                <p className="text-xs text-secondary m-0">Dosage</p>
                <p className="font-bold m-0">{med.dosage}</p>
              </div>
              <div>
                <p className="text-xs text-secondary m-0">Timing</p>
                <p className="font-bold m-0">{med.timing} ({med.timeOfDay})</p>
              </div>
              <div>
                <p className="text-xs text-secondary m-0">Frequency</p>
                <p className="font-bold m-0">{med.frequency}</p>
              </div>
              <div>
                <p className="text-xs text-secondary m-0">Duration</p>
                <p className="font-bold m-0">{med.duration}</p>
              </div>
            </div>

            <div className="flex gap-8">
              <button className="btn btn-primary flex-1"><RefreshCw size={16} className="mr-8"/> Request Refill</button>
              <button className="btn btn-outline flex-1"><Download size={16} className="mr-8"/> Download</button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-24 glass-card bg-orange-50 border-orange border">
         <h3 className="flex align-center gap-8 text-orange-700 m-0 mb-8"><AlertCircle size={20}/> Interaction Warnings</h3>
         <p className="text-orange-800 m-0 text-sm">No known severe interactions between your current active medications. Always consult your doctor before starting new supplements.</p>
      </div>
    </div>
  );
};

export default PatientPrescriptions;
