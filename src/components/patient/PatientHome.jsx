import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, Pill, AlertTriangle, Stethoscope, 
  Download, Eye, Activity, Send, Mic, Paperclip, 
  Share2, Phone, Navigation, Upload, MapPin, 
  MessageSquare, Moon, Sun, Heart, Syringe,
  ShieldCheck, Watch, Plus, ArrowRight, Zap, QrCode, Calendar,
  Clock, CheckCircle, XCircle, ChevronRight, BarChart2, Star, Printer, Brain,
  Trash2, Loader2, Edit3, AlertCircle
} from 'lucide-react';
import {
  getCurrentCoordinates,
  fetchNearbyHospitals,
  getCachedNearbyHospitals,
} from '../../services/hospitalService';
import { useMediLink } from '../../context/MediLinkContext';
import { calculateAgeFromDob } from '../../services/patientDataCore';
import {
  formatHealthDetailsDate,
  hasSavedHealthDetails,
  validateHealthDetails,
} from '../../services/healthDetailsHelpers';
import Modal from '../shared/Modal';
import '../PatientDashboard.css';

const PatientDashboard = () => {
  const {
    patientProfile,
    authUser,
    healthDetails,
    healthDetailsLoading,
    healthDetailsError,
    refreshHealthDetails,
    savePatientHealthDetails,
  } = useMediLink();
  const displayName = patientProfile?.name || authUser?.displayName || 'Patient';
  const firstName = displayName.split(' ')[0] || 'Patient';
  const displayHealthId = patientProfile?.healthId || 'Health ID';
  const computedAge = calculateAgeFromDob(patientProfile?.dob);
  const hasDetails = hasSavedHealthDetails(healthDetails);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [nearestHospital, setNearestHospital] = useState(null);
  const [hospitalArea, setHospitalArea] = useState('');
  const [hospitalLoading, setHospitalLoading] = useState(true);
  const [hospitalError, setHospitalError] = useState('');

  // Patient Health Details Modal & Form State
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [healthForm, setHealthForm] = useState({
    weight: '',
    height: '',
    systolicBP: '',
    diastolicBP: '',
  });
  const [badInputs, setBadInputs] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSavingHealth, setIsSavingHealth] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (authUser?.uid) {
      refreshHealthDetails();
    }
  }, [authUser?.uid, refreshHealthDetails]);

  const openHealthDetailsModal = () => {
    if (hasDetails) {
      setHealthForm({
        weight: String(healthDetails.weight),
        height: String(healthDetails.height),
        systolicBP: String(healthDetails.systolicBP),
        diastolicBP: String(healthDetails.diastolicBP),
      });
    } else {
      setHealthForm({
        weight: '',
        height: '',
        systolicBP: '',
        diastolicBP: '',
      });
    }
    setBadInputs({});
    setFieldErrors({});
    setSubmitError('');
    setIsHealthModalOpen(true);
  };

  const closeHealthDetailsModal = () => {
    if (isSavingHealth) return;
    setIsHealthModalOpen(false);
    setBadInputs({});
    setFieldErrors({});
    setSubmitError('');
  };

  const handleHealthInputChange = (field) => (e) => {
    const { value, validity } = e.target;
    setHealthForm((prev) => ({ ...prev, [field]: value }));
    setBadInputs((prev) => ({ ...prev, [field]: Boolean(validity?.badInput) }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (submitError) setSubmitError('');
  };

  const handleSaveHealthDetails = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateHealthDetails(healthForm, badInputs);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSavingHealth(true);
    try {
      await savePatientHealthDetails(healthForm, badInputs);
      setIsHealthModalOpen(false);
      setBadInputs({});
    } catch (err) {
      if (err?.validationErrors) {
        setFieldErrors(err.validationErrors);
      } else if (err?.code === 'permission-denied') {
        setSubmitError('You do not have permission to update this record. Please sign in again.');
      } else {
        setSubmitError(err?.message || 'Failed to save health details. Please try again.');
      }
    } finally {
      setIsSavingHealth(false);
    }
  };

  const displayWeightKg = hasDetails ? `${healthDetails.weight} kg` : '—';
  const displayHeightCm = hasDetails ? `${healthDetails.height} cm` : '—';
  const displaySystolic = hasDetails ? `${healthDetails.systolicBP} mmHg` : '—';
  const displayDiastolic = hasDetails ? `${healthDetails.diastolicBP} mmHg` : '—';
  const lastUpdatedText = hasDetails ? formatHealthDetailsDate(healthDetails.updatedAt) : '';

  const computedBmiText = (() => {
    let hCm = hasDetails ? healthDetails.height : null;
    let wKg = hasDetails ? healthDetails.weight : null;
    if (!hCm || !wKg) {
      const hMatch = String(patientProfile?.height || '').match(/(\d+(?:\.\d+)?)\s*cm/i);
      const wMatch = String(patientProfile?.weight || '').match(/(\d+(?:\.\d+)?)\s*kg/i);
      if (hMatch && wMatch) {
        hCm = Number(hMatch[1]);
        wKg = Number(wMatch[1]);
      }
    }
    if (hCm && wKg) {
      const hM = hCm / 100;
      if (hM > 0.5 && wKg > 1) {
        const bmi = wKg / (hM * hM);
        const label = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
        return `${bmi.toFixed(1)} (${label})`;
      }
    }
    return '—';
  })();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const cached = getCachedNearbyHospitals();
    if (cached && cached.hospitals?.length > 0) {
      setNearestHospital(cached.hospitals[0]);
      setHospitalArea(cached.area || '');
      setHospitalLoading(false);
      return undefined;
    }

    (async () => {
      try {
        const coords = await getCurrentCoordinates();
        let data = await fetchNearbyHospitals(coords.lat, coords.lng, 5000);
        if (data.hospitals.length === 0) {
          data = await fetchNearbyHospitals(coords.lat, coords.lng, 10000);
        }
        if (!active) return;
        setNearestHospital(data.hospitals[0] || null);
        setHospitalArea(data.area || '');
      } catch (err) {
        if (!active) return;
        setHospitalError(err?.message || 'Allow location access to view nearby hospitals.');
      } finally {
        if (active) setHospitalLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={`dashboard patient-dashboard ${isDarkMode ? 'dark-theme' : ''} animate-fade-in`} style={{ position: 'relative' }}>
      
      {/* HEADER */}
      <div className="dashboard-header flex-between sticky-header">
        <div>
          <h1 className="page-title m-0">Welcome, {firstName} 👋</h1>
          <p className="body-text m-0 mt-4 font-bold text-primary">Your Health. Anywhere. Anytime.</p>
        </div>

        <div className="header-actions flex-row gap-16">
          <div className="glass-pill">
            <Clock size={16} /> {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          
          <button className="btn-icon-rounded" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <div className="cursor-pointer flex items-center gap-12 ml-12" onClick={() => navigate('/dashboard/patient/profile')}>
            <img src={patientProfile?.photo || '/patient-avatar.png'} alt="Avatar" className="header-avatar" />
            <div className="hidden md-block">
              <span className="font-bold text-sm block leading-none mb-4">{firstName}</span>
              <span className="caption block leading-none">{displayHealthId}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">

        {/* TOP: EMERGENCY BUTTON */}
        <div className="section-wrapper mb-24" style={{ gridColumn: '1 / -1' }}>
          <button 
            className="w-full btn bg-red-600 hover-bg-red-700 text-white flex-between p-24 rounded-xl shadow-lg border-none cursor-pointer transition-all hover-scale"
            onClick={() => navigate('/dashboard/patient/emergency-nav')}
            style={{ animation: 'pulse-border 2s infinite' }}
          >
            <div className="flex items-center gap-16">
              <div className="bg-white text-red-600 p-12 rounded-full">
                <AlertTriangle size={32} />
              </div>
              <div className="text-left">
                <h2 className="m-0 text-2xl font-bold">EMERGENCY ASSISTANCE</h2>
                <p className="m-0 opacity-90 mt-4 text-sm font-medium">Click here for immediate SOS and ambulance navigation.</p>
              </div>
            </div>
            <ArrowRight size={32} className="opacity-70" />
          </button>
        </div>
        
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes pulse-border {
            0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); }
            70% { box-shadow: 0 0 0 15px rgba(220, 38, 38, 0); }
            100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
          }
          .hover-scale:hover { transform: translateY(-2px); }
          .clickable-card { cursor: pointer; transition: all 0.2s ease; }
          .clickable-card:hover { transform: translateY(-4px); box-shadow: 0 10px 25px rgba(0,0,0,0.1); border-color: var(--primary); }
        `}} />

        {/* MAIN: Health Summary + Health Score */}
        <div className="grid-4">
          <div className="section-wrapper health-summary-span">
            <div className="health-summary-header">
              <h2 className="section-title m-0">Health Summary</h2>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={openHealthDetailsModal}
              >
                {hasDetails ? <Edit3 size={16} /> : <Plus size={16} />}
                <span>{hasDetails ? 'Edit Your Details' : 'Add Your Details'}</span>
              </button>
            </div>

            <div className="premium-card">
              {healthDetailsLoading ? (
                <div className="health-details-loading">
                  <Loader2 size={18} color="var(--primary)" className="auth-spin" />
                  <span>Loading your health details...</span>
                </div>
              ) : healthDetailsError ? (
                <div className="health-details-alert mb-16" role="alert">
                  <AlertCircle size={18} />
                  <span>{healthDetailsError}</span>
                </div>
              ) : !hasDetails ? (
                <div className="health-details-empty mb-16">
                  <Heart size={20} color="var(--primary)" />
                  <div>
                    <p className="m-0 font-bold text-sm health-details-empty-title">
                      No health details added yet
                    </p>
                    <p className="caption m-0">
                      Click &ldquo;Add Your Details&rdquo; to record your weight, height, and blood pressure.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="summary-grid">
                <div className="summary-mini-card">
                  <span className="summary-label">Weight (kg)</span>
                  <span className="summary-value">{displayWeightKg}</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Height (cm)</span>
                  <span className="summary-value">{displayHeightCm}</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Systolic BP (mmHg)</span>
                  <span className="summary-value">{displaySystolic}</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Diastolic BP (mmHg)</span>
                  <span className="summary-value">{displayDiastolic}</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Blood Group</span>
                  <span className="summary-value text-danger">{patientProfile?.bloodGroup || '—'}</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Age</span>
                  <span className="summary-value">{computedAge !== null ? `${computedAge} yrs` : '—'}</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">BMI</span>
                  <span className="summary-value">{computedBmiText}</span>
                </div>
                <div className="summary-mini-card">
                  <span className="summary-label">Insurance</span>
                  <span className="summary-value text-success">Active</span>
                </div>
              </div>

              <div className="health-details-footer">
                <span className="caption health-details-updated">
                  <Clock size={14} />
                  {hasDetails && lastUpdatedText
                    ? `Last updated: ${lastUpdatedText}`
                    : hasDetails
                    ? 'Last updated: Recently saved'
                    : 'Not updated yet'}
                </span>
                <button
                  type="button"
                  className="health-profile-link"
                  onClick={() => navigate('/dashboard/patient/profile')}
                >
                  View Full Profile <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="section-wrapper">
            <h2 className="section-title">Health Score</h2>
            <div className="premium-card flex-center flex-col h-full clickable-card" style={{ padding: '32px 20px' }} onClick={() => navigate('/dashboard/patient/profile')}>
              <div className="flex-center mb-16 relative" style={{ width: 120, height: 120 }}>
                <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#22C55E" strokeWidth="3" strokeDasharray="88, 100" />
                </svg>
                <div style={{ position: 'absolute', textAlign: 'center' }}>
                  <span style={{ fontSize: 32, fontWeight: 700, color: 'var(--gray-900)', display: 'block', lineHeight: 1 }}>88</span>
                  <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>/100</span>
                </div>
              </div>
              <p className="font-bold text-success m-0">Excellent</p>
              <p className="caption text-center mt-8">Your vitals are in optimal range.</p>
            </div>
          </div>
        </div>

        {/* MAIN: Today's Medicines + Upcoming Appointment */}
        <div className="grid-2">
          <div className="section-wrapper">
            <h2 className="section-title">Today's Medicines</h2>
            <div className="premium-card clickable-card h-full" onClick={() => navigate('/dashboard/patient/prescriptions')} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="medicine-card">
                <div className="med-info-wrapper">
                  <div className="med-icon-box active"><Pill size={24} /></div>
                  <div>
                    <h3 className="card-title m-0 mb-4">Sumatriptan</h3>
                    <p className="caption m-0">50mg • After Food • 1 Pill</p>
                  </div>
                </div>
                <div className="flex-row gap-8">
                  <span className="badge badge-success"><CheckCircle size={14}/> Taken</span>
                </div>
              </div>

              <div className="medicine-card">
                <div className="med-info-wrapper">
                  <div className="med-icon-box upcoming"><Pill size={24} /></div>
                  <div>
                    <h3 className="card-title m-0 mb-4">Vitamin D3</h3>
                    <p className="caption m-0">60k IU • Night • 1 Pill</p>
                  </div>
                </div>
                <div className="flex-row gap-8">
                  <span className="badge badge-warning">Upcoming</span>
                </div>
              </div>
            </div>
          </div>

          <div className="section-wrapper">
            <h2 className="section-title">Upcoming Appointment</h2>
            <div className="premium-card clickable-card h-full" onClick={() => navigate('/dashboard/patient/appointments')}>
              <div className="appointment-card" style={{ background: 'transparent', padding: 0, border: 'none' }}>
                <div className="doctor-profile-row mb-16">
                  <img src="/dr-barnard.png" alt="Dr. Christiaan Barnard" className="doctor-avatar-lg" />
                  <div>
                    <h3 className="card-title m-0 mb-4">Dr. Christiaan Barnard</h3>
                    <p className="body-text m-0 text-primary font-bold">Neurologist</p>
                  </div>
                </div>
                
                <div className="appt-details-grid bg-gray-50 p-16 rounded-lg mb-16">
                  <div className="flex-row gap-8">
                    <Calendar size={16} className="text-secondary" />
                    <span className="font-bold text-sm">Tomorrow, 10:30 AM</span>
                  </div>
                  <div className="flex-row gap-8">
                    <MapPin size={16} className="text-secondary" />
                    <span className="font-bold text-sm">Apollo Hospital</span>
                  </div>
                </div>

                <div className="flex-row gap-12 mt-auto">
                  <span className="text-primary font-bold text-sm flex items-center gap-4"><Activity size={16}/> View Details <ChevronRight size={16}/></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LARGE: AI Health Assistant */}
        <div className="section-wrapper">
          <h2 className="section-title">AI Health Assistant</h2>
          <div className="premium-card clickable-card flex flex-col items-center justify-center text-center py-40" onClick={() => navigate('/dashboard/patient/ai-prediction')} style={{ minHeight: '300px' }}>
            <div className="bg-blue-50 p-24 rounded-full text-primary mb-24">
              <Brain size={48} />
            </div>
            <h3 className="text-2xl font-bold m-0 mb-12">How can I help with your health today?</h3>
            <p className="text-secondary text-lg m-0 mb-32 max-w-lg">
              Chat with MediCare AI to understand your reports, or use our advanced Disease Prediction to analyze your symptoms.
            </p>
            <div className="flex gap-16">
              <button className="btn btn-primary btn-lg shadow-md hover-scale flex items-center gap-8">
                <MessageSquare size={20} /> Open AI Chatbot
              </button>
              <button className="btn btn-outline btn-lg shadow-sm hover-scale flex items-center gap-8">
                <Brain size={20} /> Disease Prediction
              </button>
            </div>
          </div>
        </div>

        {/* OTHER: Upload Reports & Nearby Hospitals */}
        <div className="grid-2">
          <div className="section-wrapper">
            <h2 className="section-title">Upload Reports</h2>
            <div className="premium-card clickable-card h-full flex-center flex-col text-center" style={{ padding: '40px 20px' }} onClick={() => navigate('/dashboard/patient/upload')}>
              <div className="bg-blue-50 p-20 rounded-full text-primary mb-16">
                <Upload size={32} />
              </div>
              <h3 className="text-lg font-bold m-0 mb-8">Manage Medical Reports</h3>
              <p className="text-secondary text-sm m-0 mb-24">Upload new reports or view your previously uploaded medical history safely.</p>
              <span className="text-primary font-bold text-sm flex items-center gap-4">Open Reports <ChevronRight size={16}/></span>
            </div>
          </div>

          <div className="section-wrapper">
            <h2 className="section-title">Nearby Hospitals</h2>
            <div className="premium-card clickable-card h-full" onClick={() => navigate('/dashboard/patient/hospitals')}>
              <div className="hospital-card" style={{ border: 'none', padding: 0, boxShadow: 'none', flex: 1 }}>
                {hospitalLoading ? (
                  <div style={{ padding: '32px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' }}>
                    <Loader2 size={28} color="var(--primary)" className="auth-spin" />
                    <p className="caption m-0">Detecting your location and loading nearby hospitals...</p>
                  </div>
                ) : nearestHospital ? (
                  <div className="hospital-info" style={{ padding: '8px 0', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      <div className="flex-between" style={{ gap: '8px', alignItems: 'flex-start' }}>
                        <h3 className="card-title m-0">{nearestHospital.name}</h3>
                        {nearestHospital.is24x7 ? (
                          <span className="badge badge-success">24/7 Open</span>
                        ) : nearestHospital.emergency ? (
                          <span className="badge badge-danger">Emergency</span>
                        ) : (
                          <span className="badge badge-primary">{nearestHospital.facilityType}</span>
                        )}
                      </div>
                      <div className="flex-row gap-16 caption mt-8 mb-8" style={{ flexWrap: 'wrap' }}>
                        <span className="flex-row gap-4"><MapPin size={14} color="var(--primary)" /> {nearestHospital.distance} away</span>
                        {nearestHospital.phone && (
                          <span className="flex-row gap-4"><Phone size={14} color="var(--success)" /> {nearestHospital.phone}</span>
                        )}
                      </div>
                      <p className="caption m-0 mb-16">
                        {nearestHospital.address || hospitalArea || `Lat ${nearestHospital.lat.toFixed(4)}, Lng ${nearestHospital.lng.toFixed(4)}`}
                      </p>
                    </div>
                    <span className="text-primary font-bold text-sm flex items-center gap-4">
                      <Navigation size={16} /> View All Nearby Hospitals <ChevronRight size={16} />
                    </span>
                  </div>
                ) : (
                  <div style={{ padding: '24px 8px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '10px', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <MapPin size={20} color="var(--primary)" />
                        <h3 className="card-title m-0">Find Hospitals Near You</h3>
                      </div>
                      <p className="caption m-0">
                        {hospitalError || 'Open Nearby Hospitals and allow location access to view real hospitals around you.'}
                      </p>
                    </div>
                    <span className="text-primary font-bold text-sm flex items-center gap-4">
                      <Navigation size={16} /> Open Nearby Hospitals <ChevronRight size={16} />
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* PATIENT HEALTH DETAILS MODAL */}
      <Modal
        isOpen={isHealthModalOpen}
        onClose={closeHealthDetailsModal}
        title={hasDetails ? 'Edit Your Details' : 'Add Your Details'}
        maxWidth="600px"
      >
        <p className="caption m-0 mb-16">
          Enter your latest body measurements and blood pressure readings. These are securely saved to your personal account.
        </p>

        {submitError && (
          <div className="health-details-alert mb-16" role="alert">
            <AlertCircle size={18} />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSaveHealthDetails} noValidate className="health-details-form">
          <div className="health-details-form-grid">
            <div className="health-detail-field">
              <label htmlFor="health-weight" className="health-detail-label">
                Weight (kg) <span className="text-danger">*</span>
              </label>
              <input
                id="health-weight"
                name="weight"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                placeholder="e.g., 68.5"
                value={healthForm.weight}
                onChange={handleHealthInputChange('weight')}
                disabled={isSavingHealth}
                aria-invalid={Boolean(fieldErrors.weight)}
                aria-describedby={fieldErrors.weight ? 'health-weight-error' : undefined}
                className={`health-detail-input ${fieldErrors.weight ? 'input-error' : ''}`}
              />
              {fieldErrors.weight && (
                <span id="health-weight-error" className="health-detail-error" role="alert">
                  {fieldErrors.weight}
                </span>
              )}
            </div>

            <div className="health-detail-field">
              <label htmlFor="health-height" className="health-detail-label">
                Height (cm) <span className="text-danger">*</span>
              </label>
              <input
                id="health-height"
                name="height"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                placeholder="e.g., 172.5"
                value={healthForm.height}
                onChange={handleHealthInputChange('height')}
                disabled={isSavingHealth}
                aria-invalid={Boolean(fieldErrors.height)}
                aria-describedby={fieldErrors.height ? 'health-height-error' : undefined}
                className={`health-detail-input ${fieldErrors.height ? 'input-error' : ''}`}
              />
              {fieldErrors.height && (
                <span id="health-height-error" className="health-detail-error" role="alert">
                  {fieldErrors.height}
                </span>
              )}
            </div>

            <div className="health-detail-field">
              <label htmlFor="health-systolic" className="health-detail-label">
                Systolic Blood Pressure (mmHg) <span className="text-danger">*</span>
              </label>
              <input
                id="health-systolic"
                name="systolicBP"
                type="number"
                inputMode="numeric"
                step="1"
                min="1"
                placeholder="e.g., 120"
                value={healthForm.systolicBP}
                onChange={handleHealthInputChange('systolicBP')}
                disabled={isSavingHealth}
                aria-invalid={Boolean(fieldErrors.systolicBP)}
                aria-describedby={fieldErrors.systolicBP ? 'health-systolic-error' : undefined}
                className={`health-detail-input ${fieldErrors.systolicBP ? 'input-error' : ''}`}
              />
              {fieldErrors.systolicBP && (
                <span id="health-systolic-error" className="health-detail-error" role="alert">
                  {fieldErrors.systolicBP}
                </span>
              )}
            </div>

            <div className="health-detail-field">
              <label htmlFor="health-diastolic" className="health-detail-label">
                Diastolic Blood Pressure (mmHg) <span className="text-danger">*</span>
              </label>
              <input
                id="health-diastolic"
                name="diastolicBP"
                type="number"
                inputMode="numeric"
                step="1"
                min="1"
                placeholder="e.g., 80"
                value={healthForm.diastolicBP}
                onChange={handleHealthInputChange('diastolicBP')}
                disabled={isSavingHealth}
                aria-invalid={Boolean(fieldErrors.diastolicBP)}
                aria-describedby={fieldErrors.diastolicBP ? 'health-diastolic-error' : undefined}
                className={`health-detail-input ${fieldErrors.diastolicBP ? 'input-error' : ''}`}
              />
              {fieldErrors.diastolicBP && (
                <span id="health-diastolic-error" className="health-detail-error" role="alert">
                  {fieldErrors.diastolicBP}
                </span>
              )}
            </div>
          </div>

          <div className="health-details-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeHealthDetailsModal}
              disabled={isSavingHealth}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSavingHealth}
            >
              {isSavingHealth ? (
                <>
                  <Loader2 size={16} className="auth-spin" /> Saving...
                </>
              ) : (
                'Save Details'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientDashboard;
