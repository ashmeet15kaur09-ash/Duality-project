import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import { motion, useReducedMotion } from 'framer-motion';
import { MapContainer, Marker, Popup, Polyline, TileLayer, useMap } from 'react-leaflet';
import { LifeLocation } from '@/types';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';
import { formatDateRange } from '@/lib/utils';

function createPinIcon(label: string, color = '#30213F') {
  return L.divIcon({
    className: 'custom-life-pin',
    html: `<div class="pin-drop-wrapper" style="width:32px;height:40px;align-items:flex-end;">
      <span class="pin-ripple-ring" style="top:24px;left:4px;right:4px;bottom:-4px;"></span>
      <span class="pin-ripple-ring pin-ripple-ring-delayed" style="top:24px;left:4px;right:4px;bottom:-4px;"></span>
      <span class="pin-ripple-ring pin-ripple-ring-3" style="top:24px;left:4px;right:4px;bottom:-4px;"></span>
      <div style="position:relative;width:32px;height:40px;display:flex;align-items:flex-start;justify-content:center;">
        <svg viewBox="0 0 32 40" width="32" height="40" style="filter:drop-shadow(0 6px 12px rgba(33,23,47,0.3));">
          <path d="M16 1C8.3 1 2 7.3 2 15c0 10.2 14 24 14 24s14-13.8 14-24C30 7.3 23.7 1 16 1z" fill="${color}" stroke="#FFF9FC" stroke-width="2"/>
        </svg>
        <span style="position:absolute;top:6px;left:0;right:0;text-align:center;color:#FFF9FC;font-size:11px;font-weight:700;">${label}</span>
      </div>
    </div>`,
    iconSize: [32, 40],
    iconAnchor: [16, 39],
    popupAnchor: [0, -36],
  });
}

const FitBounds: React.FC<{ points: [number, number][] }> = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 11, { animate: true });
    } else {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 12, animate: true });
    }
  }, [map, points]);
  return null;
};

const MapSizeSync: React.FC<{ trigger: number }> = ({ trigger }) => {
  const map = useMap();
  useEffect(() => {
    if (trigger > 0) {
      map.invalidateSize();
    }
  }, [map, trigger]);
  return null;
};

interface LifePathsMapProps {
  locations: LifeLocation[];
  selectedId?: string | null;
  onSelect?: (loc: LifeLocation) => void;
  heightClass?: string;
}

export const LifePathsMap: React.FC<LifePathsMapProps> = ({
  locations,
  selectedId,
  onSelect,
  heightClass = 'h-[380px]',
}) => {
  const prefersReduced = useReducedMotion();
  const [revealTick, setRevealTick] = useState(0);

  const points: [number, number][] = locations.map((l) => [l.latitude, l.longitude]);
  const center: [number, number] = points[0] || [28.6139, 77.209];

  return (
    /* Opacity-only reveal on map wrapper — never apply CSS transforms to Leaflet or its ancestors */
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: prefersReduced ? 0.2 : DURATION.base, ease: EASE_EDITORIAL }}
      onAnimationComplete={() => setRevealTick((t) => t + 1)}
      className={`map-twilight-tiles relative w-full overflow-hidden rounded-3xl border border-[#C7B5D9] shadow-editorial ${heightClass}`}
    >
      <MapContainer
        center={center}
        zoom={5}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        <MapSizeSync trigger={revealTick} />

        {points.length > 1 && (
          <Polyline
            positions={points}
            pathOptions={{
              color: '#A8324A',
              weight: 2.2,
              opacity: 0.6,
              dashArray: '6 8',
            }}
          />
        )}

        {locations.map((loc, index) => (
          <Marker
            key={loc.id}
            position={[loc.latitude, loc.longitude]}
            icon={createPinIcon(
              String(index + 1),
              loc.id === selectedId ? '#A8324A' : '#30213F'
            )}
            eventHandlers={{
              click: () => onSelect?.(loc),
            }}
          >
            <Popup>
              <div className="min-w-[180px] p-1">
                <span className="inline-block rounded-full bg-[#E8DDF2] px-2 py-0.5 text-[10px] font-semibold text-[#30213F]">
                  {loc.location_type}
                </span>
                <p className="mt-1 font-serif text-sm font-semibold text-[#21172F]">
                  {loc.place_name}
                </p>
                <p className="text-xs text-[#30213F]/70">
                  {loc.city}, {loc.country}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#A8324A]">
                  {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </motion.div>
  );
};
