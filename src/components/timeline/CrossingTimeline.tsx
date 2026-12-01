import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import {
  ConnectionLocationInput,
  CrossingConfidenceLabel,
  CrossingResult,
} from '@/types';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';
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
  animateReady?: boolean;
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
  animateReady = true,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const shouldConverge = animateReady && (inView || Boolean(prefersReduced));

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
    <motion.div
      ref={sectionRef}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={shouldConverge ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: prefersReduced ? 0.2 : DURATION.base, ease: EASE_EDITORIAL }}
      className="rounded-[2rem] border border-[#C7B5D9] bg-[#FFF9FC] p-6 sm:p-9 shadow-editorial space-y-8"
    >
      {/* Editorial Header & Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
            Parallel Timelines
          </p>
          <h3 className="mt-1.5 font-serif text-3xl font-semibold text-[#21172F]">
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
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  confidenceFilter === label
                    ? 'bg-[#30213F] text-[#FFF9FC]'
                    : 'border border-[#C7B5D9] bg-[#F3EAF7] text-[#30213F]/75 hover:text-[#A8324A]'
                }`}
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>

      {/* Dual Parallel Editorial Tracks */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[660px] space-y-7">
          {/* Person A Track */}
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#30213F]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#30213F] text-[10px] text-[#FFF9FC]">
                A
              </span>
              {personAName}
            </div>
            <div className="grid grid-flow-col auto-cols-[minmax(195px,1fr)] gap-3.5">
              {sortedA.map((loc, idx) => {
                const isLinked = selectedCrossing?.location_a_id === loc.id;
                const matchingCrossing = filteredCrossings.find(
                  (c) => c.location_a_id === loc.id
                );
                return (
                  <motion.button
                    key={loc.id}
                    type="button"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
                    animate={
                      shouldConverge
                        ? {
                            opacity: isLinked || matchingCrossing ? 1 : 0.72,
                            y: isLinked ? 3 : 0,
                          }
                        : { opacity: 0, y: -14 }
                    }
                    transition={{
                      duration: prefersReduced ? 0.2 : 0.5,
                      delay: prefersReduced ? 0 : idx * 0.06,
                      ease: EASE_EDITORIAL,
                    }}
                    onClick={() => matchingCrossing && onSelectCrossing(matchingCrossing.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      isLinked
                        ? 'border-[#A8324A] bg-[#F3EAF7] shadow-sm'
                        : matchingCrossing
                        ? 'border-[#C7B5D9] bg-[#FFF9FC] hover:border-[#A8324A]/60 hover:-translate-y-0.5'
                        : 'border-[#E8DDF2] bg-[#FFF9FC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#A8324A]">
                        {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                      </span>
                      <span className="rounded-full bg-[#E8DDF2] px-2 py-0.5 text-[10px] font-medium text-[#30213F]">
                        {loc.location_type}
                      </span>
                    </div>
                    <p className="mt-2 truncate font-serif text-base font-semibold text-[#21172F]">
                      {loc.place_name}
                    </p>
                    <p className="truncate text-xs text-[#30213F]/65">
                      {loc.city}, {loc.country}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Center Convergence Axis with Curving Heart Intersection & Large Years */}
          <div className="relative py-6">
            <div className="relative mb-5">
              <AnimatePresence mode="wait">
                {selectedCrossing && (
                  <motion.div
                    key={`callout-${selectedCrossing.id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.4 }}
                    className="mx-auto mb-2 w-fit rounded-2xl border border-[#C7B5D9] bg-[#FFF9FC] px-4 py-2 text-center shadow-sm"
                  >
                    <p className="text-xs font-semibold text-[#A8324A]">
                      ♥ {selectedCrossing.overlap_start}
                      {selectedCrossing.overlap_end &&
                      selectedCrossing.overlap_end !== selectedCrossing.overlap_start
                        ? ` – ${selectedCrossing.overlap_end}`
                        : ''}
                    </p>
                    <p className="text-[11px] text-[#30213F]/75">
                      A shared moment · {selectedCrossing.location_a.city}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <svg
                viewBox="0 0 800 84"
                preserveAspectRatio="none"
                className="h-20 w-full overflow-visible"
                aria-hidden="true"
              >
                <motion.path
                  d="M 0 14 L 240 14 C 320 14, 355 42, 400 42 C 445 42, 480 70, 560 70 L 800 70"
                  fill="none"
                  stroke="#30213F"
                  strokeWidth="1.8"
                  strokeOpacity="0.55"
                  pathLength={1}
                  strokeDasharray="1"
                  initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                  animate={shouldConverge ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                  transition={{ duration: prefersReduced ? 0 : 1.0, ease: EASE_EDITORIAL }}
                />
                <motion.path
                  d="M 0 70 L 240 70 C 320 70, 355 42, 400 42 C 445 42, 480 14, 560 14 L 800 14"
                  fill="none"
                  stroke="#C86B7E"
                  strokeWidth="2.2"
                  pathLength={1}
                  strokeDasharray="1"
                  initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                  animate={shouldConverge ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                  transition={{
                    duration: prefersReduced ? 0 : 1.0,
                    ease: EASE_EDITORIAL,
                    delay: prefersReduced ? 0 : 0.1,
                  }}
                />
                <circle cx="400" cy="42" r="14" fill="#E8BFCB" opacity="0.45" />
                <circle
                  cx="400"
                  cy="42"
                  r="8"
                  fill="#A8324A"
                  stroke="#FFF9FC"
                  strokeWidth="2.2"
                />
              </svg>
            </div>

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
                    className={`relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-serif text-sm font-semibold transition ${
                      isSelectedYear
                        ? 'bg-[#A8324A] text-[#FFF9FC] shadow-cherry'
                        : hasCrossingInYear
                        ? 'border border-[#A8324A]/60 bg-[#F3EAF7] text-[#A8324A]'
                        : 'border border-[#C7B5D9] bg-[#FFF9FC] text-[#30213F]/65'
                    }`}
                  >
                    {hasCrossingInYear && !isSelectedYear && (
                      <span className="h-2 w-2 rounded-full bg-[#A8324A] crossing-pulse-node" />
                    )}
                    <span>{yr}</span>
                  </button>
                );
              })}
            </div>

            {filteredCrossings.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                {filteredCrossings.map((c) => {
                  const isSel = c.id === selectedCrossingId;
                  return (
                    <motion.button
                      key={c.id}
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelectCrossing(c.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                        isSel
                          ? 'border-[#A8324A] bg-[#A8324A] text-[#FFF9FC] shadow-cherry crossing-pulse-node'
                          : 'border-[#C86B7E]/45 bg-[#E8BFCB]/40 text-[#30213F] hover:border-[#A8324A] hover:bg-[#E8BFCB]/70'
                      }`}
                    >
                      <Sparkles
                        className={`h-3.5 w-3.5 ${
                          isSel ? 'text-[#FFF9FC]' : 'text-[#A8324A]'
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
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A8324A]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C86B7E] text-[10px] text-[#FFF9FC]">
                B
              </span>
              {personBName}
            </div>
            <div className="grid grid-flow-col auto-cols-[minmax(195px,1fr)] gap-3.5">
              {sortedB.map((loc, idx) => {
                const isLinked = selectedCrossing?.location_b_id === loc.id;
                const matchingCrossing = filteredCrossings.find(
                  (c) => c.location_b_id === loc.id
                );
                return (
                  <motion.button
                    key={loc.id}
                    type="button"
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                    animate={
                      shouldConverge
                        ? {
                            opacity: isLinked || matchingCrossing ? 1 : 0.72,
                            y: isLinked ? -3 : 0,
                          }
                        : { opacity: 0, y: 14 }
                    }
                    transition={{
                      duration: prefersReduced ? 0.2 : 0.5,
                      delay: prefersReduced ? 0 : idx * 0.06,
                      ease: EASE_EDITORIAL,
                    }}
                    onClick={() => matchingCrossing && onSelectCrossing(matchingCrossing.id)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      isLinked
                        ? 'border-[#A8324A] bg-[#F3EAF7] shadow-sm'
                        : matchingCrossing
                        ? 'border-[#C7B5D9] bg-[#FFF9FC] hover:border-[#A8324A]/60 hover:-translate-y-0.5'
                        : 'border-[#E8DDF2] bg-[#FFF9FC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#C86B7E]">
                        {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                      </span>
                      <span className="rounded-full bg-[#E8BFCB]/45 px-2 py-0.5 text-[10px] font-medium text-[#A8324A]">
                        {loc.location_type}
                      </span>
                    </div>
                    <p className="mt-2 truncate font-serif text-base font-semibold text-[#21172F]">
                      {loc.place_name}
                    </p>
                    <p className="truncate text-xs text-[#30213F]/65">
                      {loc.city}, {loc.country}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Crossing Summary Bar */}
      <AnimatePresence mode="wait">
        {selectedCrossing && (
          <motion.div
            key={selectedCrossing.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
            className="flex flex-col gap-2 rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7] p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="cherry">{selectedCrossing.crossing_type}</Badge>
                <span className="text-xs font-medium text-[#30213F]">
                  {formatOverlapDuration(selectedCrossing.overlap_months)} overlap ·{' '}
                  {formatDistance(selectedCrossing.distance_km)} apart
                </span>
              </div>
              <p className="mt-2 font-serif text-lg font-semibold text-[#21172F]">
                {selectedCrossing.location_a.place_name} ↔{' '}
                {selectedCrossing.location_b.place_name}
              </p>
              <p className="text-xs text-[#30213F]/75">{selectedCrossing.narrative}</p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[11px] uppercase tracking-wider text-[#30213F]/65">
                Confidence
              </span>
              <p className="font-serif text-3xl font-semibold text-[#A8324A]">
                {selectedCrossing.confidence_score}%
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
