import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import {
  ConnectionLocationInput,
  CrossingConfidenceLabel,
  CrossingResult,
} from '@/types';
import { formatDateRange, formatDistance, formatOverlapDuration } from '@/lib/utils';
import { parseLocationInterval } from '@/utils/crossingAlgorithm';
import { Badge } from '@/components/ui/Card';

interface CrossingTimelineProps {
  personAName: string;
  personBName: string;
  locationsA: ConnectionLocationInput[];
  locationsB: ConnectionLocationInput[];
  crossings: CrossingResult[];
  selectedCrossingId: string | null;
  onSelectCrossing: (crossingId: string) => void;
  activeYear: number | null;
  onSelectYear: (year: number | null) => void;
}

function getStartYear(loc: ConnectionLocationInput): number {
  const interval = parseLocationInterval(loc.start_date, loc.end_date, loc.is_ongoing);
  return new Date(interval.startMs).getUTCFullYear();
}

function getEndYear(loc: ConnectionLocationInput): number {
  const interval = parseLocationInterval(loc.start_date, loc.end_date, loc.is_ongoing);
  return new Date(interval.endMs).getUTCFullYear();
}

export const CrossingTimeline: React.FC<CrossingTimelineProps> = ({
  personAName,
  personBName,
  locationsA,
  locationsB,
  crossings,
  selectedCrossingId,
  onSelectCrossing,
  activeYear,
  onSelectYear,
}) => {
  const [confidenceFilter, setConfidenceFilter] = useState<
    CrossingConfidenceLabel | 'All'
  >('All');

  const years = useMemo(() => {
    const set = new Set<number>();
    [...locationsA, ...locationsB].forEach((loc) => {
      const s = getStartYear(loc);
      const e = getEndYear(loc);
      for (let y = s; y <= Math.min(e, s + 15); y++) {
        set.add(y);
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [locationsA, locationsB]);

  const filteredCrossings = useMemo(() => {
    if (confidenceFilter === 'All') return crossings;
    return crossings.filter((c) => c.crossing_type === confidenceFilter);
  }, [crossings, confidenceFilter]);

  const sortedA = useMemo(
    () => [...locationsA].sort((a, b) => getStartYear(a) - getStartYear(b)),
    [locationsA]
  );

  const sortedB = useMemo(
    () => [...locationsB].sort((a, b) => getStartYear(a) - getStartYear(b)),
    [locationsB]
  );

  const selectedCrossing = crossings.find((c) => c.id === selectedCrossingId);

  return (
    <div className="rounded-3xl border border-[#D9CBB7] bg-[#F5F0E6] p-5 sm:p-7 shadow-editorial space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B68B53]">
            Converging Timelines
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#263D32]">
            Where your years overlapped
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Strong possibility', 'Possible crossing', 'Nearby paths'] as const).map(
            (label) => (
              <button
                key={label}
                type="button"
                onClick={() => setConfidenceFilter(label)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  confidenceFilter === label
                    ? 'bg-[#263D32] text-[#F5F0E6]'
                    : 'border border-[#D9CBB7] bg-[#EDE4D5]/70 text-[#6E6A60] hover:text-[#263D32]'
                }`}
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>

      {/* Horizontal Year Axis */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[660px] space-y-6">
          {/* Person A Track */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#263D32]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#263D32] text-[10px] text-[#F5F0E6]">
                A
              </span>
              {personAName}
            </div>
            <div className="grid grid-flow-col auto-cols-[minmax(190px,1fr)] gap-3">
              {sortedA.map((loc) => {
                const isLinked = selectedCrossing?.location_a_id === loc.id;
                const matchingCrossing = filteredCrossings.find(
                  (c) => c.location_a_id === loc.id
                );
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => matchingCrossing && onSelectCrossing(matchingCrossing.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      isLinked
                        ? 'border-[#C66B58] bg-[#EDE4D5] shadow-sm'
                        : matchingCrossing
                        ? 'border-[#D9CBB7] bg-[#EDE4D5]/65 hover:border-[#263D32]'
                        : 'border-[#D9CBB7] bg-[#F5F0E6] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#30302D]">
                        {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                      </span>
                      <span className="rounded-full bg-[#DCE4D8] px-2 py-0.5 text-[10px] font-medium text-[#263D32]">
                        {loc.location_type}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-serif text-sm font-semibold text-[#263D32]">
                      {loc.place_name}
                    </p>
                    <p className="truncate text-xs text-[#6E6A60]">
                      {loc.city}, {loc.country}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center Forest-Green & Terracotta Convergence Bar */}
          <div className="relative py-4">
            <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-[#D9CBB7] via-[#263D32] to-[#D9CBB7]" />

            {/* Year Pips (Antique Gold event markers) */}
            <div className="relative flex items-center justify-between gap-2 px-2">
              {years.map((yr) => {
                const hasCrossingInYear = filteredCrossings.some((c) => {
                  const sA = getStartYear(c.location_a);
                  const eA = getEndYear(c.location_a);
                  const sB = getStartYear(c.location_b);
                  const eB = getEndYear(c.location_b);
                  return yr >= Math.max(sA, sB) && yr <= Math.min(eA, eB);
                });

                const isSelectedYear = activeYear === yr;

                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => onSelectYear(isSelectedYear ? null : yr)}
                    className={`relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                      isSelectedYear
                        ? 'bg-[#263D32] text-[#F5F0E6] shadow-forest'
                        : hasCrossingInYear
                        ? 'border border-[#B68B53] bg-[#EDE4D5] text-[#30302D]'
                        : 'border border-[#D9CBB7] bg-[#F5F0E6] text-[#6E6A60]'
                    }`}
                  >
                    {hasCrossingInYear && !isSelectedYear && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#B68B53]" />
                    )}
                    <span>{yr}</span>
                  </button>
                );
              })}
            </div>

            {/* Crossing Convergence Nodes (Muted Terracotta) */}
            {filteredCrossings.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {filteredCrossings.map((c) => {
                  const isSel = c.id === selectedCrossingId;
                  return (
                    <motion.button
                      key={c.id}
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelectCrossing(c.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        isSel
                          ? 'border-[#C66B58] bg-[#C66B58] text-[#F5F0E6] shadow-sm'
                          : 'border-[#C66B58]/40 bg-[#EDE4D5] text-[#30302D] hover:border-[#C66B58] hover:bg-[#C66B58]/15'
                      }`}
                    >
                      <Sparkles
                        className={`h-3.5 w-3.5 ${
                          isSel ? 'text-[#F5F0E6]' : 'text-[#C66B58]'
                        }`}
                      />
                      <span>
                        {c.location_a.city} · {c.overlap_start}
                        {c.overlap_end && c.overlap_end !== c.overlap_start
                          ? `–${c.overlap_end}`
                          : ''}
                      </span>
                      <span className="opacity-75">({formatDistance(c.distance_km)})</span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Person B Track */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A592D]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B68B53] text-[10px] text-[#F5F0E6]">
                B
              </span>
              {personBName}
            </div>
            <div className="grid grid-flow-col auto-cols-[minmax(190px,1fr)] gap-3">
              {sortedB.map((loc) => {
                const isLinked = selectedCrossing?.location_b_id === loc.id;
                const matchingCrossing = filteredCrossings.find(
                  (c) => c.location_b_id === loc.id
                );
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => matchingCrossing && onSelectCrossing(matchingCrossing.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      isLinked
                        ? 'border-[#C66B58] bg-[#EDE4D5] shadow-sm'
                        : matchingCrossing
                        ? 'border-[#D9CBB7] bg-[#EDE4D5]/65 hover:border-[#263D32]'
                        : 'border-[#D9CBB7] bg-[#F5F0E6] opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#30302D]">
                        {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                      </span>
                      <span className="rounded-full bg-[#B68B53]/15 px-2 py-0.5 text-[10px] font-medium text-[#7A592D]">
                        {loc.location_type}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-serif text-sm font-semibold text-[#263D32]">
                      {loc.place_name}
                    </p>
                    <p className="truncate text-xs text-[#6E6A60]">
                      {loc.city}, {loc.country}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Crossing Summary Bar */}
      {selectedCrossing && (
        <div className="flex flex-col gap-2 rounded-2xl border border-[#D9CBB7] bg-[#DCE4D8]/45 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="terracotta">{selectedCrossing.crossing_type}</Badge>
              <span className="text-xs font-medium text-[#30302D]">
                {formatOverlapDuration(selectedCrossing.overlap_months)} overlap ·{' '}
                {formatDistance(selectedCrossing.distance_km)} apart
              </span>
            </div>
            <p className="mt-1.5 font-serif text-base font-semibold text-[#263D32]">
              {selectedCrossing.location_a.place_name} ↔{' '}
              {selectedCrossing.location_b.place_name}
            </p>
            <p className="text-xs text-[#6E6A60]">{selectedCrossing.narrative}</p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-[11px] uppercase tracking-wider text-[#6E6A60]">
              Confidence
            </span>
            <p className="font-serif text-2xl font-semibold text-[#263D32]">
              {selectedCrossing.confidence_score}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
