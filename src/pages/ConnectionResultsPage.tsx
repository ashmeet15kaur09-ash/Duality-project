import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Navigation,
  RefreshCw,
  Share2,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getConnectionById } from '@/services/dataService';
import { buildDemoConnection } from '@/data/demoData';
import { ConnectionRecord, ProximityPreset } from '@/types';
import {
  detectCrossings,
  parseLocationInterval,
  PROXIMITY_PRESETS,
} from '@/utils/crossingAlgorithm';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';
import { formatDistance, formatOverlapDuration } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, Card, Skeleton } from '@/components/ui/Card';
import { CrossingMap } from '@/components/maps/CrossingMap';
import { CrossingTimeline } from '@/components/timeline/CrossingTimeline';
import { RevealOverlay } from '@/components/crossing/RevealAnimation';
import { CountUp, ScrollThread } from '@/components/motion';

export const ConnectionResultsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const effectiveId =
    id || (location.pathname.endsWith('/results/demo') ? 'demo' : undefined);
  const navigate = useNavigate();
  const { user, isDemoMode, enterDemoMode } = useAuth();
  const { toast } = useToast();
  const prefersReduced = useReducedMotion();

  const shouldAutoReveal =
    Boolean((location.state as { reveal?: boolean } | null)?.reveal) ||
    effectiveId === 'demo';

  const [connection, setConnection] = useState<ConnectionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOverlay, setShowOverlay] = useState(shouldAutoReveal);

  // Gate ALL page scroll animations until RevealOverlay has dismissed
  const hasRevealed = !showOverlay;

  const [sensitivity, setSensitivity] =
    useState<ProximityPreset>('neighborhood');
  const [selectedCrossingId, setSelectedCrossingId] = useState<string | null>(
    null
  );
  const [activeYear, setActiveYear] = useState<number | null>(null);

  const cardsListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      if (effectiveId === 'demo') {
        if (!user) enterDemoMode();
        const demoConn = buildDemoConnection();
        if (active) {
          setConnection(demoConn);
          setSensitivity(demoConn.proximity_preset);
          setSelectedCrossingId(demoConn.results[0]?.id || null);
          setLoading(false);
        }
        return;
      }

      if (!user || !effectiveId) {
        if (active) setLoading(false);
        return;
      }

      const found = await getConnectionById(user.id, isDemoMode, effectiveId);
      if (active) {
        setConnection(found);
        if (found) {
          setSensitivity(found.proximity_preset);
          setSelectedCrossingId(found.results[0]?.id || null);
        }
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [effectiveId, user, isDemoMode, enterDemoMode]);

  const liveCrossings = useMemo(() => {
    if (!connection) return [];
    const maxDistanceKm = PROXIMITY_PRESETS[sensitivity].distanceKm;
    return detectCrossings({
      connectionId: connection.id,
      personAName: connection.person_a_name,
      personBName: connection.person_b_name,
      locationsA: connection.locations_a,
      locationsB: connection.locations_b,
      maxDistanceKm,
    });
  }, [connection, sensitivity]);

  useEffect(() => {
    if (liveCrossings.length === 0) {
      setSelectedCrossingId(null);
      return;
    }
    if (!liveCrossings.some((c) => c.id === selectedCrossingId)) {
      setSelectedCrossingId(liveCrossings[0].id);
    }
  }, [liveCrossings, selectedCrossingId]);

  const availableYears = useMemo(() => {
    if (!connection) return [];
    const years = new Set<number>();
    [...connection.locations_a, ...connection.locations_b].forEach((loc) => {
      const interval = parseLocationInterval(
        loc.start_date,
        loc.end_date,
        loc.is_ongoing
      );
      const startY = new Date(interval.startMs).getUTCFullYear();
      const endY = new Date(interval.endMs).getUTCFullYear();
      for (let y = startY; y <= Math.min(endY, startY + 15); y++) {
        years.add(y);
      }
    });
    return Array.from(years).sort((a, b) => a - b);
  }, [connection]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: 'Results link copied',
      description: 'Anyone with access can view this connection view.',
      variant: 'success',
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
        <Skeleton className="h-36" />
        <Skeleton className="h-[480px]" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!connection) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#21172F]">
          Connection not found
        </h1>
        <p className="text-sm text-[#30213F]/70">
          This crossing analysis does not exist or belongs to another account.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/dashboard">
            <Button variant="secondary">Dashboard</Button>
          </Link>
          <Link to="/results/demo">
            <Button>View Demo Crossings</Button>
          </Link>
        </div>
      </div>
    );
  }

  const samplePlaces = liveCrossings
    .slice(0, 3)
    .map((c) => `${c.location_a.city} · ${c.overlap_start}`);

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <RevealOverlay
            personAName={connection.person_a_name}
            personBName={connection.person_b_name}
            crossingCount={liveCrossings.length}
            samplePlaces={samplePlaces}
            onComplete={() => setShowOverlay(false)}
          />
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(user ? '/dashboard' : '/')}
          >
            <ArrowLeft className="h-4 w-4" />
            {user ? 'Back to Dashboard' : 'Back to Home'}
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowOverlay(true)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replay Reveal
            </Button>
            <Button variant="secondary" size="sm" onClick={handleShare}>
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
            <Link to="/connect">
              <Button size="sm">
                <Sparkles className="h-3.5 w-3.5" />
                Compare Someone Else
              </Button>
            </Link>
          </div>
        </div>

        {/* Dramatic Midnight Plum / Deep Midnight Purple Reveal Banner */}
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={hasRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: prefersReduced ? 0.2 : DURATION.base, ease: EASE_EDITORIAL }}
          className="relative overflow-hidden rounded-[2.25rem] border border-[#30213F] bg-twilight p-7 sm:p-11 text-[#FFF9FC] shadow-midnight"
        >
          <div className="pointer-events-none absolute inset-0 opacity-35">
            <svg viewBox="0 0 1000 220" className="h-full w-full" preserveAspectRatio="none">
              <path
                d="M -20 155 C 260 35, 540 205, 1020 65"
                fill="none"
                stroke="#C86B7E"
                strokeWidth="2.6"
              />
            </svg>
          </div>

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-full border border-[#C86B7E]/45 bg-[#A8324A]/30 px-3.5 py-1 text-xs font-medium text-[#FFF9FC]">
                  {connection.is_demo
                    ? 'Fictional Demo Sample Data'
                    : 'Calculated Crossing Story'}
                </span>
                <span className="text-xs text-[#E8DDF2]/80">
                  {connection.person_a_name} &amp; {connection.person_b_name}
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight text-[#FFF9FC]">
                We found{' '}
                <span className="text-[#E8BFCB]">
                  <CountUp value={liveCrossings.length} enabled={hasRevealed} />
                </span>{' '}
                possible crossing{liveCrossings.length === 1 ? '' : 's'}.
              </h1>

              <p className="max-w-2xl text-sm sm:text-base text-[#E8DDF2]/85">
                {liveCrossings.length > 0
                  ? `${liveCrossings.length} ${
                      liveCrossings.length === 1 ? 'moment' : 'moments'
                    }. 2 lives. 1 invisible connection. Select any story below to trace it on the map and timeline.`
                  : 'No overlapping paths were detected at this distance radius. Try expanding the proximity sensitivity on the right.'}
              </p>
            </div>

            {/* Live Sensitivity Switcher fades in after reveal */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={hasRevealed ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: prefersReduced ? 0.2 : DURATION.base, delay: 0.15 }}
              className="rounded-2xl border border-[#C7B5D9]/25 bg-[#21172F]/80 p-3.5 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#E8BFCB]">
                <Sliders className="h-3.5 w-3.5" />
                Proximity Radius
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(PROXIMITY_PRESETS) as ProximityPreset[]).map(
                  (key) => {
                    const preset = PROXIMITY_PRESETS[key];
                    const active = sensitivity === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSensitivity(key)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'bg-[#A8324A] text-[#FFF9FC] shadow-sm'
                            : 'bg-[#30213F] text-[#E8DDF2]/80 border border-[#C7B5D9]/20 hover:text-[#FFF9FC]'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  }
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Interactive Map Section (opacity-only reveal, gated on hasRevealed) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
                Interactive Atlas
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-[#21172F]">
                Two journeys on one map
              </h2>
            </div>
            <span className="text-xs text-[#30213F]/70">
              Radius: {PROXIMITY_PRESETS[sensitivity].label}
            </span>
          </div>

          <CrossingMap
            personAName={connection.person_a_name}
            personBName={connection.person_b_name}
            locationsA={connection.locations_a}
            locationsB={connection.locations_b}
            crossings={liveCrossings}
            selectedCrossingId={selectedCrossingId}
            onSelectCrossing={(cid) => setSelectedCrossingId(cid)}
            activeYear={activeYear}
            onChangeYear={setActiveYear}
            availableYears={availableYears}
            revealReady={hasRevealed}
          />
        </section>

        {/* Editorial Story Cards with Alternating Layouts & Vertical ScrollThread */}
        <section className="space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
              The Moments
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#21172F]">
              Stories hidden in your coordinates
            </h2>
          </div>

          {liveCrossings.length === 0 ? (
            <Card className="p-10 text-center space-y-3">
              <MapPin className="mx-auto h-8 w-8 text-[#A8324A]" />
              <h3 className="font-serif text-2xl font-semibold text-[#21172F]">
                No crossings within {PROXIMITY_PRESETS[sensitivity].shortLabel}
              </h3>
              <p className="text-sm text-[#30213F]/70">
                Two people can still share the same city chapter even if they were a few
                kilometers apart.
              </p>
              {sensitivity !== 'city' && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSensitivity('city')}
                >
                  Expand to Same City (15 km)
                </Button>
              )}
            </Card>
          ) : (
            <div ref={cardsListRef} className="relative space-y-8 pl-6 sm:pl-0">
              {/* Vertical ScrollThread connecting the story cards down the page */}
              {hasRevealed && liveCrossings.length > 1 && (
                <ScrollThread
                  targetRef={cardsListRef}
                  viewBox="0 0 60 600"
                  d="M 30 16 C 14 140, 46 280, 30 420 C 14 500, 38 560, 30 584"
                  className="pointer-events-none absolute -left-2 top-0 bottom-0 w-8 sm:left-1/2 sm:-translate-x-1/2 sm:w-12"
                />
              )}

              <AnimatePresence mode="popLayout">
                {liveCrossings.map((crossing, index) => {
                  const isSelected = crossing.id === selectedCrossingId;
                  const visualFirst = index % 2 === 1;

                  return (
                    <motion.div
                      key={crossing.id}
                      layout={!prefersReduced}
                      initial={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.96, y: 16 }
                      }
                      animate={
                        hasRevealed
                          ? { opacity: 1, scale: 1, y: 0 }
                          : { opacity: 0, scale: 0.96, y: 16 }
                      }
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{
                        duration: prefersReduced ? 0.2 : DURATION.base,
                        ease: EASE_EDITORIAL,
                      }}
                      className="relative z-10"
                    >
                      <Card
                        onClick={() => setSelectedCrossingId(crossing.id)}
                        className={`cursor-pointer overflow-hidden p-6 sm:p-8 transition ${
                          isSelected
                            ? 'border-[#A8324A] bg-gradient-to-br from-[#FFF9FC] via-[#F3EAF7] to-[#E8BFCB]/25'
                            : 'hover:border-[#A8324A]/50'
                        }`}
                      >
                        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                          {/* Story Copy */}
                          <div
                            className={`lg:col-span-7 space-y-4 ${
                              visualFirst ? 'lg:order-2' : 'lg:order-1'
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-2.5">
                              <Badge
                                variant={
                                  crossing.crossing_type === 'Strong possibility'
                                    ? 'cherry'
                                    : crossing.crossing_type === 'Possible crossing'
                                    ? 'rose'
                                    : 'lavender'
                                }
                              >
                                {crossing.crossing_type}
                              </Badge>
                              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#30213F]/70">
                                {crossing.location_a.city.toUpperCase()} ·{' '}
                                {crossing.overlap_start}
                              </span>
                            </div>

                            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#21172F]">
                              At one point, you were only{' '}
                              <span className="italic text-[#A8324A]">
                                {formatDistance(crossing.distance_km)}
                              </span>{' '}
                              apart.
                            </h3>

                            <p className="mt-2 text-sm text-[#30213F]/80">
                              {crossing.headline} {crossing.narrative}
                            </p>

                            {/* Alternating slideFromLeft / slideFromRight Person A & B cards + ♥ badge last */}
                            <div className="relative grid grid-cols-1 items-center gap-3 sm:grid-cols-11 pt-1">
                              <motion.div
                                initial={
                                  prefersReduced
                                    ? { opacity: 0 }
                                    : { opacity: 0, x: -24 }
                                }
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                  duration: prefersReduced ? 0.2 : 0.55,
                                  delay: 0.1,
                                  ease: EASE_EDITORIAL,
                                }}
                                className="sm:col-span-5 rounded-2xl border border-[#C7B5D9]/60 bg-[#F3EAF7]/80 p-3.5 text-xs backdrop-blur-sm"
                              >
                                <span className="font-semibold text-[#30213F]">
                                  {connection.person_a_name}
                                </span>
                                <p className="mt-1 text-[#30213F]/75">
                                  {crossing.reason_a}
                                </p>
                              </motion.div>

                              <motion.div
                                initial={
                                  prefersReduced
                                    ? { opacity: 0 }
                                    : { scale: 0.5, opacity: 0 }
                                }
                                whileInView={{ scale: 1, opacity: 1 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                  duration: prefersReduced ? 0.2 : 0.45,
                                  delay: 0.26,
                                  ease: EASE_EDITORIAL,
                                }}
                                className="sm:col-span-1 flex items-center justify-center"
                              >
                                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8BFCB] bg-[#FFF9FC] text-sm text-[#A8324A] shadow-cherry crossing-pulse-node">
                                  ♥
                                </span>
                              </motion.div>

                              <motion.div
                                initial={
                                  prefersReduced
                                    ? { opacity: 0 }
                                    : { opacity: 0, x: 24 }
                                }
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                  duration: prefersReduced ? 0.2 : 0.55,
                                  delay: 0.16,
                                  ease: EASE_EDITORIAL,
                                }}
                                className="sm:col-span-5 rounded-2xl border border-[#C7B5D9]/60 bg-[#E8BFCB]/30 p-3.5 text-xs backdrop-blur-sm"
                              >
                                <span className="font-semibold text-[#A8324A]">
                                  {connection.person_b_name}
                                </span>
                                <p className="mt-1 text-[#30213F]/75">
                                  {crossing.reason_b}
                                </p>
                              </motion.div>
                            </div>
                          </div>

                          {/* Visual Map Thumbnail & Confidence Card */}
                          <motion.div
                            initial={
                              prefersReduced
                                ? { opacity: 0 }
                                : { opacity: 0, x: visualFirst ? -28 : 28 }
                            }
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                              duration: prefersReduced ? 0.2 : DURATION.base,
                              ease: EASE_EDITORIAL,
                            }}
                            className={`lg:col-span-5 ${
                              visualFirst ? 'lg:order-1' : 'lg:order-2'
                            }`}
                          >
                            <div className="relative overflow-hidden rounded-3xl border border-[#C7B5D9]/50 bg-twilight p-6 text-[#FFF9FC]">
                              <div className="flex items-center justify-between text-xs text-[#C7B5D9]">
                                <span>{crossing.location_a.country}</span>
                                <span className="font-serif text-2xl font-semibold text-[#E8BFCB]">
                                  {crossing.confidence_score}%
                                </span>
                              </div>

                              <svg viewBox="0 0 280 90" className="my-4 w-full overflow-visible">
                                <circle cx="32" cy="60" r="5" fill="#E8DDF2" />
                                <circle cx="248" cy="30" r="5" fill="#E8BFCB" />
                                <motion.path
                                  d="M 32 60 C 95 10, 185 80, 248 30"
                                  fill="none"
                                  stroke="#C86B7E"
                                  strokeWidth="2.5"
                                  pathLength={1}
                                  strokeDasharray="1"
                                  initial={
                                    prefersReduced
                                      ? { strokeDashoffset: 0 }
                                      : { strokeDashoffset: 1 }
                                  }
                                  whileInView={{ strokeDashoffset: 0 }}
                                  viewport={{ once: true }}
                                  transition={{
                                    duration: prefersReduced ? 0 : 0.95,
                                    ease: EASE_EDITORIAL,
                                  }}
                                  style={{ filter: 'drop-shadow(0 0 8px rgba(200,107,126,0.65))' }}
                                />
                                <motion.circle
                                  cx="140"
                                  cy="45"
                                  r="7"
                                  fill="#A8324A"
                                  stroke="#FFF9FC"
                                  strokeWidth="2"
                                  initial={
                                    prefersReduced
                                      ? { scale: 1, opacity: 1 }
                                      : { scale: 0.5, opacity: 0 }
                                  }
                                  whileInView={{ scale: 1, opacity: 1 }}
                                  viewport={{ once: true }}
                                  transition={{
                                    delay: prefersReduced ? 0 : 0.45,
                                    duration: prefersReduced ? 0 : 0.45,
                                    ease: EASE_EDITORIAL,
                                  }}
                                />
                              </svg>

                              <div className="grid grid-cols-2 gap-2 border-t border-[#C7B5D9]/20 pt-3 text-xs">
                                <div className="flex items-center gap-1.5">
                                  <Navigation className="h-3.5 w-3.5 text-[#E8BFCB]" />
                                  <span>{formatDistance(crossing.distance_km)}</span>
                                </div>
                                <div className="flex items-center gap-1.5 justify-end">
                                  <Calendar className="h-3.5 w-3.5 text-[#E8BFCB]" />
                                  <span>
                                    {formatOverlapDuration(crossing.overlap_months)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Synchronized Parallel Editorial Timeline (gated by hasRevealed + useInView 0.4) */}
        <CrossingTimeline
          personAName={connection.person_a_name}
          personBName={connection.person_b_name}
          locationsA={connection.locations_a}
          locationsB={connection.locations_b}
          crossings={liveCrossings}
          selectedCrossingId={selectedCrossingId}
          onSelectCrossing={(cid) => setSelectedCrossingId(cid)}
          activeYear={activeYear}
          onSelectYear={setActiveYear}
          animateReady={hasRevealed}
        />
      </div>
    </>
  );
};
