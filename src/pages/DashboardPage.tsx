import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Copy,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  createUserLocation,
  deleteConnection,
  getUserConnections,
  getUserLocations,
} from '@/services/dataService';
import { ConnectionRecord, LifeLocation } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge, Card, Skeleton } from '@/components/ui/Card';
import {
  LocationFormModal,
  LocationFormValues,
} from '@/components/ui/LocationFormModal';
import {
  CountUp,
  ScrollReveal,
  ScrollThread,
  SplitHeading,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion';
import { STAGGER } from '@/lib/motion';
import { formatDateRange, formatDistance } from '@/lib/utils';

export const DashboardPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [locations, setLocations] = useState<LifeLocation[]>([]);
  const [connections, setConnections] = useState<ConnectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const momentsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      setLoading(true);
      const [locs, conns] = await Promise.all([
        getUserLocations(user.id, isDemoMode),
        getUserConnections(user.id, isDemoMode),
      ]);
      if (active) {
        setLocations(locs);
        setConnections(conns);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, isDemoMode]);

  const allCrossings = connections.flatMap((c) =>
    c.results.map((r) => ({ connection: c, crossing: r }))
  );

  const handleQuickAddLocation = async (values: LocationFormValues) => {
    if (!user) return;
    const created = await createUserLocation(user.id, isDemoMode, values);
    setLocations((prev) => [created, ...prev]);
    toast({
      title: 'Location added',
      description: `${created.place_name} has been pinned to your life path.`,
      variant: 'success',
    });
  };

  const handleDeleteConnection = async (id: string) => {
    if (!user) return;
    await deleteConnection(user.id, isDemoMode, id);
    setConnections((prev) => prev.filter((c) => c.id !== id));
    toast({ title: 'Connection removed', variant: 'info' });
  };

  const handleCopyInvite = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.invite_code);
    toast({
      title: 'Invite code copied',
      description: `Share ${user.invite_code} so someone can trace paths with you.`,
      variant: 'success',
    });
  };

  const firstName = user?.full_name.split(' ')[0] || 'Traveler';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      {/* Large Editorial Welcome Section */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-[#C7B5D9] bg-gradient-to-br from-[#F3EAF7] via-[#E8DDF2]/75 to-[#E8BFCB]/35 p-7 sm:p-11 shadow-editorial">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4 max-w-2xl">
            <ScrollReveal variant="fadeUp">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant={isDemoMode ? 'cherry' : 'lavender'}>
                  {isDemoMode ? 'Demo Story · Sample Data' : `@${user?.username}`}
                </Badge>
                {user?.invite_code && (
                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C7B5D9] bg-[#FFF9FC] px-3 py-1 text-xs font-medium text-[#30213F] hover:border-[#A8324A] transition"
                  >
                    <Copy className="h-3 w-3 text-[#A8324A]" />
                    Invite: {user.invite_code}
                  </button>
                )}
              </div>
            </ScrollReveal>

            <SplitHeading
              as="h1"
              text={`Your story is still unfolding, ${firstName}.`}
              highlightWord="unfolding"
              immediate
              className="text-4xl font-semibold leading-tight text-[#21172F] sm:text-5xl"
            />

            <ScrollReveal variant="fadeUp" delay={0.14}>
              <p className="text-sm sm:text-base text-[#30213F]/75">
                Every chapter you record adds depth to your map. Pin new places or trace
                a thread with someone new.
              </p>
            </ScrollReveal>
          </div>

          <ScrollReveal variant="fadeUp" delay={0.2}>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" onClick={() => setAddModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Location
              </Button>
              <Link to="/connect">
                <Button>
                  <Sparkles className="h-4 w-4" />
                  Discover Crossings
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>

        {/* Large Editorial Typography Stats with CountUp */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <StaggerGroup
            stagger={STAGGER.card}
            className="mt-10 grid grid-cols-1 gap-6 border-t border-[#C7B5D9]/70 pt-8 sm:grid-cols-3"
          >
            <StaggerItem>
              <p className="font-serif text-5xl font-semibold text-[#21172F]">
                <CountUp value={locations.length} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#30213F]/70">
                Locations Recorded
              </p>
            </StaggerItem>
            <StaggerItem>
              <p className="font-serif text-5xl font-semibold text-[#30213F]">
                <CountUp value={connections.length} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#30213F]/70">
                Connections Explored
              </p>
            </StaggerItem>
            <StaggerItem>
              <p className="font-serif text-5xl font-semibold text-[#A8324A]">
                <CountUp value={allCrossings.length} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#A8324A]">
                Crossings Discovered
              </p>
            </StaggerItem>
          </StaggerGroup>
        )}
      </section>

      {/* Section 1: YOUR JOURNEY & Section 2: THE PEOPLE YOU CONNECTED WITH */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* YOUR JOURNEY */}
        <section className="lg:col-span-5 space-y-5">
          <ScrollReveal variant="fadeUp">
            <div className="flex items-end justify-between border-b border-[#E8DDF2] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
                  YOUR JOURNEY
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#21172F]">
                  Recent places
                </h2>
              </div>
              <Link to="/paths">
                <Button variant="ghost" size="sm">
                  View Atlas
                </Button>
              </Link>
            </div>
          </ScrollReveal>

          <Card className="p-6">
            {locations.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#30213F]/70">
                Add your first city, school, or travel memory to start your journey.
              </div>
            ) : (
              <StaggerGroup
                stagger={STAGGER.list}
                className="relative pl-5 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[#C7B5D9]"
              >
                {locations.slice(0, 5).map((loc) => (
                  <StaggerItem key={loc.id} className="relative">
                    <span className="absolute -left-5 top-1.5 h-3 w-3 rounded-full border-2 border-[#FFF9FC] bg-[#A8324A]" />
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-serif text-base font-semibold text-[#21172F]">
                        {loc.place_name}
                      </p>
                      <span className="text-[11px] font-medium text-[#A8324A]">
                        {loc.location_type}
                      </span>
                    </div>
                    <p className="text-xs text-[#30213F]/70">
                      {loc.city}, {loc.country}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#30213F]/70">
                      <Clock className="h-3 w-3 text-[#C86B7E]" />
                      {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                    </p>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            )}
          </Card>
        </section>

        {/* THE PEOPLE YOU CONNECTED WITH */}
        <section className="lg:col-span-7 space-y-5">
          <ScrollReveal variant="fadeUp">
            <div className="flex items-end justify-between border-b border-[#E8DDF2] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
                  THE PEOPLE YOU CONNECTED WITH
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#21172F]">
                  Recent connections
                </h2>
              </div>
              <Link to="/connect">
                <Button variant="ghost" size="sm">
                  New Connection
                </Button>
              </Link>
            </div>
          </ScrollReveal>

          {!loading && connections.length === 0 ? (
            <Card className="p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-[#A8324A]" />
              <h3 className="mt-3 font-serif text-xl font-semibold text-[#21172F]">
                No connections explored yet
              </h3>
              <p className="mt-1.5 text-sm text-[#30213F]/70">
                Compare your timeline with another user or enter someone&apos;s places in
                guest mode.
              </p>
              <Button className="mt-5" onClick={() => navigate('/connect')}>
                Create Your First Connection
              </Button>
            </Card>
          ) : (
            <StaggerGroup stagger={STAGGER.card} className="space-y-3.5">
              {connections.map((conn) => (
                <StaggerItem key={conn.id}>
                  <Card className="flex flex-col gap-4 bg-[#F3EAF7]/55 p-5 sm:flex-row sm:items-center sm:justify-between hover:border-[#A8324A]/45">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={conn.results.length > 0 ? 'cherry' : 'outline'}>
                          {conn.results.length} crossing
                          {conn.results.length === 1 ? '' : 's'}
                        </Badge>
                        <span className="text-xs text-[#30213F]/65">
                          Within {conn.max_distance_km} km
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-lg font-semibold text-[#21172F] truncate">
                        {conn.title}
                      </h3>
                      <p className="text-xs text-[#30213F]/70">
                        {conn.person_a_name} &amp; {conn.person_b_name}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="midnight"
                        onClick={() => navigate(`/results/${conn.id}`)}
                      >
                        Open Story
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                      <button
                        type="button"
                        onClick={() => handleDeleteConnection(conn.id)}
                        className="rounded-full p-2 text-[#30213F]/60 hover:bg-[#E8BFCB]/45 hover:text-[#A8324A] transition"
                        aria-label="Delete connection"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </section>
      </div>

      {/* Section 3: MOMENTS THAT ALMOST HAPPENED */}
      <section ref={momentsRef} className="relative space-y-5">
        <ScrollReveal variant="fadeUp">
          <div className="border-b border-[#E8DDF2] pb-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
              MOMENTS THAT ALMOST HAPPENED
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#21172F]">
              Recent crossing discoveries
            </h2>
          </div>
        </ScrollReveal>

        {allCrossings.length === 0 ? (
          <Card className="p-8 text-center text-sm text-[#30213F]/70">
            No crossings discovered yet. Start a connection to reveal moments you shared.
          </Card>
        ) : (
          <div className="relative pt-2">
            {/* Horizontal connecting ScrollThread across the cards on desktop */}
            <ScrollThread
              targetRef={momentsRef}
              viewBox="0 0 900 40"
              d="M 40 20 C 220 4, 340 36, 450 20 C 560 4, 700 36, 860 20"
              nodes={[
                { x: 150, y: 18, progress: 0.25, icon: 'dot' },
                { x: 450, y: 20, progress: 0.55, icon: 'heart' },
                { x: 750, y: 22, progress: 0.85, icon: 'dot' },
              ]}
              className="hidden md:block mb-3 h-8 w-full"
            />

            <StaggerGroup
              stagger={STAGGER.card}
              className="grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              {allCrossings.slice(0, 3).map(({ connection, crossing }) => (
                <StaggerItem key={`${connection.id}-${crossing.id}`}>
                  <Card
                    onClick={() => navigate(`/results/${connection.id}`)}
                    className="cursor-pointer h-full p-6 hover:-translate-y-1 hover:border-[#A8324A]/50"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="rose">{crossing.crossing_type}</Badge>
                      <span className="font-serif text-lg font-semibold text-[#A8324A]">
                        {crossing.confidence_score}%
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-semibold text-[#21172F]">
                      {crossing.location_a.city} · {crossing.overlap_start}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#30213F]/75 leading-relaxed">
                      {crossing.headline}
                    </p>
                    <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A8324A]">
                      <MapPin className="h-3.5 w-3.5" />
                      {formatDistance(crossing.distance_km)} apart ·{' '}
                      {connection.person_a_name} &amp; {connection.person_b_name}
                    </p>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        )}
      </section>

      <LocationFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleQuickAddLocation}
      />
    </div>
  );
};
