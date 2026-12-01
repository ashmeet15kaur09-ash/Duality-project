import React, { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';
import { formatDateRange, formatDistance, formatOverlapDuration } from '@/lib/utils';
import { parseLocationInterval } from '@/utils/crossingAlgorithm';

function personMarkerIcon(person: 'A' | 'B', isHighlighted: boolean) {
  const bg = person === 'A' ? '#30213F' : '#C86B7E';
  const glow = isHighlighted
    ? 'drop-shadow(0 0 10px rgba(168,50,74,0.65))'
    : 'drop-shadow(0 6px 12px rgba(33,23,47,0.3))';
  return L.divIcon({
    className: 'custom-person-pin',
    html: `<div class="pin-drop-wrapper" style="width:32px;height:40px;align-items:flex-end;">
      <span class="pin-ripple-ring" style="top:24px;left:4px;right:4px;bottom:-4px;"></span>
      <span class="pin-ripple-ring pin-ripple-ring-delayed" style="top:24px;left:4px;right:4px;bottom:-4px;"></span>
      <span class="pin-ripple-ring pin-ripple-ring-3" style="top:24px;left:4px;right:4px;bottom:-4px;"></span>
      <div style="position:relative;width:32px;height:40px;display:flex;align-items:flex-start;justify-content:center;">
        <svg viewBox="0 0 32 40" width="32" height="40" style="filter:${glow};">
          <path d="M16 1C8.3 1 2 7.3 2 15c0 10.2 14 24 14 24s14-13.8 14-24C30 7.3 23.7 1 16 1z" fill="${bg}" stroke="#FFF9FC" stroke-width="2"/>
        </svg>
        <span style="position:absolute;top:6px;left:0;right:0;text-align:center;color:#FFF9FC;font-size:11px;font-weight:700;">${person}</span>
      </div>
    </div>`,
    iconSize: [32, 40],
    iconAnchor: [16, 39],
    popupAnchor: [0, -36],
  });
}

function crossingNodeIcon(isSelected: boolean) {
  const w = isSelected ? 38 : 30;
  const h = isSelected ? 46 : 38;
  return L.divIcon({
    className: 'custom-crossing-pin',
    html: `<div class="pin-drop-wrapper" style="width:${w}px;height:${h}px;align-items:flex-end;">
      <span class="pin-ripple-ring" style="top:${h - 14}px;left:4px;right:4px;bottom:-4px;"></span>
      <span class="pin-ripple-ring pin-ripple-ring-delayed" style="top:${h - 14}px;left:4px;right:4px;bottom:-4px;"></span>
      <span class="pin-ripple-ring pin-ripple-ring-3" style="top:${h - 14}px;left:4px;right:4px;bottom:-4px;"></span>
      <div style="position:relative;width:${w}px;height:${h}px;display:flex;align-items:flex-start;justify-content:center;">
        <svg viewBox="0 0 32 40" width="${w}" height="${h}" style="filter:drop-shadow(0 0 14px rgba(168,50,74,0.65));">
          <path d="M16 1C8.3 1 2 7.3 2 15c0 10.2 14 24 14 24s14-13.8 14-24C30 7.3 23.7 1 16 1z" fill="#A8324A" stroke="#FFF9FC" stroke-width="2"/>
        </svg>
        <span style="position:absolute;top:${isSelected ? 7 : 5}px;left:0;right:0;text-align:center;color:#FFF9FC;font-size:${isSelected ? 13 : 11}px;font-weight:700;">♥</span>
      </div>
    </div>`,
    iconSize: [w, h],
    iconAnchor: [w / 2, h - 1],
    popupAnchor: [0, -(h - 4)],
  });
}

const MapCameraController: React.FC<{
  allPoints: [number, number][];
  selectedCrossing: CrossingResult | null;
  revealTick: number;
}> = ({ allPoints, selectedCrossing, revealTick }) => {
  const map = useMap();

  useEffect(() => {
    if (revealTick > 0) {
      map.invalidateSize();
    }
  }, [map, revealTick]);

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
  revealReady?: boolean;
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
  revealReady = true,
}) => {
  const prefersReduced = useReducedMotion();
  const [revealTick, setRevealTick] = useState(0);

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
    /* Opacity-only reveal on map wrapper — never apply CSS transforms to Leaflet or its ancestors */
    <motion.div
      initial={{ opacity: 0 }}
      animate={revealReady ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: prefersReduced ? 0.2 : DURATION.base, ease: EASE_EDITORIAL }}
      onAnimationComplete={() => {
        if (revealReady) setRevealTick((t) => t + 1);
      }}
      className="space-y-3 rounded-[2rem] border border-[#C7B5D9] bg-[#F3EAF7]/70 p-3.5 sm:p-4 shadow-editorial"
    >
      {/* Year Scrubber Control */}
      {availableYears.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C7B5D9]/70 bg-[#FFF9FC] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#A8324A]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#30213F]">
              Map Timeline Filter
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeYear(null)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                activeYear === null
                  ? 'bg-[#21172F] text-[#FFF9FC]'
                  : 'bg-[#F3EAF7] text-[#30213F]/75 border border-[#C7B5D9] hover:text-[#A8324A]'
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
                    ? 'bg-[#A8324A] text-[#FFF9FC] shadow-sm'
                    : 'bg-[#F3EAF7] text-[#30213F]/75 border border-[#C7B5D9] hover:bg-[#E8DDF2] hover:text-[#A8324A]'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Map Canvas with Crossing Spotlight */}
      <div
        className={`map-twilight-tiles relative h-[430px] sm:h-[500px] w-full overflow-hidden rounded-3xl border border-[#C7B5D9] ${
          selectedCrossing ? 'map-spotlight-active' : ''
        }`}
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

          <MapCameraController
            allPoints={allPoints}
            selectedCrossing={selectedCrossing}
            revealTick={revealTick}
          />

          {/* Cherry Red Thread Polyline connections */}
          {visibleCrossings.map((c) => {
            const isSel = c.id === selectedCrossingId;
            return (
              <React.Fragment key={`thread-${c.id}`}>
                {isSel && (
                  <Polyline
                    positions={[
                      [c.location_a.latitude, c.location_a.longitude],
                      [c.location_b.latitude, c.location_b.longitude],
                    ]}
                    pathOptions={{
                      color: '#E8BFCB',
                      weight: 9,
                      opacity: 0.35,
                    }}
                  />
                )}
                <Polyline
                  positions={[
                    [c.location_a.latitude, c.location_a.longitude],
                    [c.location_b.latitude, c.location_b.longitude],
                  ]}
                  pathOptions={{
                    color: isSel ? '#A8324A' : '#C86B7E',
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
                      color: '#A8324A',
                      fillColor: '#E8BFCB',
                      fillOpacity: 0.22,
                      weight: 1.5,
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}

          {/* Person A markers */}
          {visibleA.map((loc) => {
            const isHighlighted = selectedCrossing?.location_a_id === loc.id;
            return (
              <Marker
                key={`A-${loc.id}`}
                position={[loc.latitude, loc.longitude]}
                icon={personMarkerIcon('A', isHighlighted)}
              >
                <Popup>
                  <div className="min-w-[190px] p-1">
                    <span className="inline-block rounded-full bg-[#30213F] px-2 py-0.5 text-[10px] font-semibold text-[#FFF9FC]">
                      {personAName} · {loc.location_type}
                    </span>
                    <p className="mt-1.5 font-serif text-sm font-semibold text-[#21172F]">
                      {loc.place_name}
                    </p>
                    <p className="text-xs text-[#30213F]/70">
                      {loc.city}, {loc.country}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#A8324A]">
                      {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                    </p>
                    {loc.description && (
                      <p className="mt-1 text-[11px] italic text-[#30213F]/70">
                        {loc.description}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Person B markers */}
          {visibleB.map((loc) => {
            const isHighlighted = selectedCrossing?.location_b_id === loc.id;
            return (
              <Marker
                key={`B-${loc.id}`}
                position={[loc.latitude, loc.longitude]}
                icon={personMarkerIcon('B', isHighlighted)}
              >
                <Popup>
                  <div className="min-w-[190px] p-1">
                    <span className="inline-block rounded-full bg-[#C86B7E] px-2 py-0.5 text-[10px] font-semibold text-[#FFF9FC]">
                      {personBName} · {loc.location_type}
                    </span>
                    <p className="mt-1.5 font-serif text-sm font-semibold text-[#21172F]">
                      {loc.place_name}
                    </p>
                    <p className="text-xs text-[#30213F]/70">
                      {loc.city}, {loc.country}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#A8324A]">
                      {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                    </p>
                    {loc.description && (
                      <p className="mt-1 text-[11px] italic text-[#30213F]/70">
                        {loc.description}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Crossing Midpoint Markers */}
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
                  <span className="inline-block rounded-full bg-[#E8BFCB]/60 px-2 py-0.5 text-[10px] font-semibold text-[#A8324A]">
                    {c.crossing_type} · {c.confidence_score}%
                  </span>
                  <p className="mt-1.5 font-serif text-sm font-semibold text-[#21172F]">
                    {c.location_a.city}
                  </p>
                  <p className="text-xs text-[#30213F]/70 mt-0.5">{c.headline}</p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-lg bg-[#F3EAF7] p-2 text-[11px]">
                    <div>
                      <span className="text-[#30213F]/70">Distance</span>
                      <p className="font-semibold text-[#21172F]">
                        {formatDistance(c.distance_km)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#30213F]/70">Overlap</span>
                      <p className="font-semibold text-[#21172F]">
                        {formatOverlapDuration(c.overlap_months)}
                      </p>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Floating Map Legend */}
        <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] rounded-2xl border border-[#C7B5D9] bg-[#FFF9FC]/92 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#21172F]">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#30213F] text-[9px] font-bold text-[#FFF9FC]">
                A
              </span>
              {personAName}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#21172F]">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#C86B7E] text-[9px] font-bold text-[#FFF9FC]">
                B
              </span>
              {personBName}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#A8324A]">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#A8324A] text-[9px] text-[#FFF9FC]">
                ♥
              </span>
              Possible Crossing
            </span>
          </div>
        </div>

        <AnimatePresence>
          {selectedCrossing && (
            <motion.div
              key={selectedCrossing.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-none absolute left-14 top-3 z-[400] max-w-[calc(100%-11rem)] sm:max-w-[260px] rounded-2xl border border-[#C86B7E]/45 bg-[#21172F]/90 px-3 py-2 text-xs text-[#FFF9FC] shadow-midnight backdrop-blur-md"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E8BFCB]">
                {selectedCrossing.location_a.city} · {selectedCrossing.overlap_start}
              </p>
              <p className="mt-0.5 font-serif text-sm font-medium text-[#FFF9FC]">
                {formatDistance(selectedCrossing.distance_km)} apart ·{' '}
                {formatOverlapDuration(selectedCrossing.overlap_months)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {selectedCrossing && (
          <button
            type="button"
            onClick={() => onSelectCrossing(null)}
            className="absolute right-3 top-3 z-[400] rounded-full border border-[#C7B5D9] bg-[#FFF9FC]/95 px-3.5 py-1.5 text-xs font-medium text-[#30213F] shadow-sm hover:bg-[#E8DDF2] hover:text-[#A8324A] transition"
          >
            Reset Zoom
          </button>
        )}
      </div>
    </motion.div>
  );
};
