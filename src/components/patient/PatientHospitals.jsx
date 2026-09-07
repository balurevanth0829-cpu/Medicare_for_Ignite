import React, { useState } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import { MapPin, Phone, Star, Navigation, Search, Filter, Compass, AlertTriangle, ShieldCheck, ExternalLink } from 'lucide-react';

const PatientHospitals = () => {
  const { showToast } = useMediLink();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, emergency, icu, ambulance
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [directionsHospital, setDirectionsHospital] = useState(null);

  const hospitalsList = [
    {
      id: 'h1',
      name: 'Apollo Hospital Jubilee Hills',
      address: 'Road No. 72, Film Nagar, Hyderabad, Telangana 500033',
      distance: '2.4 km',
      phone: '+91 40 2360 7777',
      beds: 18,
      rating: 4.8,
      ambulance: true,
      emergency24x7: true,
      specialties: ['Cardiology', 'Neurology', 'Oncology', 'Trauma Care'],
      lat: 17.4156,
      lng: 78.4121
    },
    {
      id: 'h2',
      name: 'Yashoda Hospital Somajiguda',
      address: 'Raj Bhavan Rd, Somajiguda, Hyderabad, Telangana 500082',
      distance: '4.8 km',
      phone: '+91 40 4567 4567',
      beds: 8,
      rating: 4.6,
      ambulance: true,
      emergency24x7: true,
      specialties: ['General Medicine', 'Orthopedics', 'ICU', 'Pulmonology'],
      lat: 17.4239,
      lng: 78.4589
    },
    {
      id: 'h3',
      name: 'KIMS Hospital Secunderabad',
      address: 'Minister Rd, Krishna Nagar, Secunderabad, Telangana 500003',
      distance: '7.2 km',
      phone: '+91 40 4488 5000',
      beds: 0,
      rating: 4.4,
      ambulance: false,
      emergency24x7: true,
      specialties: ['Nephrology', 'Pediatrics', 'Transplant Care'],
      lat: 17.4411,
      lng: 78.4877
    },
    {
      id: 'h4',
      name: 'CARE Hospitals Banjara Hills',
      address: 'Road No 1, Banjara Hills, Hyderabad, Telangana 500034',
      distance: '1.9 km',
      phone: '+91 40 6165 6565',
      beds: 12,
      rating: 4.7,
      ambulance: true,
      emergency24x7: true,
      specialties: ['Cardiology', 'Vascular Surgery', 'Emergency'],
      lat: 17.4125,
      lng: 78.4485
    }
  ];

  const handleGetLocation = () => {
    setLocationLoading(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setLocationLoading(false);
          showToast(`Location retrieved: Lat ${latitude.toFixed(4)}, Lng ${longitude.toFixed(4)}`, 'success');
        },
        (error) => {
          setLocationLoading(false);
          setUserLocation({ lat: 17.4156, lng: 78.4121, fallback: true });
          showToast('Location permission denied or unavailable. Using default coordinates (Hyderabad).', 'warning');
        }
      );
    } else {
      setLocationLoading(false);
      setUserLocation({ lat: 17.4156, lng: 78.4121, fallback: true });
      showToast('Geolocation API not supported by browser.', 'warning');
    }
  };

  const filteredHospitals = hospitalsList.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          h.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    if (!matchesSearch) return false;

    if (filterType === 'emergency') return h.emergency24x7;
    if (filterType === 'icu') return h.beds > 0;
    if (filterType === 'ambulance') return h.ambulance;
    return true;
  });

  return (
    <div className="animate-fade-in flex-col h-full" style={{ padding: '24px' }}>
      <div className="flex-between mb-24 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0">Nearby Hospitals & Trauma Centers</h2>
          <p className="text-sm text-secondary m-0">Locate 24/7 healthcare facilities, ICU availability & emergency routes</p>
        </div>

        <button 
          className="btn btn-outline flex align-center gap-8"
          onClick={handleGetLocation}
          disabled={locationLoading}
        >
          <Compass size={18} className={locationLoading ? 'animate-spin' : ''} />
          {userLocation ? 'Update Location' : 'Use Current Location'}
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="glass-card mb-24 p-16 flex gap-16 flex-wrap align-center">
        <div className="flex-1 flex align-center border rounded bg-slate-50 px-12" style={{ border: '1px solid #cbd5e1', borderRadius: '8px', background: '#f8fafc', padding: '8px 12px' }}>
          <Search size={18} className="text-secondary mr-8" />
          <input 
            type="text" 
            className="w-full bg-transparent border-none outline-none text-sm"
            placeholder="Search hospital name or specialty (e.g. Cardiology, ICU, Apollo)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none' }}
          />
        </div>

        <div className="flex gap-8">
          <button className={`btn btn-sm ${filterType === 'all' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterType('all')}>All</button>
          <button className={`btn btn-sm ${filterType === 'emergency' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterType('emergency')}>24x7 Emergency</button>
          <button className={`btn btn-sm ${filterType === 'icu' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterType('icu')}>ICU Beds Available</button>
          <button className={`btn btn-sm ${filterType === 'ambulance' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilterType('ambulance')}>Ambulance Service</button>
        </div>
      </div>

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Hospital List */}
        <div className="hospitals-list flex-col gap-16" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredHospitals.length === 0 ? (
            <div className="glass-card text-center p-32">
              <AlertTriangle size={36} className="text-secondary mb-12" />
              <h4>No Hospitals Match Criteria</h4>
              <p className="text-secondary text-sm">Try clearing your search query or changing filters.</p>
            </div>
          ) : (
            filteredHospitals.map(h => (
              <div key={h.id} className="glass-card flex-between align-center p-20 hover:shadow-md transition-all">
                <div style={{ flex: 1, paddingRight: '16px' }}>
                  <div className="flex align-center gap-8 mb-4">
                    <h3 className="m-0 text-base font-bold">{h.name}</h3>
                    <span className="badge badge-success flex align-center gap-4 text-xs">
                      <Star size={12} fill="currentColor" /> {h.rating}
                    </span>
                  </div>
                  <p className="text-xs text-secondary m-0 mb-8 flex align-center gap-4">
                    <MapPin size={14} className="text-primary" /> {h.address} ({h.distance})
                  </p>

                  <div className="flex gap-8 flex-wrap mb-12">
                    <span className={`badge ${h.beds > 0 ? 'badge-primary' : 'badge-danger'}`}>
                      {h.beds > 0 ? `${h.beds} ICU Beds Free` : 'ICU Full'}
                    </span>
                    {h.ambulance && <span className="badge border">Ambulance Service</span>}
                    {h.emergency24x7 && <span className="badge badge-success">24/7 Trauma</span>}
                  </div>

                  <div className="flex gap-4 flex-wrap">
                    {h.specialties.map((s, idx) => (
                      <span key={idx} className="text-xs bg-slate-100 px-8 py-2 rounded text-slate-700" style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>{s}</span>
                    ))}
                  </div>
                </div>

                <div className="flex-col gap-8 flex-shrink-0" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <a href={`tel:${h.phone.replace(/\s+/g, '')}`} className="btn btn-primary btn-sm flex align-center justify-center gap-4" style={{ textDecoration: 'none' }}>
                    <Phone size={14} /> Call
                  </a>
                  <button className="btn btn-outline btn-sm flex align-center justify-center gap-4" onClick={() => setDirectionsHospital(h)}>
                    <Navigation size={14} /> Route
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Mock Map View */}
        <div className="hospital-map glass-card p-0 overflow-hidden relative min-h-[450px]" style={{ minHeight: '450px', borderRadius: '16px' }}>
          <div className="absolute inset-0 bg-slate-200" style={{ background: '#e2e8f0 url(https://www.transparenttextures.com/patterns/cubes.png)' }}></div>

          {/* User Location Marker */}
          <div className="absolute top-1/2 left-1/2 bg-blue-600 rounded-full w-[24px] h-[24px] border-4 border-white shadow-xl z-20 animate-ping" style={{ transform: 'translate(-50%, -50%)', position: 'absolute', top: '50%', left: '50%' }}></div>
          <div className="absolute top-1/2 left-1/2 bg-blue-600 text-white text-xs px-8 py-4 rounded-full shadow-lg z-20 font-bold" style={{ transform: 'translate(-50%, 16px)', position: 'absolute', top: '50%', left: '50%' }}>
            You Are Here
          </div>

          {/* Hospital Map Markers */}
          <div className="absolute top-1/4 left-1/3 bg-rose-600 text-white px-8 py-4 rounded-lg shadow-lg z-10 flex align-center gap-4 text-xs font-bold cursor-pointer" onClick={() => setDirectionsHospital(hospitalsList[0])}>
            <MapPin size={14} /> Apollo (2.4 km)
          </div>

          <div className="absolute bottom-1/3 right-1/4 bg-rose-600 text-white px-8 py-4 rounded-lg shadow-lg z-10 flex align-center gap-4 text-xs font-bold cursor-pointer" onClick={() => setDirectionsHospital(hospitalsList[1])}>
            <MapPin size={14} /> Yashoda (4.8 km)
          </div>

          <div className="absolute top-1/3 right-1/3 bg-rose-600 text-white px-8 py-4 rounded-lg shadow-lg z-10 flex align-center gap-4 text-xs font-bold cursor-pointer" onClick={() => setDirectionsHospital(hospitalsList[3])}>
            <MapPin size={14} /> CARE (1.9 km)
          </div>

          <div className="absolute bottom-12 left-12 bg-white/90 backdrop-blur p-12 rounded-lg border text-xs shadow z-20">
            <span className="font-bold block mb-4">Interactive Hospital Locator</span>
            <span>Click any marker to open navigation & route directions</span>
          </div>
        </div>
      </div>

      {/* DIRECTIONS MODAL */}
      <Modal isOpen={!!directionsHospital} onClose={() => setDirectionsHospital(null)} title={`Navigation & Directions: ${directionsHospital?.name}`}>
        <div>
          <div className="bg-slate-50 p-16 rounded-lg border mb-16" style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div className="flex-between mb-8">
              <h4 className="m-0 text-base">{directionsHospital?.name}</h4>
              <span className="badge badge-primary">{directionsHospital?.distance} away</span>
            </div>
            <p className="text-sm text-secondary m-0 mb-8"><MapPin size={14} className="inline mr-4 text-primary" />{directionsHospital?.address}</p>
            <p className="text-sm text-secondary m-0"><Phone size={14} className="inline mr-4 text-emerald-600" />Contact: {directionsHospital?.phone}</p>
          </div>

          <div className="border rounded-lg p-16 mb-20 bg-blue-50/50" style={{ background: 'rgba(239, 246, 255, 0.5)', padding: '16px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
            <h5 className="m-0 mb-8 text-blue-900 font-bold flex align-center gap-8"><Navigation size={16} /> Simulated Turn-by-Turn Route</h5>
            <ol className="text-sm text-slate-700 m-0 pl-20 space-y-4" style={{ paddingLeft: '20px', lineHeight: '1.6' }}>
              <li>Head West on Main Rd towards Jubilee Hills Circle (400m)</li>
              <li>Turn Left at Road No. 36 Signal (1.2 km)</li>
              <li>Continue straight past Apollo Checkpost (800m)</li>
              <li>Hospital Emergency Entrance will be on your Left</li>
            </ol>
          </div>

          <div className="flex gap-12 justify-end">
            <button className="btn btn-outline" onClick={() => setDirectionsHospital(null)}>Close</button>
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(directionsHospital?.name + ' ' + directionsHospital?.address)}`} 
              target="_blank" 
              rel="noreferrer"
              className="btn btn-primary flex align-center gap-8"
              style={{ textDecoration: 'none' }}
            >
              Open in Google Maps <ExternalLink size={16} />
            </a>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PatientHospitals;
