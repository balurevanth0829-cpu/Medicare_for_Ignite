import React, { useState, useEffect } from 'react';
import {
  Search, Users, Calendar, Activity, AlertTriangle, FileText,
  Download, Eye, Share2, Printer, Mic, QrCode, Bell,
  MessageSquare, Moon, Sun, ChevronRight, TrendingUp, TrendingDown,
  Clock, Bed, DollarSign, CheckCircle, Plus, FilePlus, ArrowRight,
  Pill, Brain, Stethoscope, Phone, Send, Paperclip
} from "lucide-react";
import '../DoctorDashboard.css';

const DoctorDashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('ML-2026-7G5K9');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`dashboard doctor-dashboard ${isDarkMode ? 'dark-theme' : ''} animate-fade-in`}>
      {/* HEADER */}
      <div className="dashboard-header flex-between sticky-header">
        <div>
          <h1 className="page-title m-0">Welcome, Dr. Christian Barnard 👋</h1>
          <p className="body-text m-0 mt-4 font-bold text-primary">Cardiologist • Apollo Hospital</p>
        </div>
        
        <div className="header-actions flex-row gap-16">
          <div className="glass-pill">
            <Clock size={16} /> {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          
          <button className="btn-icon-rounded relative">
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>
          <button className="btn-icon-rounded" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <div className="flex-row gap-12 ml-12">
            <img src="https://upload.wikimedia.org/wikipedia/en/thumb/3/30/Apollo_Hospitals_Logo.svg/1200px-Apollo_Hospitals_Logo.svg.png" alt="Hospital" className="header-hospital-logo" />
            <img src="/dr-barnard.png" alt="Dr. Christian Barnard" className="header-avatar" />
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        
        {/* ROW 1: Patient Lookup & Stats */}
        <div className="grid-2">
          <div className="section-wrapper">
            <h2 className="section-title">Patient Lookup</h2>
            <div className="search-wrapper">
              <Search className="search-icon" size={24} />
              <input 
                type="text" 
                placeholder="Enter Patient Health ID or Name..." 
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="search-actions">
                <button className="btn-icon"><Mic size={20} /></button>
                <button className="btn-icon"><QrCode size={20} /></button>
                <button className="btn btn-primary ml-8">Search</button>
              </div>
            </div>
          </div>
          
          <div className="section-wrapper">
            <h2 className="section-title">Today's Overview</h2>
            <div className="grid-3">
              <div className="premium-card" style={{ padding: '16px' }}>
                <div className="flex-between mb-8">
                  <span className="text-secondary font-bold">Patients</span>
                  <span className="trend positive"><TrendingUp size={12}/> +12%</span>
                </div>
                <div className="text-page-title font-bold text-gray-900 line-height-1">18<span className="text-body text-secondary">/22</span></div>
                <div className="stat-mini-graph"></div>
              </div>
              <div className="premium-card" style={{ padding: '16px' }}>
                <div className="flex-between mb-8">
                  <span className="text-secondary font-bold">Emergency</span>
                  <span className="trend negative"><TrendingDown size={12}/> -2%</span>
                </div>
                <div className="text-page-title font-bold text-gray-900 line-height-1">3</div>
                <div className="stat-mini-graph" style={{ '--primary': 'var(--danger)' }}></div>
              </div>
              <div className="premium-card" style={{ padding: '16px' }}>
                <div className="flex-between mb-8">
                  <span className="text-secondary font-bold">Beds Available</span>
                  <span className="trend positive"><TrendingUp size={12}/> +2</span>
                </div>
                <div className="text-page-title font-bold text-gray-900 line-height-1">24</div>
                <div className="stat-mini-graph" style={{ '--primary': 'var(--success)' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2: Active Patient Profile */}
        <div className="section-wrapper">
          <h2 className="section-title">Active Patient Profile</h2>
          <div className="premium-card">
            <div className="flex-between mb-24 pb-24 border-b" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <div className="flex-row gap-24">
                <img src="/patient-avatar.png" alt="Patient" className="patient-large-avatar" />
                <div>
                  <h3 className="page-title m-0 mb-4" style={{ fontSize: 24 }}>Vinay Kumar</h3>
                  <p className="body-text m-0 flex-row gap-8">
                    Health ID: <span className="font-mono bg-gray-100 px-8 py-4 rounded text-gray-900 font-bold">ML-2026-7G5K9</span>
                  </p>
                </div>
              </div>
              <div className="flex-row gap-8 flex-wrap justify-end">
                <span className="badge badge-danger"><AlertTriangle size={14}/> Penicillin Allergy</span>
                <span className="badge badge-success"><CheckCircle size={14}/> Insurance Verified</span>
                <span className="badge badge-primary"><Activity size={14}/> Organ Donor</span>
              </div>
            </div>

            <div className="grid-4 mb-24">
              <div className="info-box">
                <span className="label">Blood Group</span>
                <span className="value text-danger">O+</span>
              </div>
              <div className="info-box">
                <span className="label">Age / Gender</span>
                <span className="value">20 / Male</span>
              </div>
              <div className="info-box">
                <span className="label">Height / Weight</span>
                <span className="value">175cm / 70kg</span>
              </div>
              <div className="info-box">
                <span className="label">BMI</span>
                <span className="value text-success">22.3 (Normal)</span>
              </div>
            </div>
            
            <div className="grid-4">
              <div className="info-box" style={{ background: 'transparent' }}>
                <span className="label">Primary Doctor</span>
                <span className="value">Dr. Ramesh (Neurology)</span>
              </div>
              <div className="info-box" style={{ background: 'transparent' }}>
                <span className="label">Habits</span>
                <span className="value">Never Smokes / Occasional Alc.</span>
              </div>
              <div className="info-box" style={{ background: 'transparent' }}>
                <span className="label">Family History</span>
                <span className="value">Diabetes (Maternal)</span>
              </div>
              <div className="info-box" style={{ background: 'transparent' }}>
                <span className="label">Vaccination</span>
                <span className="value text-success">Fully Vaccinated</span>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 3: Patient Medical Records */}
        <div className="section-wrapper">
          <h2 className="section-title">Patient Medical Records</h2>
          <div className="premium-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-responsive">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Source</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div className="doc-name">
                        <div className="doc-icon"><Brain size={18}/></div>
                        <div>MRI Brain Scan</div>
                      </div>
                    </td>
                    <td>Apollo Hosp.</td>
                    <td>12 Jun 2026</td>
                    <td><span className="badge badge-success"><CheckCircle size={12}/> Verified</span></td>
                    <td>
                      <div className="flex-row gap-8 justify-end" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm btn-icon-only"><Eye size={14}/></button>
                        <button className="btn btn-secondary btn-sm btn-icon-only"><Download size={14}/></button>
                        <button className="btn btn-primary btn-sm"><Activity size={14}/> Analyze</button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="doc-name">
                        <div className="doc-icon" style={{ background: '#fef2f2', color: '#ef4444' }}><Activity size={18}/></div>
                        <div>CBC Blood Test</div>
                      </div>
                    </td>
                    <td>Yashoda Labs</td>
                    <td>10 Jun 2026</td>
                    <td><span className="badge badge-success"><CheckCircle size={12}/> Verified</span></td>
                    <td>
                      <div className="flex-row gap-8 justify-end" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm btn-icon-only"><Eye size={14}/></button>
                        <button className="btn btn-secondary btn-sm btn-icon-only"><Download size={14}/></button>
                        <button className="btn btn-primary btn-sm"><Activity size={14}/> Analyze</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ROW 4: Prescription Drafter */}
        <div className="section-wrapper">
          <h2 className="section-title">Prescription Drafter</h2>
          <div className="premium-card h-full flex-col">
            <div className="flex-row gap-12 mb-16">
              <div className="chat-input-box w-full" style={{ border: '1px solid var(--border-color)', borderRadius: 12, background: 'var(--white)' }}>
                <Search size={18} className="text-secondary ml-8" />
                <input type="text" placeholder="Search Medicine Database..." className="chat-input py-12" style={{ padding: '12px 0 12px 12px' }} />
                <button className="btn btn-secondary btn-sm mr-4">Add</button>
              </div>
            </div>

            <div className="flex-col gap-12 flex-1">
              <div className="medicine-card" style={{ padding: '12px 16px' }}>
                <div className="med-info-wrapper">
                  <div className="med-icon-box active"><Pill size={20} /></div>
                  <div>
                    <h3 className="card-title m-0 text-sm">Sumatriptan 50mg</h3>
                    <p className="caption m-0">1-0-0 • After Food • 5 Days</p>
                  </div>
                </div>
                <button className="btn btn-secondary btn-icon-only btn-sm text-danger"><Activity size={16}/></button>
              </div>
              
              <div className="medicine-card" style={{ padding: '12px 16px' }}>
                <div className="med-info-wrapper">
                  <div className="med-icon-box upcoming"><Pill size={20} /></div>
                  <div>
                    <h3 className="card-title m-0 text-sm">Vitamin D3 60k IU</h3>
                    <p className="caption m-0">0-0-1 • Night • 4 Weeks</p>
                  </div>
                </div>
                <button className="btn btn-secondary btn-icon-only btn-sm text-danger"><Activity size={16}/></button>
              </div>
            </div>

            <div className="mt-16 pt-16 border-t" style={{ borderTop: '1px solid var(--border-color)' }}>
              <div className="flex-row gap-8 align-center mb-16 text-warning">
                <AlertTriangle size={16}/>
                <span className="font-bold text-sm">Warning: Verify Penicillin allergy records before final sign-off.</span>
              </div>
              <div className="flex-row gap-12">
                <button className="btn btn-secondary flex-1">Save Draft</button>
                <button className="btn btn-primary flex-1"><Printer size={18}/> Sign & Generate PDF</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
