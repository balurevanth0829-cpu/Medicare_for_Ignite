import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { FileText, Eye, ShieldCheck, Search, Filter, CheckCircle2, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DoctorReports = () => {
  const { records, updateRecordStatus, showToast } = useMediLink();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [previewRecord, setPreviewRecord] = useState(null);

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.hospital.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filterStatus === 'verified') return r.status === 'Verified';
    if (filterStatus === 'pending') return r.status !== 'Verified';
    return true;
  });

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Patient Medical Reports Vault</h2>
          <p className="text-sm text-secondary m-0">Review diagnostic MRI scans, laboratory blood reports & AI summaries</p>
        </div>

        <div className="flex gap-8">
          <button className={`btn btn-sm ${filterStatus === 'all' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('all')}>All Reports</button>
          <button className={`btn btn-sm ${filterStatus === 'verified' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('verified')}>Verified</button>
          <button className={`btn btn-sm ${filterStatus === 'pending' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterStatus('pending')}>Pending Review</button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-card mb-24 p-16 flex align-center gap-12" style={{ background: '#ffffff' }}>
        <Search size={18} className="text-secondary" />
        <input 
          type="text" 
          className="w-full bg-transparent border-none outline-none text-sm"
          placeholder="Search report title, MRI, CBC, hospital name..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%' }}
        />
      </div>

      <div className="table-responsive glass-card p-0 overflow-hidden">
        <table className="medical-table w-full text-left" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <tr>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Document Title</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Patient</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Hospital / Source</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Date</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase">Verification Status</th>
              <th className="p-16 text-xs text-secondary font-bold uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.map(record => (
              <tr key={record.id} className="border-b" style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td className="p-16">
                  <div className="doc-name font-bold flex align-center gap-12 text-slate-800">
                    <FileText size={20} className="text-primary"/> 
                    {record.title}
                  </div>
                </td>
                <td className="p-16 text-sm">
                  <span className="font-bold block text-slate-900">Vinay Kumar</span>
                  <span className="text-xs text-secondary font-mono">ML-2026-7G5K9</span>
                </td>
                <td className="p-16 text-sm text-secondary">{record.hospital}</td>
                <td className="p-16 text-sm text-secondary">{record.date}</td>
                <td className="p-16">
                  <span className={`badge ${record.status === 'Verified' ? 'badge-success' : 'badge-warning'}`}>
                    {record.status === 'Verified' ? '✓ Verified by Doctor' : 'Pending Verification'}
                  </span>
                </td>
                <td className="p-16 text-right">
                  <div className="action-buttons flex gap-8 justify-end" style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setPreviewRecord(record)}>
                      <Eye size={14} className="mr-4 inline" /> Preview
                    </button>
                    {record.status !== 'Verified' ? (
                      <button className="btn btn-primary btn-sm" onClick={() => updateRecordStatus(record.id, 'Verified')}>
                        Verify
                      </button>
                    ) : (
                      <button className="btn btn-outline btn-sm" onClick={() => navigate('/dashboard/doctor/patient-profile/ML-2026-7G5K9')}>
                        Open Patient <ArrowRight size={12} className="inline ml-2" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PREVIEW RECORD MODAL */}
      <Modal isOpen={!!previewRecord} onClose={() => setPreviewRecord(null)} title={`Report Preview: ${previewRecord?.title}`}>
        <div>
          <div className="bg-slate-50 p-16 rounded border mb-16 text-sm" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <p className="m-0 mb-4"><strong>Document:</strong> {previewRecord?.title}</p>
            <p className="m-0 mb-4"><strong>Source:</strong> {previewRecord?.hospital}</p>
            <p className="m-0"><strong>Uploaded Date:</strong> {previewRecord?.date}</p>
          </div>

          <div className="mb-20">
            <h4 className="m-0 mb-8 text-sm font-bold">AI Clinical Brief</h4>
            <div className="bg-blue-50 p-12 rounded border border-blue-200 text-sm line-height-lg text-blue-900 m-0">
              {previewRecord?.aiSummary}
            </div>
          </div>

          <div className="flex gap-12 justify-end">
            {previewRecord?.status !== 'Verified' && (
              <button className="btn btn-primary" onClick={() => { updateRecordStatus(previewRecord.id, 'Verified'); setPreviewRecord(null); }}>
                Verify & Sign Off Report
              </button>
            )}
            <button className="btn btn-outline" onClick={() => setPreviewRecord(null)}>Close</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DoctorReports;
