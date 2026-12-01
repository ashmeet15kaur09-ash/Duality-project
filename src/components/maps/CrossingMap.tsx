import React, { useEffect, useMemo } from 'react';
import L from 'leaflet';
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import { ConnectionLocationInput, CrossingResult } from '@/types';
import { formatDateRange, formatDistance, formatOverlapDuration } from '@/lib/utils';
import { parseLocationInterval } from '@/utils/crossingAlgorithm';

function personMarkerIcon(person: 'A' | 'B', isHighlighted: boolean) {
  const bg = person === 'A' ? '#263D32' : '#B68B53';
  const ring = isHighlighted ? '0 0 0 5px rgba(198, 107, 88, 0.35),' : '';
  return L.divIcon({
    className: 'custom-person-pin',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${bg};color:#F5F0E6;font-size:12px;font-weight:700;border:2.5px solid #F5F0E6;box-shadow:${ring}0 6px 14px rgba(48,48,45,0.28);transition:transform 0.2s;">${person}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  });
}

function crossingNodeIcon(isSelected: boolean) {
  const size = isSelected ? 34 : 26;
  return L.divIcon({
    className: 'custom-crossing-pin',
    html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;">
      <span style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(198,107,88,0.28);animation:ping 2.2s cubic-bezier(0,0,0.2,1) infinite;"></span>
      <span style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:#C66B58;color:#F5F0E6;font-size:12px;font-weight:700;border:2.5px solid #F5F0E6;box-shadow:0 6px 18px rgba(198,107,88,0.45);">✦</span>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const MapCameraController: React.FC<{
  allPoints: [number, number][];
  selectedCrossing: CrossingResult | null;
}> = ({ allPoints, selectedCrossing }) => {
  const map = useMap();

  useEffect(() => {
    if (selectedCrossing) {
      const bounds = L.latLngBounds([
        [selectedCrossing.location_a.latitude, selectedCrossing.location_a.longitude],
        [selectedCrossing.location_b.latitude, selectedCrossing.location_b.longitude],
      ]);
      map.flyToBounds(bounds, { padding: [90, 90], maxZoom: 13, duration: 0.9 });
      return;
    }

    if (allPoints.length > 0) {
      const bounds = L.latLngBounds(allPoints);
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 12 });
    }
  }, [map, selectedCrossing, allPoints]);

  return null;
};

function locationMatchesYear(
  loc: ConnectionLocationInput,
  activeYear: number | null
): boolean {
  if (activeYear === null) return true;
  const interval = parseLocationInterval(
    loc.start_date,
    loc.end_date,
    loc.is_ongoing
  );
  const startYear = new Date(interval.startMs).getUTCFullYear();
  const endYear = new Date(interval.endMs).getUTCFullYear();
  return activeYear >= startYear && activeYear <= endYear;
}

interface CrossingMapProps {
  personAName: string;
  personBName: string;
  locationsA: ConnectionLocationInput[];
  locationsB: ConnectionLocationInput[];
  crossings: CrossingResult[];
  selectedCrossingId: string | null;
  onSelectCrossing: (crossingId: string | null) => void;
  activeYear: number | null;
  onChangeYear: (year: number | null) => void;
  availableYears: number[];
}

export const CrossingMap: React.FC<CrossingMapProps> = ({
  personAName,
  personBName,
  locationsA,
  locationsB,
  crossings,
  selectedCrossingId,
  onSelectCrossing,
  activeYear,
  onChangeYear,
  availableYears,
}) => {
  const visibleA = useMemo(
    () => locationsA.filter((l) => locationMatchesYear(l, activeYear)),
    [locationsA, activeYear]
  );
  const visibleB = useMemo(
    () => locationsB.filter((l) => locationMatchesYear(l, activeYear)),
    [locationsB, activeYear]
  );

  const visibleCrossings = useMemo(() => {
    if (activeYear === null) return crossings;
    return crossings.filter(
      (c) =>
        locationMatchesYear(c.location_a, activeYear) &&
        locationMatchesYear(c.location_b, activeYear)
    );
  }, [crossings, activeYear]);

  const selectedCrossing = useMemo(
    () => crossings.find((c) => c.id === selectedCrossingId) || null,
    [crossings, selectedCrossingId]
  );

  const allPoints = useMemo<[number, number][]>(
    () => [
      ...locationsA.map((l) => [l.latitude, l.longitude] as [number, number]),
      ...locationsB.map((l) => [l.latitude, l.longitude] as [number, number]),
    ],
    [locationsA, locationsB]
  );

  const center: [number, number] = allPoints[0] || [28.6139, 77.209];

  return (
    <div className="space-y-3">
      {/* Year Scrubber Control */}
      {availableYears.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9CBB7] bg-[#EDE4D5]/75 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#B68B53]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#263D32]">
              Map Timeline Filter
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeYear(null)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                activeYear === null
                  ? 'bg-[#263D32] text-[#F5F0E6]'
                  : 'bg-[#F5F0E6] text-[#6E6A60] border border-[#D9CBB7] hover:text-[#263D32]'
              }`}
            >
              All Years
            </button>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => onChangeYear(yr)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  activeYear === yr
                    ? 'bg-[#263D32] text-[#F5F0E6] shadow-sm'
                    : 'bg-[#F5F0E6] text-[#6E6A60] border border-[#D9CBB7] hover:bg-[#DCE4D8] hover:text-[#263D32]'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Map Canvas */}
      <div className="map-journal-tiles relative h-[430px] sm:h-[500px] w-full overflow-hidden rounded-3xl border border-[#D9CBB7] shadow-editorial">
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

          <MapCameraController
            allPoints={allPoints}
            selectedCrossing={selectedCrossing}
          />

          {/* Muted Terracotta Thread connections */}
          {visibleCrossings.map((c) => {
            const isSel = c.id === selectedCrossingId;
            return (
              <React.Fragment key={`thread-${c.id}`}>
                <Polyline
                  positions={[
                    [c.location_a.latitude, c.location_a.longitude],
                    [c.location_b.latitude, c.location_b.longitude],
                  ]}
                  pathOptions={{
                    color: '#C66B58',
                    weight: isSel ? 4 : 2.5,
                    opacity: isSel ? 0.95 : 0.72,
                    dashArray: '8 10',
                    className: 'animated-thread-path',
                  }}
                />
                {isSel && (
                  <Circle
                    center={[c.midpoint.latitude, c.midpoint.longitude]}
                    radius={Math.max(250, c.distance_km * 650)}
                    pathOptions={{
                      color: '#C66B58',
                      fillColor: '#B68B53',
                      fillOpacity: 0.12,
                      weight: 1.5,
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}

          {/* Person A markers (Forest Green) */}
          {visibleA.map((loc) => {
            const isHighlighted =
              selectedCrossing?.location_a_id === loc.id;
            return (
              <Marker
                key={`A-${loc.id}`}
                position={[loc.latitude, loc.longitude]}
                icon={personMarkerIcon('A', isHighlighted)}
              >
                <Popup>
                  <div className="min-w-[190px] p-1">
                    <span className="inline-block rounded-full bg-[#263D32] px-2 py-0.5 text-[10px] font-semibold text-[#F5F0E6]">
                      {personAName} · {loc.location_type}
                    </span>
                    <p className="mt-1.5 font-serif text-sm font-semibold text-[#263D32]">
                      {loc.place_name}
                    </p>
                    <p className="text-xs text-[#6E6A60]">
                      {loc.city}, {loc.country}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#30302D]">
                      {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                    </p>
                    {loc.description && (
                      <p className="mt-1 text-[11px] italic text-[#6E6A60]">
                        {loc.description}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Person B markers (Antique Gold) */}
          {visibleB.map((loc) => {
            const isHighlighted =
              selectedCrossing?.location_b_id === loc.id;
            return (
              <Marker
                key={`B-${loc.id}`}
                position={[loc.latitude, loc.longitude]}
                icon={personMarkerIcon('B', isHighlighted)}
              >
                <Popup>
                  <div className="min-w-[190px] p-1">
                    <span className="inline-block rounded-full bg-[#B68B53] px-2 py-0.5 text-[10px] font-semibold text-[#F5F0E6]">
                      {personBName} · {loc.location_type}
                    </span>
                    <p className="mt-1.5 font-serif text-sm font-semibold text-[#263D32]">
                      {loc.place_name}
                    </p>
                    <p className="text-xs text-[#6E6A60]">
                      {loc.city}, {loc.country}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#30302D]">
                      {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                    </p>
                    {loc.description && (
                      <p className="mt-1 text-[11px] italic text-[#6E6A60]">
                        {loc.description}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Crossing Midpoint Markers (Terracotta) */}
          {visibleCrossings.map((c) => (
            <Marker
              key={`cross-${c.id}`}
              position={[c.midpoint.latitude, c.midpoint.longitude]}
              icon={crossingNodeIcon(c.id === selectedCrossingId)}
              eventHandlers={{
                click: () => onSelectCrossing(c.id),
              }}
            >
              <Popup>
                <div className="min-w-[215px] p-1">
                  <span className="inline-block rounded-full bg-[#C66B58]/15 px-2 py-0.5 text-[10px] font-semibold text-[#9A4736]">
                    {c.crossing_type} · {c.confidence_score}%
                  </span>
                  <p className="mt-1.5 font-serif text-sm font-semibold text-[#263D32]">
                    {c.location_a.city}
                  </p>
                  <p className="text-xs text-[#6E6A60] mt-0.5">{c.headline}</p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-lg bg-[#EDE4D5] p-2 text-[11px]">
                    <div>
                      <span className="text-[#6E6A60]">Distance</span>
                      <p className="font-semibold text-[#30302D]">
                        {formatDistance(c.distance_km)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#6E6A60]">Overlap</span>
                      <p className="font-semibold text-[#30302D]">
                        {formatOverlapDuration(c.overlap_months)}
                      </p>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Map Legend Overlay */}
        <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] rounded-2xl border border-[#D9CBB7] bg-[#F5F0E6]/95 px-3.5 py-2.5 text-xs shadow-md backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#30302D]">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#263D32] text-[9px] font-bold text-[#F5F0E6]">
                A
              </span>
              {personAName}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#30302D]">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#B68B53] text-[9px] font-bold text-[#F5F0E6]">
                B
              </span>
              {personBName}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#9A4736]">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#C66B58] text-[9px] text-[#F5F0E6]">
                ✦
              </span>
              Possible Crossing
            </span>
          </div>
        </div>

        {selectedCrossing && (
          <button
            type="button"
            onClick={() => onSelectCrossing(null)}
            className="absolute right-3 top-3 z-[400] rounded-full border border-[#D9CBB7] bg-[#F5F0E6]/95 px-3 py-1.5 text-xs font-medium text-[#263D32] shadow-sm hover:bg-[#DCE4D8] transition"
          >
            Reset Zoom
          </button>
        )}
      </div>
    </div>
  );
};
