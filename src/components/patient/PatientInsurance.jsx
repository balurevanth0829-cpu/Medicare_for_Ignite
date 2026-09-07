import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { ShieldCheck, Download, Activity, Edit3, Plus, FileText, Upload, Clock, CheckCircle2, AlertCircle, FilePlus } from 'lucide-react';

const PatientInsurance = () => {
  const { insurancePolicy, insuranceClaims, updateInsurancePolicy, addInsuranceClaim, uploadInsuranceDoc, showToast } = useMediLink();

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Edit Policy Form State
  const [policyForm, setPolicyForm] = useState({
    provider: insurancePolicy.provider,
    policyNumber: insurancePolicy.policyNumber,
    sumInsured: insurancePolicy.sumInsured,
    validTill: insurancePolicy.validTill,
    primaryHolder: insurancePolicy.primaryHolder
  });

  // Claim Form State
  const [claimForm, setClaimForm] = useState({
    hospital: 'Apollo Hospital',
    amount: '₹25,000',
    date: new Date().toISOString().split('T')[0],
    description: 'Emergency OPD & Diagnostic Workup'
  });

  // File Upload State
  const [selectedFile, setSelectedFile] = useState(null);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    updateInsurancePolicy(policyForm);
    setIsEditModalOpen(false);
  };

  const handleClaimSubmit = (e) => {
    e.preventDefault();
    if (!claimForm.amount || !claimForm.hospital) {
      showToast('Please fill in claim amount and hospital details.', 'warning');
      return;
    }
    addInsuranceClaim(claimForm);
    setIsClaimModalOpen(false);
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Please select a document file to upload.', 'warning');
      return;
    }
    uploadInsuranceDoc({ name: selectedFile.name, size: selectedFile.size });
    setSelectedFile(null);
    setIsUploadModalOpen(false);
  };

  const handleDownloadECard = () => {
    showToast(`Downloading digital E-Card for Policy #${insurancePolicy.policyNumber}...`, 'info');
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Health Insurance Vault</h2>
          <p className="text-sm text-secondary m-0">Cashless Pre-Authorization, Policy Coverage & Claims Tracking</p>
        </div>

        <div className="flex gap-12">
          <button className="btn btn-outline flex align-center gap-8" onClick={() => setIsEditModalOpen(true)}>
            <Edit3 size={16} /> Edit Policy Details
          </button>
          <button className="btn btn-primary flex align-center gap-8" onClick={() => setIsClaimModalOpen(true)}>
            <Plus size={16} /> Submit New Claim
          </button>
        </div>
      </div>

      <div className="grid-2 gap-24 mb-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Digital Insurance Card */}
        <div className="glass-card relative overflow-hidden flex-col justify-between" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: 'white', minHeight: '260px', padding: '24px' }}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full opacity-10" style={{ transform: 'translate(30%, -30%)' }}></div>
          
          <div className="flex-between relative z-10">
            <h3 className="m-0 text-white flex align-center gap-8 text-lg font-bold"><ShieldCheck className="text-emerald-400"/> {insurancePolicy.provider}</h3>
            <span className="badge bg-emerald-500 text-white border-0">{insurancePolicy.cashlessStatus}</span>
          </div>

          <div className="my-20 relative z-10">
            <p className="text-slate-400 text-xs m-0 mb-4 uppercase tracking-wider">Policy Number</p>
            <h2 className="m-0 font-mono tracking-widest text-2xl text-emerald-300">{insurancePolicy.policyNumber}</h2>
          </div>

          <div className="flex-between relative z-10 border-t border-slate-700 pt-16">
            <div>
              <p className="text-slate-400 text-xs m-0">Primary Insured</p>
              <h4 className="m-0 text-white">{insurancePolicy.primaryHolder}</h4>
            </div>
            <div>
              <p className="text-slate-400 text-xs m-0">Sum Insured</p>
              <h4 className="m-0 text-emerald-400">{insurancePolicy.sumInsured}</h4>
            </div>
            <div className="text-right">
              <p className="text-slate-400 text-xs m-0">Valid Thru</p>
              <h4 className="m-0 text-white">{insurancePolicy.validTill}</h4>
            </div>
          </div>
        </div>

        {/* Coverage Details */}
        <div className="glass-card flex-col justify-between">
          <h3 className="m-0 mb-16 font-bold text-base">Policy Coverage Summary</h3>
          <div className="flex-col gap-12 text-sm">
            <div className="flex-between p-8 border-b"><span>In-Patient Hospitalization & ICU</span> <ShieldCheck size={18} className="text-emerald-500"/></div>
            <div className="flex-between p-8 border-b"><span>Pre & Post Hospitalization (60 Days)</span> <ShieldCheck size={18} className="text-emerald-500"/></div>
            <div className="flex-between p-8 border-b"><span>Day Care Surgical Procedures</span> <ShieldCheck size={18} className="text-emerald-500"/></div>
            <div className="flex-between p-8 border-b"><span>Organ Donor Expenses</span> <ShieldCheck size={18} className="text-emerald-500"/></div>
            <div className="flex-between p-8"><span>Emergency Ambulance Cover</span> <span className="font-bold text-emerald-600">Up to ₹5,000/claim</span></div>
          </div>

          <div className="mt-16 pt-16 border-t flex gap-12">
            <button className="btn btn-outline flex-1 flex align-center justify-center gap-8 text-xs" onClick={handleDownloadECard}>
              <Download size={14} /> Download E-Card
            </button>
            <button className="btn btn-outline flex-1 flex align-center justify-center gap-8 text-xs" onClick={() => setIsUploadModalOpen(true)}>
              <Upload size={14} /> Upload Policy Doc
            </button>
          </div>
        </div>
      </div>

      {/* Insurance Claims & Vault Documents */}
      <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Active Claims */}
        <div className="glass-card">
          <div className="flex-between mb-16">
            <h3 className="m-0 font-bold text-base flex align-center gap-8"><Activity className="text-primary"/> Active Claims Tracking</h3>
            <button className="btn btn-sm btn-outline" onClick={() => setIsClaimModalOpen(true)}>+ File Claim</button>
          </div>

          <div className="flex-col gap-12" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {insuranceClaims.map(c => (
              <div key={c.id} className="p-16 border rounded-lg bg-slate-50 flex-between align-center" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div className="flex align-center gap-8 mb-4">
                    <h4 className="m-0 text-sm font-bold">{c.claimNo} ({c.hospital})</h4>
                    <span className={`badge ${c.status === 'Approved' ? 'badge-success' : c.status === 'Submitted' ? 'badge-primary' : 'badge-warning'}`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-secondary m-0 mb-4">{c.description}</p>
                  <span className="text-xs text-tertiary">Submitted Date: {c.date}</span>
                </div>
                <div className="text-right font-bold text-base text-slate-800">
                  {c.amount}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Uploaded Documents Vault */}
        <div className="glass-card">
          <div className="flex-between mb-16">
            <h3 className="m-0 font-bold text-base flex align-center gap-8"><FileText className="text-primary"/> Insurance Documents Vault</h3>
            <button className="btn btn-sm btn-outline" onClick={() => setIsUploadModalOpen(true)}>+ Upload Doc</button>
          </div>

          <div className="flex-col gap-12" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {insurancePolicy.documents.map((doc, i) => (
              <div key={i} className="p-16 border rounded-lg bg-slate-50 flex-between align-center" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div className="flex align-center gap-12">
                  <FileText size={20} className="text-primary" />
                  <div>
                    <h4 className="m-0 text-sm font-bold">{doc.name}</h4>
                    <span className="text-xs text-secondary">{doc.size} • Uploaded on {doc.date}</span>
                  </div>
                </div>
                <button className="btn-icon-small" title="Download Document" onClick={() => showToast(`Downloading ${doc.name}...`, 'info')}>
                  <Download size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* EDIT POLICY MODAL */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Update Insurance Policy Information">
        <form onSubmit={handleEditSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Insurance Provider Name</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={policyForm.provider} onChange={e => setPolicyForm({ ...policyForm, provider: e.target.value })} required />
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Policy Number</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={policyForm.policyNumber} onChange={e => setPolicyForm({ ...policyForm, policyNumber: e.target.value })} required />
            </div>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Sum Insured Coverage</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={policyForm.sumInsured} onChange={e => setPolicyForm({ ...policyForm, sumInsured: e.target.value })} required />
            </div>
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Validity Date / Expiry</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={policyForm.validTill} onChange={e => setPolicyForm({ ...policyForm, validTill: e.target.value })} required />
            </div>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Primary Holder Name</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={policyForm.primaryHolder} onChange={e => setPolicyForm({ ...policyForm, primaryHolder: e.target.value })} required />
            </div>
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsEditModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Policy Details</button>
          </div>
        </form>
      </Modal>

      {/* FILE CLAIM MODAL */}
      <Modal isOpen={isClaimModalOpen} onClose={() => setIsClaimModalOpen(false)} title="File New Cashless / Reimbursement Claim">
        <form onSubmit={handleClaimSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Hospital / Diagnostic Center</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={claimForm.hospital} onChange={e => setClaimForm({ ...claimForm, hospital: e.target.value })} required />
          </div>

          <div className="grid-2 gap-16" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Claim Amount (₹)</label>
              <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={claimForm.amount} onChange={e => setClaimForm({ ...claimForm, amount: e.target.value })} required />
            </div>
            <div>
              <label className="text-sm font-bold text-secondary mb-4 block">Date of Hospitalization / Service</label>
              <input type="date" className="w-full p-12 border rounded bg-slate-50 outline-none" value={claimForm.date} onChange={e => setClaimForm({ ...claimForm, date: e.target.value })} required />
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-4 block">Claim Reason & Description</label>
            <input type="text" className="w-full p-12 border rounded bg-slate-50 outline-none" value={claimForm.description} onChange={e => setClaimForm({ ...claimForm, description: e.target.value })} required />
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsClaimModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Submit Claim</button>
          </div>
        </form>
      </Modal>

      {/* UPLOAD DOCUMENT MODAL */}
      <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Upload Policy Document to Secure Vault">
        <form onSubmit={handleUploadSubmit} className="flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="border-2 border-dashed rounded-lg p-32 text-center bg-slate-50 cursor-pointer" style={{ border: '2px dashed #cbd5e1', background: '#f8fafc', padding: '32px', borderRadius: '12px' }}>
            <FilePlus size={40} className="text-primary mb-12 mx-auto" />
            <p className="text-sm font-bold text-slate-800 m-0 mb-4">Click to select insurance document (PDF/PNG)</p>
            <span className="text-xs text-secondary block mb-16">Supports Pre-Auth Forms, Policy Schedule, Bills</span>
            <input 
              type="file" 
              className="hidden" 
              id="policy-file-input"
              onChange={e => setSelectedFile(e.target.files[0])}
            />
            <label htmlFor="policy-file-input" className="btn btn-outline btn-sm cursor-pointer">
              Choose File
            </label>
            {selectedFile && (
              <p className="text-xs font-bold text-emerald-600 mt-12 m-0">Selected: {selectedFile.name}</p>
            )}
          </div>

          <div className="flex gap-12 mt-16 justify-end" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsUploadModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={!selectedFile}>Upload to Vault</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientInsurance;
