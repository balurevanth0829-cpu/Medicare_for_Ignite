import React, { useState } from 'react';
import { 
  MapPin, Navigation, Phone, Search, AlertTriangle, 
  Activity, Clock, Star, Zap, ShieldCheck, HeartPulse,
  Crosshair, Plus, Minus, ArrowLeft, MoreVertical, 
  PhoneCall, MessageSquare, QrCode, Share2, FileText, CheckCircle,
  Layers, Filter
} from 'lucide-react';
import './PatientEmergencyNav.css';

const PatientEmergencyNav = () => {
  const [activeView, setActiveView] = useState('hospitals'); // hospitals, navigating, ambulance, smart_panel
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [mapType, setMapType] = useState('map'); // map, satellite

  const filters = ['All', '🚨 Emergencies', '🏥 Hospitals', '🚑 Ambulances'];

  const hospitals = [
    { id: 1, name: 'Apollo Hospital', distance: '3.2 km', time: '12 mins', beds: 12, icu: 3, rating: 4.8, is24x7: true, phone: '+91 9876543210', top: '30%', left: '70%' },
    { id: 2, name: 'City Care Hospital', distance: '5.5 km', time: '18 mins', beds: 24, icu: 0, rating: 4.5, is24x7: true, phone: '+91 9876543211', top: '70%', left: '40%' },
    { id: 3, name: 'MediCare Center', distance: '8.1 km', time: '25 mins', beds: 5, icu: 1, rating: 4.2, is24x7: false, phone: '+91 9876543212', top: '80%', left: '80%' },
  ];

  const ambulances = [
    { id: 'AMB-01', status: 'Available', distance: '1.2 km', eta: '4 min', top: '60%', left: '20%' },
    { id: 'AMB-02', status: 'Responding', distance: '2.4 km', eta: '6 min', top: '40%', left: '80%' }
  ];

  const emergencies = [
    { id: 'EMG-01', type: 'Cardiac Arrest', distance: '2.1 km', status: 'Ambulance Assigned', time: '2 mins ago', top: '20%', left: '40%' }
  ];

  const handleNavigate = (hospital) => {
    setSelectedHospital(hospital);
    setActiveView('navigating');
  };

  const handleCallAmbulance = (hospital) => {
    setSelectedHospital(hospital);
    setActiveView('ambulance');
  };

  const renderMapOverlay = () => {
    return (
      <>
        {/* Search Bar */}
        <div className="map-search-bar">
          <Search size={18} className="text-secondary" />
          <input type="text" placeholder="Search hospitals, locations or emergencies..." />
        </div>

        {/* Filters */}
        <div className="map-filters">
          {filters.map(f => (
            <button 
              key={f} 
              className={`map-filter-btn ${activeFilter === f ? 'active' : ''}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Live Status Panel */}
        <div className="live-status-panel">
          <div className="live-status-title">
            <div className="live-status-dot"></div> LIVE EMERGENCY STATUS
          </div>
          <div className="status-row">
            <span>Active Emergencies</span>
            <span className="val text-danger">2</span>
          </div>
          <div className="status-row">
            <span>Ambulances Nearby</span>
            <span className="val text-warning">3</span>
          </div>
          <div className="status-row">
            <span>Hospitals Available</span>
            <span className="val text-success">4</span>
          </div>
          <div className="status-row">
            <span>Avg Response Time</span>
            <span className="val">7 min</span>
          </div>
        </div>

        {/* Map Legend */}
        <div className="map-legend">
          <div className="legend-item"><div className="legend-dot bg-blue-500"></div> Your Location</div>
          <div className="legend-item"><div className="legend-dot bg-red-500"></div> Emergency</div>
          <div className="legend-item"><div className="legend-dot bg-green-500"></div> Hospital</div>
          <div className="legend-item"><div className="legend-dot bg-yellow-500"></div> Ambulance</div>
        </div>

        {/* Controls */}
        <div className="map-controls">
          <button className="map-btn" title="Toggle Map Style" onClick={() => setMapType(mapType === 'map' ? 'satellite' : 'map')}><Layers size={20}/></button>
          <button className="map-btn" title="Locate Me"><Crosshair size={20}/></button>
          <button className="map-btn"><Plus size={20}/></button>
          <button className="map-btn"><Minus size={20}/></button>
        </div>

        {/* Markers & Routes based on Active View */}
        
        {/* Route for Navigation */}
        {activeView === 'navigating' && selectedHospital && (
          <div className="map-route-line route-patient" style={{ top: '50%', left: '50%', width: '20%', height: '20%' }}></div>
        )}

        {/* Route for Ambulance */}
        {activeView === 'ambulance' && (
          <div className="map-route-line route-ambulance" style={{ top: '50%', left: '35%', width: '15%', height: '10%' }}></div>
        )}

        {/* Patient Location (Always Visible) */}
        <div className="map-marker" style={{ top: '50%', left: '50%' }}>
          <div className="pulse-ring"></div>
          <div className="marker-label">YOU<div className="marker-subtext">Your Location</div></div>
          <div className="marker-icon marker-patient"><MapPin size={20}/></div>
        </div>

        {/* Emergency Markers */}
        {(activeFilter === 'All' || activeFilter === '🚨 Emergencies') && activeView !== 'navigating' && emergencies.map(em => (
          <div key={em.id} className="map-marker" style={{ top: em.top, left: em.left }}>
            <div className="pulse-ring"></div>
            <div className="marker-label">🚨 Emergency</div>
            <div className="marker-icon marker-emergency"><HeartPulse size={20}/></div>
            
            {/* Popup */}
            <div className="marker-popup">
              <div className="popup-header">
                <div className="marker-icon marker-emergency" style={{width: 32, height: 32}}><HeartPulse size={16}/></div>
                <div>
                  <h4 className="popup-title">MEDICAL EMERGENCY</h4>
                  <p className="popup-subtitle">{em.type}</p>
                </div>
              </div>
              <div className="popup-row"><span className="popup-label">Location:</span> <span className="popup-value">{em.distance} from you</span></div>
              <div className="popup-row"><span className="popup-label">Status:</span> <span className="popup-value text-warning">● {em.status}</span></div>
              <div className="popup-row"><span className="popup-label">Time Reported:</span> <span className="popup-value">{em.time}</span></div>
              <button className="btn btn-danger btn-sm w-full mt-12">View Details</button>
            </div>
          </div>
        ))}

        {/* Hospital Markers */}
        {(activeFilter === 'All' || activeFilter === '🏥 Hospitals') && hospitals.map(h => (
          <div key={h.id} className="map-marker" style={{ top: h.top, left: h.left }}>
            <div className="marker-label">{h.name}</div>
            <div className="marker-icon marker-hospital"><Activity size={20}/></div>
            
            <div className="marker-popup">
              <div className="popup-header">
                <div className="marker-icon marker-hospital" style={{width: 32, height: 32}}><Activity size={16}/></div>
                <div>
                  <h4 className="popup-title">{h.name}</h4>
                  <p className="popup-subtitle">Emergency Center</p>
                </div>
              </div>
              <div className="popup-row"><span className="popup-label">Beds Available:</span> <span className="popup-value text-success">{h.beds}</span></div>
              <div className="popup-row"><span className="popup-label">Distance:</span> <span className="popup-value">{h.distance}</span></div>
              <div className="popup-row"><span className="popup-label">ETA:</span> <span className="popup-value text-warning">{h.time}</span></div>
              <button className="btn btn-primary btn-sm w-full mt-12" onClick={(e) => { e.stopPropagation(); handleNavigate(h); }}>View Hospital</button>
            </div>
          </div>
        ))}

        {/* Ambulance Markers */}
        {(activeFilter === 'All' || activeFilter === '🚑 Ambulances') && ambulances.map(amb => (
          <div key={amb.id} className="map-marker" style={{ top: amb.top, left: amb.left }}>
            <div className="marker-label">🚑 {amb.id}</div>
            <div className="marker-icon marker-ambulance"><Plus size={20}/></div>
            
            <div className="marker-popup">
              <div className="popup-header">
                <div className="marker-icon marker-ambulance" style={{width: 32, height: 32}}><Plus size={16}/></div>
                <div>
                  <h4 className="popup-title">Ambulance {amb.id}</h4>
                  <p className="popup-subtitle text-warning">{amb.status}</p>
                </div>
              </div>
              <div className="popup-row"><span className="popup-label">Distance:</span> <span className="popup-value">{amb.distance}</span></div>
              <div className="popup-row"><span className="popup-label">ETA:</span> <span className="popup-value">{amb.eta}</span></div>
              <button className="btn btn-warning btn-sm w-full mt-12 text-white">Track Ambulance</button>
            </div>
          </div>
        ))}
      </>
    );
  };

  const renderSidePanel = () => {
    if (activeView === 'navigating' && selectedHospital) {
      return (
        <>
          <div className="side-panel-header flex-between">
            <div className="flex-row gap-12">
              <button className="btn-icon-rounded" style={{ width: 32, height: 32 }} onClick={() => setActiveView('hospitals')}>
                <ArrowLeft size={16} />
              </button>
              <div>
                <h3 className="m-0 text-lg">Navigating to {selectedHospital.name}</h3>
                <p className="caption m-0 text-success">Fastest route due to traffic conditions</p>
              </div>
            </div>
          </div>
          <div className="side-panel-content">
            <div className="turn-by-turn-list">
              <div className="direction-step active">
                <div className="direction-icon"><Navigation size={16} style={{transform: 'rotate(45deg)'}}/></div>
                <div className="direction-text">
                  <div className="font-bold">Head north on Main St</div>
                  <div className="direction-dist">200 m</div>
                </div>
              </div>
              <div className="direction-step">
                <div className="direction-icon"><Navigation size={16} style={{transform: 'rotate(90deg)'}}/></div>
                <div className="direction-text">
                  <div className="font-bold">Turn right onto Park Avenue</div>
                  <div className="direction-dist">1.5 km</div>
                </div>
              </div>
              <div className="direction-step">
                <div className="direction-icon"><MapPin size={16} /></div>
                <div className="direction-text">
                  <div className="font-bold">Arrive at {selectedHospital.name}</div>
                  <div className="direction-dist">Your destination will be on the left</div>
                </div>
              </div>
            </div>
            
            <div className="mt-auto">
              <button className="btn btn-danger w-full mb-12"><PhoneCall size={18}/> Call Hospital Emergency</button>
              <button className="btn btn-secondary w-full"><Share2 size={18}/> Share Live ETA</button>
            </div>
          </div>
        </>
      );
    }

    if (activeView === 'ambulance') {
      return (
        <>
          <div className="side-panel-header flex-between">
            <div className="flex-row gap-12">
              <button className="btn-icon-rounded" style={{ width: 32, height: 32 }} onClick={() => setActiveView('hospitals')}>
                <ArrowLeft size={16} />
              </button>
              <h3 className="m-0 text-lg">Ambulance Dispatched</h3>
            </div>
            <span className="badge badge-warning animate-pulse">On The Way</span>
          </div>
          <div className="side-panel-content flex-col flex-center text-center">
            <div className="tracker-circle mt-24 mb-16">
              <div className="tracker-inner"><Plus size={32}/></div>
            </div>
            <h2 className="m-0 text-3xl font-bold text-gray-900">7 mins</h2>
            <p className="text-secondary font-bold m-0 mb-24">Estimated Arrival Time</p>

            <div className="w-full bg-gray-50 border rounded-xl p-16 text-left mb-24">
              <div className="flex-between mb-16 pb-16 border-b">
                <div className="flex-row gap-12">
                  <img src="https://i.pravatar.cc/150?img=33" alt="Driver" style={{ width: 48, height: 48, borderRadius: '50%' }} />
                  <div>
                    <h4 className="m-0">Raju Driver</h4>
                    <p className="caption m-0">MH 12 AB 1234</p>
                  </div>
                </div>
                <div className="flex-row gap-8">
                  <button className="btn-icon-rounded bg-blue-100 text-blue-700"><Phone size={18}/></button>
                </div>
              </div>
              <div className="flex-between caption">
                <span>Distance: <strong className="text-gray-900">2.4 km</strong></span>
                <span>Hospital: <strong className="text-gray-900">{selectedHospital.name}</strong></span>
              </div>
            </div>

            <button className="btn btn-danger w-full mt-auto mb-12">Cancel Request</button>
          </div>
        </>
      );
    }

    if (activeView === 'smart_panel') {
      return (
        <>
          <div className="side-panel-header flex-between">
            <div className="flex-row gap-12">
              <button className="btn-icon-rounded" style={{ width: 32, height: 32 }} onClick={() => setActiveView('hospitals')}>
                <ArrowLeft size={16} />
              </button>
              <h3 className="m-0 text-lg">Smart Panel</h3>
            </div>
          </div>
          <div className="side-panel-content">
            <div className="bg-red-50 border border-red-200 p-16 rounded-xl flex-col flex-center text-center mb-16">
               <QrCode size={48} className="text-red-700 mb-8" />
               <h4 className="m-0 text-red-900">Scan for Full Medical History</h4>
               <p className="caption m-0 mt-4 text-red-700">Health ID: ML-2026-7G5K9</p>
            </div>

            <div className="flex-col gap-12 mb-24">
               <div className="flex-between border-b pb-8">
                  <span className="text-secondary font-bold">Blood Group</span>
                  <span className="font-bold text-danger">O+</span>
               </div>
               <div className="flex-between border-b pb-8">
                  <span className="text-secondary font-bold">Allergies</span>
                  <span className="font-bold">Penicillin</span>
               </div>
               <div className="flex-between border-b pb-8">
                  <span className="text-secondary font-bold">Conditions</span>
                  <span className="font-bold text-warning">Asthma</span>
               </div>
               <div className="flex-between border-b pb-8">
                  <span className="text-secondary font-bold">Insurance</span>
                  <span className="font-bold text-success"><CheckCircle size={14} className="inline mr-4"/>Active</span>
               </div>
            </div>

            <h4 className="m-0 mb-12">Emergency Contacts</h4>
            <div className="flex-col gap-8 mb-24">
              <div className="bg-gray-50 p-12 border rounded-lg flex-between">
                <div>
                  <div className="font-bold text-sm">Mother (Priya)</div>
                  <div className="caption">+91 98765 43210</div>
                </div>
                <div className="flex gap-8">
                  <button className="btn-icon-rounded" style={{ width: 32, height: 32, color: 'var(--primary)' }}><MessageSquare size={14}/></button>
                  <button className="btn-icon-rounded bg-green-100 text-green-700" style={{ width: 32, height: 32 }}><PhoneCall size={14}/></button>
                </div>
              </div>
            </div>

            <div className="grid-2 gap-12 mt-auto">
              <button className="btn btn-secondary w-full"><Share2 size={16}/> Share ID</button>
              <button className="btn btn-secondary w-full"><FileText size={16}/> Send Record</button>
            </div>
          </div>
        </>
      );
    }

    // Default 'hospitals' view
    return (
      <>
        <div className="side-panel-header">
           <button className="btn btn-primary w-full shadow mb-16" onClick={() => setActiveView('smart_panel')}>
             <AlertTriangle size={16} className="mr-8"/> View Smart Emergency Panel
           </button>
          <h3 className="m-0 mb-12 text-lg">Nearby Hospitals</h3>
        </div>
        <div className="side-panel-content">
          {hospitals.map(h => (
            <div key={h.id} className="hospital-nav-card">
              <div className="flex-between">
                <h4 className="m-0 text-base">{h.name}</h4>
                {h.is24x7 && <span className="badge badge-success badge-small">24x7</span>}
              </div>
              
              <div className="nav-metrics">
                <div className="nav-metric-item"><MapPin size={14} className="text-secondary"/> {h.distance}</div>
                <div className="nav-metric-item"><Clock size={14} className="text-warning"/> {h.time} ETA</div>
              </div>

              <div className="availability-badges">
                <span className="badge-small bg-green-light">{h.beds} Beds</span>
                {h.icu > 0 ? <span className="badge-small bg-blue-light">{h.icu} ICU</span> : <span className="badge-small bg-red-light">0 ICU</span>}
                <span className="badge-small bg-green-light"><Plus size={10} className="inline mr-2"/>Ambulance</span>
              </div>

              <div className="grid-2 gap-8 mt-4">
                <button className="btn btn-primary btn-sm" onClick={() => handleNavigate(h)}>
                  <Navigation size={14}/> Navigate
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleCallAmbulance(h)}>
                  <Plus size={14}/> Ambulance
                </button>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 24px' }}>
      
      {/* Alert Banner */}
      <div className="emergency-alert-banner">
        <div className="banner-content">
          <h2><AlertTriangle size={24} /> Smart Emergency Network</h2>
          <p>Real-time emergency locations, ambulances & nearby hospitals</p>
        </div>
        <div className="status-indicator">
          <div className="live-status-dot"></div> LIVE
        </div>
      </div>

      <div className="emergency-nav-container">
        <div className="map-panel">
          <div className={`map-placeholder ${mapType === 'satellite' ? 'satellite-view' : ''}`}>
            {renderMapOverlay()}
          </div>
        </div>
        
        <div className="side-panel">
          {renderSidePanel()}
        </div>
      </div>
    </div>
  );
};

export default PatientEmergencyNav;
