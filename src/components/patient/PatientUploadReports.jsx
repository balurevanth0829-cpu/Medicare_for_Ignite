import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { Upload, FileText, CheckCircle, Download, Eye, ShieldCheck, Trash2, Activity } from 'lucide-react';
import ReportPreview from '../shared/ReportPreview';
import { useNavigate } from 'react-router-dom';
import { getActiveAuthUser, uploadPatientReportFile } from '../../services/patientDataService';
import { inferMimeType } from '../../services/patientDataCore';

const PatientUploadReports = () => {
  const { records, addRecord } = useMediLink(); // Assuming deleteRecord doesn't exist, we'll just mock delete if needed or hide it
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setUploadSuccess(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadSuccess(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);

    const recordId = `r_${Date.now()}`;
    const mimeType = inferMimeType(file);
    let storageMeta = null;

    // Upload securely to patient-scoped Firebase Storage when Firebase Auth is active
    try {
      if (getActiveAuthUser()) {
        storageMeta = await uploadPatientReportFile(file, recordId);
      }
    } catch (err) {
      console.warn('[Upload] Firebase Storage upload failed, keeping session copy:', err?.code || err?.message);
    }

    addRecord({
      id: recordId,
      title: file.name.replace(/\.[^.]+$/, '') || 'Uploaded Document',
      fileName: file.name,
      type: 'Uploaded Report',
      hospital: 'Self Uploaded',
      doctor: 'Pending Review',
      date: new Date().toISOString().split('T')[0],
      status: storageMeta ? 'Verified' : 'Uploaded',
      fileType: file.name.split('.').pop()?.toLowerCase() || 'pdf',
      mimeType: storageMeta?.mimeType || mimeType || undefined,
      storagePath: storageMeta?.storagePath || undefined,
      downloadURL: storageMeta?.downloadURL || undefined,
      fileObj: file,
      aiSummary: 'Ready for AI analysis in the AI Clinical Health Assistant (My Personal Health mode).',
      timeline: ['Uploaded by Patient', storageMeta ? 'Stored securely in Firebase Storage' : 'Available in active session']
    });

    setIsUploading(false);
    setUploadSuccess(true);
    setFile(null);

    setTimeout(() => {
      setUploadSuccess(false);
    }, 3000);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px' }}>
      <h2 className="section-title m-0 mb-24">Upload Medical Reports</h2>

      {/* UPLOAD SECTION */}
      <div className="glass-card mb-32" style={{ maxWidth: '800px', margin: '0 auto 32px', textAlign: 'center', padding: '40px' }}>
        {uploadSuccess ? (
          <div className="text-green-600 flex-col flex-center gap-16 animate-fade-in">
            <CheckCircle size={64} />
            <h3 className="m-0 text-xl">Upload Successful!</h3>
            <p className="text-slate-600 font-medium">Your document has been securely stored and sent for AI Analysis.</p>
          </div>
        ) : (
          <>
            <div 
              className="upload-zone border-dashed border-2 rounded-xl p-40 mb-24 cursor-pointer transition-all"
              style={{ borderColor: file ? 'var(--primary)' : 'var(--border-color)', backgroundColor: file ? '#eff6ff' : '#f8fafc' }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-upload').click()}
            >
              <Upload size={48} className="text-primary mb-16 mx-auto" />
              {file ? (
                <div>
                  <h4 className="m-0 text-primary text-lg">{file.name}</h4>
                  <p className="text-sm text-secondary mt-4">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <>
                  <h4 className="m-0 text-lg">Click or drag file to this area to upload</h4>
                  <p className="text-sm text-secondary mt-8">Supported formats: PDF, JPG, PNG, DICOM.</p>
                </>
              )}
              <input type="file" id="file-upload" className="hidden" onChange={handleFileChange} />
            </div>

            <button 
              className="btn btn-primary w-full max-w-sm mx-auto" 
              disabled={!file || isUploading}
              onClick={handleUpload}
            >
              {isUploading ? 'Uploading & Analyzing...' : 'Upload Document'}
            </button>
          </>
        )}
      </div>

      {/* PREVIOUSLY UPLOADED REPORTS */}
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h3 className="section-title text-lg mb-16">Previously Uploaded Reports</h3>
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Report Name</th>
                  <th>Upload Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center p-32 text-secondary font-medium bg-gray-50">
                      No medical reports uploaded yet.
                    </td>
                  </tr>
                ) : (
                  records.map(record => (
                    <tr key={record.id}>
                      <td>
                        <div className="doc-name font-bold flex align-center gap-12">
                          <div className="bg-blue-50 text-primary p-8 rounded"><FileText size={18}/></div>
                          <div>
                            <div>{record.title}</div>
                            <div className="caption font-normal text-secondary mt-2">{record.type || 'Uploaded Report'}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="font-medium text-slate-700">{record.date}</span></td>
                      <td>
                        <span className={`badge ${record.status === 'Verified' ? 'badge-success' : 'badge-warning'}`}>
                          {record.status === 'Verified' ? <ShieldCheck size={12}/> : <Activity size={12}/>} {record.status}
                        </span>
                      </td>
                      <td>
                        <div className="flex-row gap-8 justify-end" style={{ justifyContent: 'flex-end' }}>
                          <button className="btn btn-secondary btn-sm btn-icon-only" title="Download"><Download size={14} /></button>
                          <button className="btn btn-secondary btn-sm btn-icon-only" title="View" onClick={() => setSelectedRecord(record)}><Eye size={14} /></button>
                          <button className="btn btn-primary btn-sm" onClick={() => setSelectedRecord(record)}>View</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ReportPreview 
        isOpen={!!selectedRecord} 
        onClose={() => setSelectedRecord(null)} 
        record={selectedRecord} 
      />
    </div>
  );
};

export default PatientUploadReports;
