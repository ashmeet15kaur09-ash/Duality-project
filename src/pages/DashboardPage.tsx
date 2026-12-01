import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Copy,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Users,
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
import { formatDateRange } from '@/lib/utils';

export const DashboardPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [locations, setLocations] = useState<LifeLocation[]>([]);
  const [connections, setConnections] = useState<ConnectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);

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

  const totalCrossings = connections.reduce((acc, c) => acc + c.results.length, 0);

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
    toast({
      title: 'Connection removed',
      variant: 'info',
    });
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-5 rounded-3xl border border-[#D9CBB7] bg-[#EDE4D5] p-6 sm:p-8 shadow-editorial md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isDemoMode ? 'forest' : 'sage'}>
              {isDemoMode ? 'Demo Journal · Sample Data' : `@${user?.username}`}
            </Badge>
            {user?.invite_code && (
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9CBB7] bg-[#F5F0E6] px-3 py-1 text-xs font-medium text-[#30302D] hover:border-[#263D32] transition"
              >
                <Copy className="h-3 w-3 text-[#B68B53]" />
                Invite: {user.invite_code}
              </button>
            )}
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[#263D32] sm:text-4xl">
            Welcome back, {user?.full_name.split(' ')[0]}
          </h1>
          <p className="mt-1.5 text-sm text-[#6E6A60]">
            Your journal holds the places you&apos;ve been. Connect with someone to see
            where your timelines quietly aligned.
          </p>
        </div>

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
      </div>

      {/* Metrics Row */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6A60]">
                  Life Locations
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCE4D8] text-[#263D32]">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-[#263D32]">
                {locations.length}
              </p>
              <Link
                to="/paths"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#263D32] hover:text-[#C66B58] transition"
              >
                Manage your places <ArrowRight className="h-3 w-3" />
              </Link>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6A60]">
                  Connections Explored
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5F0E6] border border-[#D9CBB7] text-[#B68B53]">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-[#263D32]">
                {connections.length}
              </p>
              <Link
                to="/connect"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#263D32] hover:text-[#C66B58] transition"
              >
                Start a new comparison <ArrowRight className="h-3 w-3" />
              </Link>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
          >
            <Card className="border-[#D9CBB7] bg-[#DCE4D8]/50 p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#263D32]">
                  Possible Crossings
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C66B58] text-[#F5F0E6]">
                  <Sparkles className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold text-[#263D32]">
                {totalCrossings}
              </p>
              <span className="mt-2 block text-xs text-[#6E6A60]">
                Across all saved connections
              </span>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Main Content Grid: Recent Connections & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-[#263D32]">
              Recent Connections
            </h2>
            <Link to="/connect">
              <Button variant="ghost" size="sm">
                New Connection
              </Button>
            </Link>
          </div>

          {!loading && connections.length === 0 ? (
            <Card className="p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-[#C66B58]" />
              <h3 className="mt-3 font-serif text-xl font-semibold text-[#263D32]">
                No connections explored yet
              </h3>
              <p className="mt-1.5 text-sm text-[#6E6A60]">
                Compare your timeline with another user or enter someone&apos;s places in
                guest mode.
              </p>
              <Button className="mt-5" onClick={() => navigate('/connect')}>
                Create Your First Connection
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {connections.map((conn) => (
                <Card
                  key={conn.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between hover:border-[#263D32]/35"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={conn.results.length > 0 ? 'terracotta' : 'outline'}
                      >
                        {conn.results.length} crossing
                        {conn.results.length === 1 ? '' : 's'}
                      </Badge>
                      <span className="text-xs text-[#6E6A60]">
                        Within {conn.max_distance_km} km
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#263D32] truncate">
                      {conn.title}
                    </h3>
                    <p className="text-xs text-[#6E6A60]">
                      {conn.person_a_name} &amp; {conn.person_b_name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={() => navigate(`/results/${conn.id}`)}
                    >
                      Reveal Map
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                    <button
                      type="button"
                      onClick={() => handleDeleteConnection(conn.id)}
                      className="rounded-xl p-2 text-[#6E6A60] hover:bg-[#C66B58]/15 hover:text-[#9A4736] transition"
                      aria-label="Delete connection"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Timeline Snapshot / Activity */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-[#263D32]">
              Recent Life Activity
            </h2>
            <Link to="/paths">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>

          <Card className="p-5 space-y-4">
            {locations.length === 0 ? (
              <div className="py-6 text-center text-sm text-[#6E6A60]">
                Add your first city, school, or travel memory to start building your
                timeline.
              </div>
            ) : (
              <div className="relative pl-5 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[#D9CBB7]">
                {locations.slice(0, 5).map((loc) => (
                  <div key={loc.id} className="relative">
                    <span className="absolute -left-5 top-1.5 h-3 w-3 rounded-full border-2 border-[#F5F0E6] bg-[#B68B53]" />
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-sm text-[#263D32]">
                        {loc.place_name}
                      </p>
                      <span className="text-[11px] font-medium text-[#C66B58]">
                        {loc.location_type}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E6A60]">
                      {loc.city}, {loc.country}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#30302D]">
                      <Clock className="h-3 w-3 text-[#B68B53]" />
                      {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <LocationFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleQuickAddLocation}
      />
    </div>
  );
};
