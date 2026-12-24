import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../common/Button.jsx';
import { APP_CONFIG } from '../../constants/config.js';

function MapClickSelector({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    },
  });
  return null;
}

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.setView([lat, lng], map.getZoom());
    }
  }, [lat, lng, map]);
  return null;
}

function isEnglishText(text = '') {
  return Boolean(text) && /^[\x20-\x7E]+$/.test(text);
}

function formatNominatimAddress(data) {
  const a = data?.address || {};
  const street = [a.house_number, a.road || a.pedestrian || a.footway || a.path]
    .filter(Boolean)
    .join(' ');
  const area = a.neighbourhood || a.suburb || a.residential || a.village || a.town;
  const city = a.city || a.state_district || a.county;
  const state = a.state;

  const parts = [street, area, city, state].filter(Boolean);
  if (parts.length > 0) return parts.join(', ');
  if (data?.display_name) {
    return data.display_name.split(',').slice(0, 4).join(',').trim();
  }
  return '';
}

async function reverseGeocodeName(lat, lng) {
  let nominatimFallback = '';

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=en`,
      {
        headers: {
          Accept: 'application/json',
          'Accept-Language': 'en',
        },
      }
    );
    if (res.ok) {
      const data = await res.json();
      const formatted = formatNominatimAddress(data);
      if (isEnglishText(formatted)) return formatted;
      nominatimFallback = formatted;
    }
  } catch {
    // Fallback below
  }

  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      const parts = [
        data.locality,
        data.city && data.city !== data.locality ? data.city : '',
        data.principalSubdivision,
        data.countryName,
      ].filter(Boolean);
      const formatted = parts.join(', ');
      if (isEnglishText(formatted)) return formatted;
    }
  } catch {
    // Fallback below
  }

  return nominatimFallback || `Near ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

async function queryNominatim(q, signal) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
      q
    )}&limit=1&accept-language=en`,
    {
      signal,
      headers: { Accept: 'application/json', 'Accept-Language': 'en' },
    }
  );
  if (!res.ok) return null;
  const list = await res.json();
  const first = Array.isArray(list) ? list[0] : null;
  if (first?.lat && first?.lon) {
    return {
      lat: Number(parseFloat(first.lat).toFixed(6)),
      lng: Number(parseFloat(first.lon).toFixed(6)),
    };
  }
  return null;
}

async function queryPhoton(q, signal) {
  const res = await fetch(
    `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1&lang=en`,
    { signal }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const coords = data?.features?.[0]?.geometry?.coordinates;
  if (Array.isArray(coords) && coords.length >= 2) {
    return {
      lat: Number(parseFloat(coords[1]).toFixed(6)),
      lng: Number(parseFloat(coords[0]).toFixed(6)),
    };
  }
  return null;
}

async function forwardGeocodeAddress(query, signal) {
  const clean = String(query || '').trim();
  if (clean.length < 3) return null;

  const parts = clean.split(',').map((p) => p.trim()).filter(Boolean);
  const candidates = [clean];
  for (let i = 1; i < parts.length; i += 1) {
    candidates.push(parts.slice(i).join(', '));
  }

  for (const candidate of candidates) {
    if (signal?.aborted) return null;
    try {
      const hit =
        (await queryNominatim(candidate, signal)) ||
        (await queryPhoton(candidate, signal));
      if (hit) return hit;
    } catch {
      if (signal?.aborted) return null;
    }
  }
  return null;
}

export function LocationPicker({ location, onChange }) {
  const [locating, setLocating] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [resolvingCoords, setResolvingCoords] = useState(false);
  const locationRef = useRef(location);
  locationRef.current = location;

  const geocodeTimerRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const lat = Number(location.lat) || APP_CONFIG.defaultMapCenter[0];
  const lng = Number(location.lng) || APP_CONFIG.defaultMapCenter[1];

  const resolveAndEmit = async (nextLat, nextLng) => {
    if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
    if (abortRef.current) abortRef.current.abort();

    onChange?.({
      ...locationRef.current,
      lat: nextLat,
      lng: nextLng,
      address: 'Resolving English address...',
    });

    setResolvingAddress(true);
    const properName = await reverseGeocodeName(nextLat, nextLng);
    setResolvingAddress(false);

    onChange?.({
      ...locationRef.current,
      lat: nextLat,
      lng: nextLng,
      address: properName,
    });
  };

  const lookupCoordinatesForAddress = async (rawAddress) => {
    const query = String(rawAddress || '').trim();
    if (query.length < 3 || query === 'Resolving English address...') return;

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setResolvingCoords(true);
    const coords = await forwardGeocodeAddress(query, controller.signal);
    if (abortRef.current === controller) {
      setResolvingCoords(false);
    }

    if (coords && !controller.signal.aborted) {
      onChange?.({
        ...locationRef.current,
        lat: coords.lat,
        lng: coords.lng,
      });
    }
  };

  const handleAddressChange = (nextAddress) => {
    onChange?.({ ...locationRef.current, address: nextAddress });

    if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
    if (abortRef.current) abortRef.current.abort();

    if (nextAddress.trim().length < 3) {
      setResolvingCoords(false);
      return;
    }

    geocodeTimerRef.current = setTimeout(() => {
      lookupCoordinatesForAddress(nextAddress);
    }, 750);
  };

  const handleUseCurrent = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        setLocating(false);
        await resolveAndEmit(nextLat, nextLng);
        toast.success('Current location and address captured.');
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          toast.error('Location permission denied. Click on the map to pin your exact spot.');
        } else {
          toast.info('Could not get precise GPS. Click on the map to place your pin.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#64748B]">
          Click anywhere on the map, type any address, or use GPS to auto-fill coordinates.
        </p>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={Crosshair}
          isLoading={locating}
          onClick={handleUseCurrent}
        >
          {locating ? 'Locating...' : 'Use Current Location'}
        </Button>
      </div>

      <div className="h-64 w-full rounded-2xl overflow-hidden border border-[#E5E9F2]">
        <MapContainer center={[lat, lng]} zoom={15} className="h-full w-full">
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap lat={lat, lng} />
          <MapClickSelector onSelect={resolveAndEmit} />
          <CircleMarker
            center={[lat, lng]}
            radius={10}
            pathOptions={{
              color: '#4F46E5',
              fillColor: '#4F46E5',
              fillOpacity: 0.85,
              weight: 3,
            }}
          />
        </MapContainer>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Latitude</label>
          <input
            type="number"
            step="any"
            value={location.lat}
            onChange={(e) => onChange?.({ ...location, lat: e.target.value })}
            className="w-full h-10 px-3.5 rounded-xl border border-[#E5E9F2] text-sm font-mono text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Longitude</label>
          <input
            type="number"
            step="any"
            value={location.lng}
            onChange={(e) => onChange?.({ ...location, lng: e.target.value })}
            className="w-full h-10 px-3.5 rounded-xl border border-[#E5E9F2] text-sm font-mono text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-[#0F172A]">
            Location Landmark / Address
          </label>
          {(resolvingAddress || resolvingCoords) && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4F46E5]">
              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
              {resolvingAddress ? 'Resolving street name...' : 'Fetching coordinates...'}
            </span>
          )}
        </div>
        <div className="relative">
          <MapPin
            className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={location.address}
            onChange={(e) => handleAddressChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
                lookupCoordinatesForAddress(location.address);
              }
            }}
            placeholder="e.g., Railway Station area, Patna, Bihar"
            className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
          />
        </div>
      </div>
    </div>
  );
}

export default LocationPicker;