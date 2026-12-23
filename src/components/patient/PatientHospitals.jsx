import React, { useState, useEffect, useCallback } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import Modal from '../shared/Modal';
import {
  MapPin, Phone, Navigation, Search, Compass, AlertTriangle,
  ExternalLink, Loader2, Clock, Globe, RefreshCw, Accessibility
} from 'lucide-react';
import {
  getCurrentCoordinates,
  fetchNearbyHospitals,
  getCachedNearbyHospitals,
  getDirectionsUrl,
  getOsmEmbedUrl,
} from '../../services/hospitalService';

const RADIUS_OPTIONS = [
  { label: '5 km', value: 5000 },
  { label: '10 km', value: 10000 },
  { label: '20 km', value: 20000 },
];

const PatientHospitals = () => {
  const { showToast } = useMediLink();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, emergency, open24x7, phone
  const [radiusMeters, setRadiusMeters] = useState(5000);
  const [userLocation, setUserLocation] = useState(null);
  const [areaName, setAreaName] = useState('');
  const [hospitalsList, setHospitalsList] = useState([]);
  const [loadingStep, setLoadingStep] = useState('idle'); // idle, locating, fetching
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [directionsHospital, setDirectionsHospital] = useState(null);

  const loadHospitalsForLocation = useCallback(async (coords, radius, { force = false, notify = false } = {}) => {
    setLoadingStep('fetching');
    setErrorMessage('');
    try {
      let result = await fetchNearbyHospitals(coords.lat, coords.lng, radius, { force });

      // If default 5 km returns nothing, auto-expand once to 10 km
      if (result.hospitals.length === 0 && radius === 5000) {
        result = await fetchNearbyHospitals(coords.lat, coords.lng, 10000, { force });
        setRadiusMeters(10000);
      }

      setHospitalsList(result.hospitals);
      setAreaName(result.area || '');
      setSelectedHospital(result.hospitals[0] || null);

      if (notify) {
        showToast(
          result.hospitals.length > 0
            ? `Found ${result.hospitals.length} nearby hospital${result.hospitals.length === 1 ? '' : 's'}.`
            : 'No hospitals found in this radius. Try expanding the search radius.',
          result.hospitals.length > 0 ? 'success' : 'warning'
        );
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to load nearby hospitals right now. Please try again.');
      setHospitalsList([]);
      if (notify) {
        showToast('Could not fetch nearby hospitals. Please try again.', 'danger');
      }
    } finally {
      setLoadingStep('idle');
    }
  }, [showToast]);

  const detectLocationAndFetch = useCallback(async ({ force = false, radius = radiusMeters, notify = false } = {}) => {
    setLoadingStep('locating');
    setErrorMessage('');
    try {
      const coords = await getCurrentCoordinates();
      setUserLocation(coords);
      await loadHospitalsForLocation(coords, radius, { force, notify });
    } catch (err) {
      setLoadingStep('idle');
      setErrorMessage(err?.message || 'Unable to detect your location.');
      if (notify) {
        showToast(err?.message || 'Location access failed.', 'warning');
      }
    }
  }, [loadHospitalsForLocation, radiusMeters, showToast]);

  useEffect(() => {
    const cached = getCachedNearbyHospitals();
    if (cached && cached.location) {
      setUserLocation(cached.location);
      setRadiusMeters(cached.radiusMeters || 5000);
      setAreaName(cached.area || '');
      setHospitalsList(cached.hospitals || []);
      setSelectedHospital(cached.hospitals?.[0] || null);
      return;
    }
    detectLocationAndFetch({ radius: 5000, notify: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRadiusChange = async (newRadius) => {
    setRadiusMeters(newRadius);
    if (userLocation) {
      await loadHospitalsForLocation(userLocation, newRadius, { force: true, notify: true });
    } else {
      await detectLocationAndFetch({ radius: newRadius, force: true, notify: true });
    }
  };

  const filteredHospitals = hospitalsList.filter((h) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      h.name.toLowerCase().includes(q) ||
      (h.address && h.address.toLowerCase().includes(q)) ||
      (h.operator && h.operator.toLowerCase().includes(q)) ||
      h.specialties.some((s) => s.toLowerCase().includes(q));

    if (!matchesSearch) return false;
    if (filterType === 'emergency') return h.emergency;
    if (filterType === 'open24x7') return h.is24x7;
    if (filterType === 'phone') return Boolean(h.phone);
    return true;
  });

  const isLoading = loadingStep === 'locating' || loadingStep === 'fetching';
  const activeMapHospital = selectedHospital || filteredHospitals[0] || null;
  const mapUrl = userLocation
    ? getOsmEmbedUrl(
        activeMapHospital ? activeMapHospital.lat : userLocation.lat,
        activeMapHospital ? activeMapHospital.lng : userLocation.lng,
        activeMapHospital ? activeMapHospital.lat : userLocation.lat,
        activeMapHospital ? activeMapHospital.lng : userLocation.lng
      )
    : null;

  return (
    <div className="animate-fade-in flex-col h-full" style={{ padding: '24px' }}>
      <div className="flex-between mb-24" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="section-title m-0">Nearby Hospitals & Trauma Centers</h2>
          <p className="caption m-0 mt-4">
            {userLocation
              ? `Real hospitals near ${areaName || `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`}`
              : 'Uses your live browser location to find real nearby hospitals'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={radiusMeters}
            onChange={(e) => handleRadiusChange(Number(e.target.value))}
            disabled={isLoading}
            style={{
              height: '44px',
              padding: '0 12px',
              borderRadius: '12px',
              border: '1px solid var(--border-color)',
              background: '#fff',
              color: 'var(--gray-800)',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
            }}
            aria-label="Search radius"
          >
            {RADIUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Within {opt.label}
              </option>
            ))}
          </select>

          <button
            className="btn btn-primary"
            onClick={() => detectLocationAndFetch({ force: true, radius: radiusMeters, notify: true })}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 size={18} className="auth-spin" /> : <Compass size={18} />}
            {userLocation ? 'Update Location' : 'Detect My Location'}
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div
        className="premium-card mb-24"
        style={{ padding: '16px', display: 'flex', flexDirection: 'row', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}
      >
        <div
          style={{
            flex: '1 1 260px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: '1px solid var(--gray-300)',
            borderRadius: '10px',
            background: 'var(--gray-50)',
            padding: '10px 12px',
          }}
        >
          <Search size={18} className="text-secondary" />
          <input
            type="text"
            placeholder="Search hospital name, address, or specialty..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', color: 'var(--gray-800)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className={`btn btn-sm ${filterType === 'all' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterType('all')}>
            All ({hospitalsList.length})
          </button>
          <button className={`btn btn-sm ${filterType === 'emergency' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterType('emergency')}>
            Emergency
          </button>
          <button className={`btn btn-sm ${filterType === 'open24x7' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterType('open24x7')}>
            24/7 Open
          </button>
          <button className={`btn btn-sm ${filterType === 'phone' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterType('phone')}>
            With Phone
          </button>
        </div>
      </div>

      {/* Location Error Banner */}
      {errorMessage && !isLoading && (
        <div
          className="premium-card mb-24"
          style={{
            background: '#fef2f2',
            borderColor: '#fecaca',
            padding: '18px 20px',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', color: '#991b1b' }}>
            <AlertTriangle size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ display: 'block', marginBottom: '4px' }}>Location Required for Live Results</strong>
              <span style={{ fontSize: '14px' }}>{errorMessage}</span>
            </div>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => detectLocationAndFetch({ force: true, radius: radiusMeters, notify: true })}
          >
            <RefreshCw size={14} /> Retry Location
          </button>
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start', gap: '24px' }}>
        {/* Hospital List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '620px', overflowY: 'auto', paddingRight: '4px' }}>
          {isLoading ? (
            <div className="premium-card" style={{ padding: '48px 24px', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
              <Loader2 size={36} color="var(--primary)" className="auth-spin" />
              <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>
                {loadingStep === 'locating' ? 'Detecting your current location...' : 'Finding real hospitals near you...'}
              </h4>
              <p className="caption m-0">
                {loadingStep === 'locating'
                  ? 'Please allow location access when prompted by your browser.'
                  : `Searching within ${(radiusMeters / 1000).toFixed(0)} km using live map data.`}
              </p>
            </div>
          ) : !userLocation ? (
            <div className="premium-card" style={{ padding: '48px 24px', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
              <Compass size={40} color="var(--primary)" />
              <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>Enable Location to Find Hospitals</h4>
              <p className="caption m-0" style={{ maxWidth: '320px' }}>
                Click below to allow your browser to detect your real coordinates and load hospitals closest to you.
              </p>
              <button
                className="btn btn-primary btn-sm mt-8"
                onClick={() => detectLocationAndFetch({ force: true, radius: 5000, notify: true })}
              >
                <Compass size={16} /> Allow Location Access
              </button>
            </div>
          ) : filteredHospitals.length === 0 ? (
            <div className="premium-card" style={{ padding: '40px 24px', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
              <AlertTriangle size={36} color="var(--gray-500)" />
              <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>No Hospitals Match Your Search</h4>
              <p className="caption m-0">
                {hospitalsList.length === 0
                  ? 'No hospitals were found in this search radius.'
                  : 'Try clearing your search query or switching filters.'}
              </p>
              {radiusMeters < 20000 && (
                <button
                  className="btn btn-secondary btn-sm mt-8"
                  onClick={() => handleRadiusChange(radiusMeters < 10000 ? 10000 : 20000)}
                >
                  Expand Search to {radiusMeters < 10000 ? '10 km' : '20 km'}
                </button>
              )}
            </div>
          ) : (
            filteredHospitals.map((h) => {
              const isSelected = activeMapHospital?.id === h.id;
              return (
                <div
                  key={h.id}
                  onClick={() => setSelectedHospital(h)}
                  className="premium-card"
                  style={{
                    padding: '18px 20px',
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                    boxShadow: isSelected ? '0 0 0 2px rgba(37, 99, 235, 0.12), var(--shadow-subtle)' : 'var(--shadow-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--gray-900)' }}>{h.name}</h3>
                        <span className="badge badge-primary">{h.distance}</span>
                      </div>

                      <p className="caption m-0 mb-8" style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                        <MapPin size={14} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{h.address || `Coordinates: ${h.lat.toFixed(5)}, ${h.lng.toFixed(5)}`}</span>
                      </p>

                      {h.openingHours && (
                        <p className="caption m-0 mb-8" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={13} /> {h.openingHours}
                        </p>
                      )}

                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                        {h.emergency && <span className="badge badge-danger">Emergency</span>}
                        {h.is24x7 && <span className="badge badge-success">24/7 Open</span>}
                        {h.wheelchair && (
                          <span className="badge badge-neutral">
                            <Accessibility size={12} /> Wheelchair Access
                          </span>
                        )}
                        {!h.emergency && !h.is24x7 && (
                          <span className="badge badge-neutral">{h.facilityType}</span>
                        )}
                      </div>

                      {h.specialties.length > 0 && (
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '8px' }}>
                          {h.specialties.map((s, idx) => (
                            <span
                              key={idx}
                              style={{
                                background: 'var(--gray-100)',
                                color: 'var(--gray-800)',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 500,
                              }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                      {h.phone ? (
                        <a
                          href={`tel:${h.phone.replace(/\s+/g, '')}`}
                          className="btn btn-primary btn-sm"
                          style={{ textDecoration: 'none' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Phone size={14} /> Call
                        </a>
                      ) : (
                        <span className="caption" style={{ textAlign: 'center', padding: '4px 8px' }}>
                          No phone listed
                        </span>
                      )}
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDirectionsHospital(h);
                        }}
                      >
                        <Navigation size={14} /> Route
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Live Embedded OpenStreetMap */}
        <div
          className="premium-card"
          style={{ padding: 0, overflow: 'hidden', minHeight: '480px', position: 'sticky', top: '24px' }}
        >
          {mapUrl ? (
            <>
              <iframe
                title={activeMapHospital ? `Map showing ${activeMapHospital.name}` : 'Map showing your current location'}
                src={mapUrl}
                style={{ width: '100%', height: '420px', border: 'none', display: 'block' }}
                loading="lazy"
              />
              <div
                style={{
                  padding: '14px 16px',
                  borderTop: '1px solid var(--border-color)',
                  background: '#fff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--gray-900)' }}>
                    {activeMapHospital ? activeMapHospital.name : 'Your Current Location'}
                  </div>
                  <div className="caption">
                    {activeMapHospital
                      ? `${activeMapHospital.distance} away • Click a hospital card to focus map`
                      : `Lat ${userLocation.lat.toFixed(4)}, Lng ${userLocation.lng.toFixed(4)}`}
                  </div>
                </div>
                {activeMapHospital && (
                  <a
                    href={getDirectionsUrl(userLocation, activeMapHospital)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    Directions <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center', gap: '12px', background: 'var(--gray-50)' }}>
              <MapPin size={40} color="var(--primary)" />
              <h4 style={{ margin: 0, color: 'var(--gray-900)' }}>Live Map Waiting for Location</h4>
              <p className="caption m-0" style={{ maxWidth: '280px' }}>
                Once your location is detected, this map will display real hospitals around you.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="caption" style={{ marginTop: '16px', textAlign: 'right' }}>
        Live hospital data powered by OpenStreetMap / Overpass API. Availability and phone numbers depend on community-maintained records.
      </p>

      {/* DIRECTIONS MODAL */}
      <Modal
        isOpen={!!directionsHospital}
        onClose={() => setDirectionsHospital(null)}
        title={`Directions: ${directionsHospital?.name || ''}`}
      >
        {directionsHospital && (
          <div>
            <div
              style={{
                background: 'var(--gray-50)',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid var(--border-color)',
                marginBottom: '16px',
              }}
            >
              <div className="flex-between mb-8" style={{ gap: '12px', flexWrap: 'wrap' }}>
                <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--gray-900)' }}>{directionsHospital.name}</h4>
                <span className="badge badge-primary">{directionsHospital.distance} away</span>
              </div>
              <p className="caption m-0 mb-8" style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                <MapPin size={14} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{directionsHospital.address || `Lat ${directionsHospital.lat.toFixed(5)}, Lng ${directionsHospital.lng.toFixed(5)}`}</span>
              </p>
              {directionsHospital.phone && (
                <p className="caption m-0 mb-8" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={14} color="var(--success)" /> {directionsHospital.phone}
                </p>
              )}
              {directionsHospital.openingHours && (
                <p className="caption m-0 mb-8" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} /> {directionsHospital.openingHours}
                </p>
              )}
              {directionsHospital.website && (
                <p className="caption m-0" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Globe size={14} />
                  <a href={directionsHospital.website} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>
                    {directionsHospital.website}
                  </a>
                </p>
              )}
            </div>

            <p className="caption" style={{ marginBottom: '20px' }}>
              Open Google Maps below for real-time turn-by-turn navigation from your current GPS coordinates to this hospital.
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={() => setDirectionsHospital(null)}>
                Close
              </button>
              <a
                href={getDirectionsUrl(userLocation, directionsHospital)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
                style={{ textDecoration: 'none' }}
              >
                Open in Google Maps <ExternalLink size={16} />
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientHospitals;
