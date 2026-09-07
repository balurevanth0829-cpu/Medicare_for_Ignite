import React, { useState } from 'react';
import Modal from './Modal';
import { Download, Share2, Printer, Brain, FileText, UserRound, Clock } from 'lucide-react';
import './Shared.css';

const ReportPreview = ({ isOpen, onClose, record }) => {
  const [activeTab, setActiveTab] = useState('report');

  if (!record) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={record.title} maxWidth="900px">
      <div className="flex-between mb-16">
        <div>
          <span className="badge badge-primary mr-8">{record.type}</span>
          <span className="text-sm text-secondary">{record.hospital} • {record.date}</span>
        </div>
        <div className="flex gap-8">
          <button className="btn btn-outline btn-sm"><Download size={16} className="mr-8"/> Download</button>
          <button className="btn btn-outline btn-sm"><Share2 size={16} className="mr-8"/> Share</button>
          <button className="btn btn-outline btn-sm"><Printer size={16} className="mr-8"/> Print</button>
        </div>
      </div>

      <div className="tabs-container">
        <button className={`tab-btn ${activeTab === 'report' ? 'active' : ''}`} onClick={() => setActiveTab('report')}>
          <FileText size={16} className="mr-8"/> Report
        </button>
        <button className={`tab-btn ${activeTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveTab('ai')}>
          <Brain size={16} className="mr-8"/> AI Analysis
        </button>
        <button className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}>
          <UserRound size={16} className="mr-8"/> Doctor Notes
        </button>
        <button className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`} onClick={() => setActiveTab('timeline')}>
          <Clock size={16} className="mr-8"/> Timeline
        </button>
      </div>

      <div className="tab-content min-h-[300px]">
        {activeTab === 'report' && (
          <div className="pdf-preview flex-col gap-16">
            <FileText size={64} className="text-slate-300" />
            <h3>Preview Document: {record.title}.{record.fileType}</h3>
            <p>A high-quality rendering of the medical document would appear here.</p>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="glass-card bg-primary-50 border-primary">
            <h3 className="flex align-center gap-8 text-primary m-0 mb-16"><Brain/> AI Generated Summary</h3>
            <p className="line-height-lg">{record.aiSummary || "No AI analysis available for this document yet."}</p>
            <div className="mt-16 p-12 bg-white rounded border flex align-center gap-12">
               <span className="badge badge-success">High Confidence</span>
               <span className="text-sm text-secondary">Analyzed by MediCare v2.4</span>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="glass-card">
            <h3 className="m-0 mb-16">Doctor's Observation</h3>
            <p><strong>{record.doctor}:</strong> Patient is advised to monitor symptoms for the next two weeks. Report looks standard. Proceed with the prescribed medication.</p>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="report-timeline pl-12 border-l-2 border-primary ml-12">
            {(record.timeline || []).map((evt, idx) => (
              <div key={idx} className="report-timeline-item relative">
                <div className="absolute w-[12px] h-[12px] rounded-full bg-primary" style={{ left: '-19px', top: '4px' }}></div>
                <div>
                  <div className="font-bold">{evt}</div>
                  <div className="text-xs text-secondary">Logged systematically</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ReportPreview;
