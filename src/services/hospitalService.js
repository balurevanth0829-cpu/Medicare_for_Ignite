// Real-time Nearby Hospitals service using browser Geolocation API
// and OpenStreetMap Overpass API (no API key, no hardcoded locations or hospitals)

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

let cachedResult = null;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(distanceKm) {
  if (!Number.isFinite(distanceKm)) return 'Distance unavailable';
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

export function getDirectionsUrl(origin, destination) {
  const dest = `${destination.lat},${destination.lng}`;
  if (origin && Number.isFinite(origin.lat) && Number.isFinite(origin.lng)) {
    return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest}&travelmode=driving`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${destination.name} ${destination.lat},${destination.lng}`
  )}`;
}

export function getOsmEmbedUrl(centerLat, centerLng, markerLat = centerLat, markerLng = centerLng) {
  const delta = 0.03;
  const left = (centerLng - delta).toFixed(5);
  const bottom = (centerLat - delta).toFixed(5);
  const right = (centerLng + delta).toFixed(5);
  const top = (centerLat + delta).toFixed(5);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${markerLat.toFixed(5)}%2C${markerLng.toFixed(5)}`;
}

export function getCurrentCoordinates(options = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error('Location permission was denied. Please allow location access in your browser settings to find nearby hospitals.'));
            break;
          case error.POSITION_UNAVAILABLE:
            reject(new Error('Your current location is unavailable. Please ensure GPS or location services are turned on and try again.'));
            break;
          case error.TIMEOUT:
            reject(new Error('Location detection timed out. Please try again.'));
            break;
          default:
            reject(new Error('Unable to detect your current location. Please try again.'));
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
        ...options,
      }
    );
  });
}

function buildAddress(tags = {}) {
  if (tags['addr:full']) return tags['addr:full'];
  const parts = [
    [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' '),
    tags['addr:suburb'] || tags['addr:neighbourhood'] || tags['addr:district'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : '';
}

function parseSpecialties(tags = {}) {
  const raw = tags['healthcare:speciality'] || tags['speciality'] || '';
  if (!raw) return [];
  return raw
    .split(/[;,]/)
    .map((s) => s.trim().replace(/_/g, ' '))
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
}

function normalizeElement(el, userLat, userLng) {
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  const tags = el.tags || {};
  const name = tags.name || tags['name:en'] || tags.official_name;

  if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const distanceKm = calculateDistanceKm(userLat, userLng, lat, lng);
  const openingHours = tags.opening_hours || '';
  const is24x7 = /24\/7/i.test(openingHours);
  const emergency = tags.emergency === 'yes' || is24x7;
  const phone = tags.phone || tags['contact:phone'] || tags['emergency:phone'] || '';
  const website = tags.website || tags['contact:website'] || '';
  const address = buildAddress(tags);
  const specialties = parseSpecialties(tags);
  const facilityType =
    tags.amenity === 'hospital' || tags.healthcare === 'hospital'
      ? 'Hospital'
      : 'Medical Center';

  return {
    id: `${el.type}-${el.id}`,
    name,
    facilityType,
    address,
    phone,
    website,
    openingHours,
    is24x7,
    emergency,
    wheelchair: tags.wheelchair === 'yes',
    operator: tags.operator || '',
    specialties,
    lat,
    lng,
    distanceKm,
    distance: formatDistance(distanceKm),
  };
}

async function queryOverpass(lat, lng, radiusMeters) {
  const query = `
    [out:json][timeout:20];
    (
      node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      relation["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      node["healthcare"="hospital"](around:${radiusMeters},${lat},${lng});
      way["healthcare"="hospital"](around:${radiusMeters},${lat},${lng});
    );
    out center tags 60;
  `;

  let lastError = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 18000);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        lastError = new Error(`Hospital lookup service returned HTTP ${response.status}.`);
        continue;
      }

      const data = await response.json();
      return Array.isArray(data?.elements) ? data.elements : [];
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Unable to reach the hospital lookup service right now.');
}

export async function reverseGeocodeArea(lat, lng) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14`,
      { headers: { Accept: 'application/json' } }
    );
    if (!response.ok) return '';
    const data = await response.json();
    const addr = data?.address || {};
    const parts = [
      addr.suburb || addr.neighbourhood || addr.quarter || addr.road,
      addr.city || addr.town || addr.village || addr.county,
      addr.state,
    ].filter(Boolean);
    return parts.join(', ') || data?.display_name || '';
  } catch {
    return '';
  }
}

export async function fetchNearbyHospitals(lat, lng, radiusMeters = 5000, { force = false } = {}) {
  if (
    !force &&
    cachedResult &&
    Date.now() - cachedResult.timestamp < CACHE_TTL_MS &&
    cachedResult.radiusMeters === radiusMeters &&
    calculateDistanceKm(cachedResult.lat, cachedResult.lng, lat, lng) < 0.25
  ) {
    return cachedResult.data;
  }

  const elements = await queryOverpass(lat, lng, radiusMeters);
  const seen = new Set();
  const hospitals = [];

  for (const el of elements) {
    const normalized = normalizeElement(el, lat, lng);
    if (!normalized) continue;
    const dedupeKey = `${normalized.name.toLowerCase()}-${normalized.lat.toFixed(3)}-${normalized.lng.toFixed(3)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    hospitals.push(normalized);
  }

  hospitals.sort((a, b) => a.distanceKm - b.distanceKm);

  const area = await reverseGeocodeArea(lat, lng);
  const data = { hospitals, area, radiusMeters };

  cachedResult = {
    lat,
    lng,
    radiusMeters,
    timestamp: Date.now(),
    data,
  };

  return data;
}

export function getCachedNearbyHospitals() {
  if (!cachedResult) return null;
  if (Date.now() - cachedResult.timestamp >= CACHE_TTL_MS) return null;
  return {
    location: { lat: cachedResult.lat, lng: cachedResult.lng },
    ...cachedResult.data,
  };
}
