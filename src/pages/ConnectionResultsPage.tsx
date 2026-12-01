import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
import { formatDistance, formatOverlapDuration } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, Card, Skeleton } from '@/components/ui/Card';
import { CrossingMap } from '@/components/maps/CrossingMap';
import { CrossingTimeline } from '@/components/timeline/CrossingTimeline';
import {
  AnimatedCounter,
  RevealOverlay,
} from '@/components/crossing/RevealAnimation';

export const ConnectionResultsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const effectiveId =
    id || (location.pathname.endsWith('/results/demo') ? 'demo' : undefined);
  const navigate = useNavigate();
  const { user, isDemoMode, enterDemoMode } = useAuth();
  const { toast } = useToast();

  const shouldAutoReveal =
    Boolean((location.state as { reveal?: boolean } | null)?.reveal) ||
    effectiveId === 'demo';

  const [connection, setConnection] = useState<ConnectionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOverlay, setShowOverlay] = useState(shouldAutoReveal);

  // Live sensitivity & selection sync between Map, Cards, and Timeline
  const [sensitivity, setSensitivity] =
    useState<ProximityPreset>('neighborhood');
  const [selectedCrossingId, setSelectedCrossingId] = useState<string | null>(
    null
  );
  const [activeYear, setActiveYear] = useState<number | null>(null);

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

  // Recalculate crossings live whenever sensitivity changes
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

  // Keep selectedCrossingId valid when sensitivity changes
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
        <Skeleton className="h-32" />
        <Skeleton className="h-[460px]" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!connection) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#263D32]">
          Connection not found
        </h1>
        <p className="text-sm text-[#6E6A60]">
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

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <RevealOverlay
            personAName={connection.person_a_name}
            personBName={connection.person_b_name}
            onComplete={() => setShowOverlay(false)}
          />
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Top Navigation & Actions */}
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

        {/* Dramatic Deep-Forest Hero Reveal Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-[#263D32] bg-[#263D32] p-7 sm:p-10 text-[#F5F0E6] shadow-editorial"
        >
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <svg viewBox="0 0 1000 220" className="h-full w-full" preserveAspectRatio="none">
              <path
                d="M -20 150 C 260 40, 520 200, 1020 70"
                fill="none"
                stroke="#C66B58"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center rounded-full border border-[#B68B53]/50 bg-[#B68B53]/15 px-3 py-1 text-xs font-medium text-[#F5F0E6]">
                  {connection.is_demo
                    ? 'Fictional Demo Sample Data'
                    : 'Calculated Crossing Report'}
                </span>
                <span className="text-xs text-[#D9CBB7]">
                  {connection.person_a_name} &amp; {connection.person_b_name}
                </span>
              </div>

              <h1 className="mt-4 font-serif text-3xl sm:text-5xl font-semibold leading-tight text-[#F5F0E6]">
                We found{' '}
                <span className="text-[#C66B58]">
                  <AnimatedCounter target={liveCrossings.length} />
                </span>{' '}
                possible crossing{liveCrossings.length === 1 ? '' : 's'}.
              </h1>

              <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#DCE4D8]">
                {liveCrossings.length > 0
                  ? 'You may have been closer than you think. Select any crossing below to pull the thread across the map and timeline.'
                  : 'No overlapping paths were detected at this distance radius. Try expanding the proximity sensitivity on the right.'}
              </p>
            </div>

            {/* Live Sensitivity Switcher */}
            <div className="rounded-2xl border border-[#B68B53]/35 bg-[#1D3027] p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B68B53]">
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
                        className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'bg-[#C66B58] text-[#F5F0E6] shadow-sm'
                            : 'bg-[#263D32] text-[#D9CBB7] border border-[#D9CBB7]/20 hover:text-[#F5F0E6]'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Interactive Map + Crossing Cards Split */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Crossing Journal Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#263D32]">
                Discovered Crossings
              </h2>
              <span className="text-xs text-[#6E6A60]">
                Radius: {PROXIMITY_PRESETS[sensitivity].shortLabel}
              </span>
            </div>

            {liveCrossings.length === 0 ? (
              <Card className="p-8 text-center space-y-3">
                <MapPin className="mx-auto h-8 w-8 text-[#B68B53]" />
                <h3 className="font-serif text-xl font-semibold text-[#263D32]">
                  No crossings within {PROXIMITY_PRESETS[sensitivity].shortLabel}
                </h3>
                <p className="text-xs text-[#6E6A60]">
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
              <div className="space-y-3.5 max-h-[550px] overflow-y-auto pr-1">
                {liveCrossings.map((crossing, index) => {
                  const isSelected = crossing.id === selectedCrossingId;
                  return (
                    <motion.div
                      key={crossing.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                    >
                      <Card
                        onClick={() => setSelectedCrossingId(crossing.id)}
                        className={`cursor-pointer p-5 transition ${
                          isSelected
                            ? 'border-[#263D32] bg-[#EDE4D5] shadow-sm'
                            : 'bg-[#EDE4D5]/55 hover:border-[#263D32]/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Badge
                            variant={
                              crossing.crossing_type === 'Strong possibility'
                                ? 'terracotta'
                                : crossing.crossing_type === 'Possible crossing'
                                ? 'sage'
                                : 'gold'
                            }
                          >
                            {crossing.crossing_type}
                          </Badge>
                          <span className="font-serif text-lg font-semibold text-[#263D32]">
                            {crossing.confidence_score}%
                          </span>
                        </div>

                        <h3 className="mt-3 font-serif text-xl font-semibold text-[#263D32]">
                          {crossing.location_a.city}, {crossing.location_a.country}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#C66B58]">
                          {crossing.headline}
                        </p>

                        <div className="mt-3 space-y-1 text-xs text-[#30302D]">
                          <p>• {crossing.reason_a}</p>
                          <p>• {crossing.reason_b}</p>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] p-2.5 text-xs">
                          <div className="flex items-center gap-1.5">
                            <Navigation className="h-3.5 w-3.5 text-[#B68B53]" />
                            <span>
                              Distance:{' '}
                              <strong className="text-[#263D32]">
                                {formatDistance(crossing.distance_km)}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#B68B53]" />
                            <span>
                              Overlap:{' '}
                              <strong className="text-[#263D32]">
                                {formatOverlapDuration(crossing.overlap_months)}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <p className="mt-2.5 text-[11px] italic text-[#6E6A60]">
                          {crossing.narrative}
                        </p>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Archival Map */}
          <div className="lg:col-span-7">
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
            />
          </div>
        </div>

        {/* Synchronized Horizontal Converging Timeline */}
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
        />
      </div>
    </>
  );
};
