import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { Pill, Save, Printer, Send, AlertTriangle, CheckCircle, Search } from 'lucide-react';

const DoctorPrescriptions = () => {
  const { addMedicine } = useMediLink();
  const [medicine, setMedicine] = useState({ name: '', dosage: '', frequency: '', duration: '', instructions: '' });
  const [interactionCheck, setInteractionCheck] = useState(null);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    addMedicine({
      name: medicine.name,
      dosage: medicine.dosage,
      timing: medicine.instructions || 'After Food',
      frequency: medicine.frequency,
      doctor: 'Dr. Christian Barnard',
      duration: medicine.duration,
      status: 'Active',
      timeOfDay: 'Morning'
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    setMedicine({ name: '', dosage: '', frequency: '', duration: '', instructions: '' });
    setInteractionCheck(null);
  };

  const handleSearchMedicine = (e) => {
    const val = e.target.value;
    setMedicine({ ...medicine, name: val });
    
    if (val.toLowerCase().includes('penicillin')) {
      setInteractionCheck('warning');
    } else if (val.length > 3) {
      setInteractionCheck('safe');
    } else {
      setInteractionCheck(null);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <h2 className="section-title m-0 mb-24">Prescription Assistant</h2>
      
      <div className="grid-2">
        <div className="glass-card">
          <h3 className="m-0 mb-16 flex align-center gap-8"><Pill className="text-primary"/> Write Prescription</h3>
          
          <div className="flex-col gap-16">
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Select Patient</label>
              <select className="w-full p-12 border rounded bg-slate-50 outline-none">
                <option>Vinay (ML-2026-7G5K9)</option>
                <option>Priya (ML-2026-9A1B2)</option>
              </select>
            </div>

            <div className="relative">
              <label className="text-sm font-bold text-secondary mb-4 block">Medicine Name</label>
              <div className="flex align-center border rounded bg-slate-50 focus-within:border-primary px-12">
                <Search size={16} className="text-secondary"/>
                <input 
                  type="text" 
                  className="w-full p-12 border-none bg-transparent outline-none" 
                  placeholder="Type medicine name..."
                  value={medicine.name}
                  onChange={handleSearchMedicine}
                />
              </div>
              
              {interactionCheck === 'warning' && (
                <div className="mt-8 p-12 bg-red-50 text-red-700 border border-red-200 rounded flex gap-8 align-center text-sm animate-fade-in">
                  <AlertTriangle size={16}/> High Risk: Patient has documented allergy to Penicillin.
                </div>
              )}
              {interactionCheck === 'safe' && (
                <div className="mt-8 p-12 bg-green-50 text-green-700 border border-green-200 rounded flex gap-8 align-center text-sm animate-fade-in">
                  <CheckCircle size={16}/> Safe: No known interactions or allergies detected.
                </div>
              )}
            </div>

            <div className="grid-2 gap-16">
              <div>
                <label className="text-sm font-bold text-secondary mb-4 block">Dosage</label>
                <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="e.g. 50mg" value={medicine.dosage} onChange={e => setMedicine({...medicine, dosage: e.target.value})}/>
              </div>
              <div>
                <label className="text-sm font-bold text-secondary mb-4 block">Frequency</label>
                <select className="w-full p-12 border rounded bg-slate-50 outline-none" value={medicine.frequency} onChange={e => setMedicine({...medicine, frequency: e.target.value})}>
                  <option value="">Select frequency</option>
                  <option>1-0-0 (Morning)</option>
                  <option>1-0-1 (Morning & Night)</option>
                  <option>1-1-1 (Thrice daily)</option>
                  <option>SOS (As needed)</option>
                </select>
              </div>
            </div>

            <div className="grid-2 gap-16">
              <div>
                <label className="text-sm font-bold text-secondary mb-4 block">Duration</label>
                <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="e.g. 5 days" value={medicine.duration} onChange={e => setMedicine({...medicine, duration: e.target.value})}/>
              </div>
              <div>
                <label className="text-sm font-bold text-secondary mb-4 block">Special Instructions</label>
                <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" placeholder="e.g. After Food" value={medicine.instructions} onChange={e => setMedicine({...medicine, instructions: e.target.value})}/>
              </div>
            </div>

            {saved ? (
               <div className="p-12 bg-green-100 text-green-800 rounded flex-center font-bold transition-all"><CheckCircle className="mr-8"/> Prescription Saved & Synced</div>
            ) : (
               <div className="flex gap-12 mt-16">
                 <button 
                   className="btn btn-primary flex-1" 
                   onClick={handleSave} 
                   disabled={!medicine.name || interactionCheck === 'warning'}
                 >
                   <Save size={18} className="mr-8"/> Save & Sign
                 </button>
               </div>
            )}
          </div>
        </div>

        <div className="glass-card flex-col">
           <h3 className="m-0 mb-16 text-primary flex align-center gap-8"><CheckCircle/> Current Draft Preview</h3>
           <div className="flex-1 bg-slate-50 rounded border p-24 font-mono text-sm relative">
              <h2 className="text-center mb-8 border-b pb-8">Apollo Hospital</h2>
              <p className="mb-24"><strong>Doctor:</strong> Dr. Christian Barnard<br/><strong>Patient:</strong> Vinay (ML-2026-7G5K9)<br/><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
              
              <div className="min-h-[200px]">
                <h2 className="text-primary text-3xl mb-8">Rx</h2>
                {medicine.name ? (
                  <div className="mb-16">
                    <strong className="text-lg">{medicine.name} {medicine.dosage}</strong>
                    <p className="m-0 text-slate-600">Sig: {medicine.frequency} • {medicine.instructions}</p>
                    <p className="m-0 text-slate-600">Disp: {medicine.duration}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No medicines added yet.</p>
                )}
              </div>
              
              <div className="absolute bottom-24 right-24 text-right">
                <p className="italic mb-8">Dr. Christian Barnard</p>
                <div className="border-t border-dashed w-[150px] pt-4">Signature</div>
              </div>
           </div>
           
           <div className="flex gap-12 mt-16">
              <button className="btn btn-outline flex-1"><Printer size={18} className="mr-8"/> Print PDF</button>
              <button className="btn btn-outline flex-1"><Send size={18} className="mr-8"/> Send to Pharmacy</button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorPrescriptions;
