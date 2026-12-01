import React, { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, Polyline, TileLayer, useMap } from 'react-leaflet';
import { LifeLocation } from '@/types';
import { formatDateRange } from '@/lib/utils';

function createPinIcon(label: string, color = '#263D32') {
  return L.divIcon({
    className: 'custom-life-pin',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${color};color:#F5F0E6;font-size:11px;font-weight:700;border:2.5px solid #F5F0E6;box-shadow:0 6px 14px rgba(48,48,45,0.28);">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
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
  const points: [number, number][] = locations.map((l) => [l.latitude, l.longitude]);
  const center: [number, number] = points[0] || [28.6139, 77.209];

  return (
    <div
      className={`map-journal-tiles relative w-full overflow-hidden rounded-2xl border border-[#D9CBB7] ${heightClass}`}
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

        {points.length > 1 && (
          <Polyline
            positions={points}
            pathOptions={{
              color: '#263D32',
              weight: 2,
              opacity: 0.55,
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
              loc.id === selectedId ? '#C66B58' : '#263D32'
            )}
            eventHandlers={{
              click: () => onSelect?.(loc),
            }}
          >
            <Popup>
              <div className="min-w-[180px] p-1">
                <span className="inline-block rounded-full bg-[#DCE4D8] px-2 py-0.5 text-[10px] font-semibold text-[#263D32]">
                  {loc.location_type}
                </span>
                <p className="mt-1 font-serif text-sm font-semibold text-[#263D32]">
                  {loc.place_name}
                </p>
                <p className="text-xs text-[#6E6A60]">
                  {loc.city}, {loc.country}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#30302D]">
                  {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
