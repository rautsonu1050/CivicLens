import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { APP_CONFIG } from '../../constants/config.js';

export function MapView({
  center = APP_CONFIG.defaultMapCenter,
  zoom = APP_CONFIG.defaultMapZoom,
  height = 460,
  children,
}) {
  return (
    <div className="w-full rounded-2xl overflow-hidden border border-[#E1E9E4]" style={{ height }}>
      <MapContainer center={center} zoom={zoom} className="h-full w-full">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {children}
      </MapContainer>
    </div>
  );
}

export default MapView;