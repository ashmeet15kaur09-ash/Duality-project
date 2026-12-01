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
        <h1 className="font-serif text-3xl font-semibold text-[#191923]">
          Connection not found
        </h1>
        <p className="text-sm text-[#777783]">
          This crossing analysis does not exist or belongs to another account.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/dashboard">
            <Button variant="outline">Dashboard</Button>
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
            <Button variant="outline" size="sm" onClick={handleShare}>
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

        {/* Hero Reveal Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-[#E63950]/20 bg-gradient-to-br from-[#191923] via-[#231924] to-[#341621] p-7 sm:p-10 text-[#FFFDFD] shadow-editorial"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#E63950]/20 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="crimson">
                  {connection.is_demo
                    ? 'Fictional Demo Sample Data'
                    : 'Calculated Crossing Report'}
                </Badge>
                <span className="text-xs text-[#FCE8ED]/75">
                  {connection.person_a_name} &amp; {connection.person_b_name}
                </span>
              </div>

              <h1 className="mt-4 font-serif text-3xl sm:text-5xl font-semibold leading-tight">
                We found{' '}
                <span className="text-[#E63950]">
                  <AnimatedCounter target={liveCrossings.length} />
                </span>{' '}
                possible crossing{liveCrossings.length === 1 ? '' : 's'}.
              </h1>

              <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#FCE8ED]/80">
                {liveCrossings.length > 0
                  ? 'You may have been closer than you think. Select any crossing below to pull the red thread across the map and timeline.'
                  : 'No overlapping paths were detected at this distance radius. Try expanding the proximity sensitivity on the right.'}
              </p>
            </div>

            {/* Live Sensitivity Switcher */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FCE8ED]/80">
                <Sliders className="h-3.5 w-3.5 text-[#E63950]" />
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
                            ? 'bg-[#E63950] text-white shadow-sm'
                            : 'bg-white/10 text-[#FCE8ED]/80 hover:bg-white/20'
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
          {/* Crossing Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#191923]">
                Discovered Crossings
              </h2>
              <span className="text-xs text-[#777783]">
                Radius: {PROXIMITY_PRESETS[sensitivity].shortLabel}
              </span>
            </div>

            {liveCrossings.length === 0 ? (
              <Card className="p-8 text-center space-y-3">
                <MapPin className="mx-auto h-8 w-8 text-[#C91F3D]" />
                <h3 className="font-serif text-xl font-semibold text-[#191923]">
                  No crossings within {PROXIMITY_PRESETS[sensitivity].shortLabel}
                </h3>
                <p className="text-xs text-[#777783]">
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
                            ? 'border-[#C91F3D] bg-gradient-to-br from-[#FCE8ED]/65 to-[#FFFDFD] shadow-crimson/15'
                            : 'hover:border-[#E63950]/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Badge
                            variant={
                              crossing.crossing_type === 'Strong possibility'
                                ? 'crimson'
                                : crossing.crossing_type === 'Possible crossing'
                                ? 'rose'
                                : 'amber'
                            }
                          >
                            {crossing.crossing_type}
                          </Badge>
                          <span className="font-serif text-lg font-semibold text-[#C91F3D]">
                            {crossing.confidence_score}%
                          </span>
                        </div>

                        <h3 className="mt-3 font-serif text-xl font-semibold text-[#191923]">
                          {crossing.location_a.city}, {crossing.location_a.country}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#C91F3D]">
                          {crossing.headline}
                        </p>

                        <div className="mt-3 space-y-1 text-xs text-[#191923]/85">
                          <p>• {crossing.reason_a}</p>
                          <p>• {crossing.reason_b}</p>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#191923]/[0.03] p-2.5 text-xs">
                          <div className="flex items-center gap-1.5">
                            <Navigation className="h-3.5 w-3.5 text-[#C91F3D]" />
                            <span>
                              Distance:{' '}
                              <strong>{formatDistance(crossing.distance_km)}</strong>
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#C91F3D]" />
                            <span>
                              Overlap:{' '}
                              <strong>
                                {formatOverlapDuration(crossing.overlap_months)}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <p className="mt-2.5 text-[11px] italic text-[#777783]">
                          {crossing.narrative}
                        </p>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Leaflet Map */}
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
