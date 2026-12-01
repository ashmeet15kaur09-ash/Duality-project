import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Edit3,
  List,
  Map as MapIcon,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  createUserLocation,
  deleteUserLocation,
  getUserLocations,
  updateUserLocation,
} from '@/services/dataService';
import { LifeLocation, LocationType } from '@/types';
import { formatDateRange } from '@/lib/utils';
import { parseLocationInterval } from '@/utils/crossingAlgorithm';
import { Button } from '@/components/ui/Button';
import { Badge, Card, Skeleton } from '@/components/ui/Card';
import {
  LocationFormModal,
  LocationFormValues,
} from '@/components/ui/LocationFormModal';
import { LifePathsMap } from '@/components/maps/LifePathsMap';
import {
  ScrollReveal,
  ScrollThread,
  SplitHeading,
} from '@/components/motion';
import { DURATION, EASE_EDITORIAL, STAGGER } from '@/lib/motion';

const CATEGORIES: Array<LocationType | 'All'> = [
  'All',
  'Home',
  'School',
  'College',
  'Workplace',
  'Travel',
  'Other',
];

export const MyLifePathsPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { toast } = useToast();
  const prefersReduced = useReducedMotion();

  const [locations, setLocations] = useState<LifeLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<LocationType | 'All'>('All');
  const [viewMode, setViewMode] = useState<'split' | 'chronological'>('split');
  const [selectedLocId, setSelectedLocId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<LifeLocation | null>(null);

  const chronoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      setLoading(true);
      const data = await getUserLocations(user.id, isDemoMode);
      if (active) {
        setLocations(data);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, isDemoMode]);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return locations
      .filter((loc) => {
        if (categoryFilter !== 'All' && loc.location_type !== categoryFilter) {
          return false;
        }
        if (!q) return true;
        return (
          loc.place_name.toLowerCase().includes(q) ||
          loc.city.toLowerCase().includes(q) ||
          loc.country.toLowerCase().includes(q) ||
          (loc.description || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const ia = parseLocationInterval(a.start_date, a.end_date, a.is_ongoing);
        const ib = parseLocationInterval(b.start_date, b.end_date, b.is_ongoing);
        return ia.startMs - ib.startMs;
      });
  }, [locations, searchQuery, categoryFilter]);

  const handleSave = async (values: LocationFormValues) => {
    if (!user) return;
    if (editingLocation) {
      const updated = await updateUserLocation(
        user.id,
        isDemoMode,
        editingLocation.id,
        values
      );
      if (updated) {
        setLocations((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        toast({
          title: 'Location updated',
          description: `${updated.place_name} has been saved.`,
          variant: 'success',
        });
      }
    } else {
      const created = await createUserLocation(user.id, isDemoMode, values);
      setLocations((prev) => [...prev, created]);
      toast({
        title: 'Place added to your life path',
        description: `${created.place_name} (${created.city})`,
        variant: 'success',
      });
    }
    setEditingLocation(null);
  };

  const handleDelete = async (loc: LifeLocation) => {
    if (!user) return;
    await deleteUserLocation(user.id, isDemoMode, loc.id);
    setLocations((prev) => prev.filter((item) => item.id !== loc.id));
    toast({
      title: 'Location removed',
      description: `${loc.place_name} was deleted.`,
      variant: 'info',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <ScrollReveal variant="fadeIn">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A8324A]">
              Your Personal Atlas
            </p>
          </ScrollReveal>
          <SplitHeading
            as="h1"
            text="My Life Paths"
            immediate
            className="mt-1.5 text-4xl font-semibold text-[#21172F] sm:text-5xl"
          />
          <ScrollReveal variant="fadeUp" delay={0.12}>
            <p className="mt-2 text-sm sm:text-base text-[#30213F]/75">
              Every home, campus, workplace, and journey that shaped where you have been.
            </p>
          </ScrollReveal>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-full border border-[#C7B5D9] bg-[#F3EAF7] p-1">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                viewMode === 'split'
                  ? 'bg-[#21172F] text-[#FFF9FC]'
                  : 'text-[#30213F]/75 hover:text-[#21172F]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map &amp; List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('chronological')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                viewMode === 'chronological'
                  ? 'bg-[#21172F] text-[#FFF9FC]'
                  : 'text-[#30213F]/75 hover:text-[#21172F]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Chronological
            </button>
          </div>

          <Button
            onClick={() => {
              setEditingLocation(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Place
          </Button>
        </div>
      </div>

      {/* Search & Category Filter fade in on mount */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReduced ? 0.2 : DURATION.fast }}
        className="flex flex-col gap-3 rounded-3xl border border-[#C7B5D9]/80 bg-[#F3EAF7]/70 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#30213F]/55" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by place, city, country, or note..."
            className="h-10 w-full rounded-full border border-[#C7B5D9] bg-[#FFF9FC] pl-10 pr-4 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                categoryFilter === cat
                  ? 'bg-[#A8324A] text-[#FFF9FC]'
                  : 'border border-[#C7B5D9] bg-[#FFF9FC] text-[#30213F]/75 hover:text-[#A8324A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-6" />
          <Skeleton className="h-96 lg:col-span-6" />
        </div>
      ) : filteredLocations.length === 0 ? (
        <Card className="p-12 text-center">
          <MapPin className="mx-auto h-10 w-10 text-[#A8324A]" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-[#21172F]">
            {locations.length === 0
              ? 'Your atlas is waiting for its first pin'
              : 'No matching locations'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#30213F]/70">
            {locations.length === 0
              ? 'Add places you have lived, studied, worked, or traveled through.'
              : 'Try clearing your search or category filter.'}
          </p>
          <Button
            className="mt-6"
            onClick={() => {
              setEditingLocation(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add First Location
          </Button>
        </Card>
      ) : viewMode === 'split' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-3.5">
            <AnimatePresence mode="popLayout">
              {filteredLocations.map((loc, idx) => (
                <motion.div
                  key={loc.id}
                  layout={!prefersReduced}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: prefersReduced ? 0.2 : DURATION.base,
                    delay: prefersReduced ? 0 : Math.min(idx * STAGGER.list, 0.35),
                    ease: EASE_EDITORIAL,
                  }}
                >
                  <Card
                    onClick={() => setSelectedLocId(loc.id)}
                    className={`cursor-pointer p-5 transition hover:-translate-y-0.5 ${
                      selectedLocId === loc.id
                        ? 'border-[#A8324A] bg-[#F3EAF7]'
                        : 'hover:border-[#A8324A]/45'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="lavender">{loc.location_type}</Badge>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#30213F]/75">
                            <Calendar className="h-3.5 w-3.5 text-[#A8324A]" />
                            {formatDateRange(
                              loc.start_date,
                              loc.end_date,
                              loc.is_ongoing
                            )}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-[#21172F]">
                          {loc.place_name}
                        </h3>
                        <p className="text-xs text-[#30213F]/70">
                          {loc.city}, {loc.country} ·{' '}
                          <span className="text-[#C86B7E]">
                            {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                          </span>
                        </p>
                        {loc.description && (
                          <p className="pt-1 text-xs leading-relaxed text-[#30213F]/80">
                            {loc.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingLocation(loc);
                            setModalOpen(true);
                          }}
                          className="rounded-full p-2 text-[#30213F]/65 hover:bg-[#E8DDF2] hover:text-[#30213F] transition"
                          aria-label="Edit location"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(loc);
                          }}
                          className="rounded-full p-2 text-[#30213F]/65 hover:bg-[#E8BFCB]/45 hover:text-[#A8324A] transition"
                          aria-label="Delete location"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-20 self-start">
            <LifePathsMap
              locations={filteredLocations}
              selectedId={selectedLocId}
              onSelect={(loc) => setSelectedLocId(loc.id)}
              heightClass="h-[440px] lg:h-[560px]"
            />
          </div>
        </div>
      ) : (
        /* Chronological Timeline View with ScrollThread spine */
        <Card className="p-6 sm:p-10">
          <div ref={chronoRef} className="relative pl-10 space-y-8">
            <ScrollThread
              targetRef={chronoRef}
              viewBox="0 0 24 600"
              d="M 12 8 C 8 150, 16 300, 12 450 C 8 520, 14 570, 12 592"
              className="pointer-events-none absolute left-0 top-1 bottom-1 w-6"
            />
            {filteredLocations.map((loc) => (
              <ScrollReveal
                key={loc.id}
                variant="slideFromLeft"
                className="relative"
              >
                <span className="absolute -left-[34px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#FFF9FC] bg-[#A8324A] shadow-sm" />
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A8324A]">
                      {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)} ·{' '}
                      <span className="text-[#30213F]">{loc.location_type}</span>
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-[#21172F]">
                      {loc.place_name}
                    </h3>
                    <p className="text-sm text-[#30213F]/70">
                      {loc.city}, {loc.country} ({loc.latitude.toFixed(3)},{' '}
                      {loc.longitude.toFixed(3)})
                    </p>
                    {loc.description && (
                      <p className="mt-2 text-sm text-[#30213F]/85">{loc.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingLocation(loc);
                        setModalOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(loc)}
                      className="text-[#A8324A] hover:bg-[#E8BFCB]/40"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </Card>
      )}

      <LocationFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingLocation(null);
        }}
        onSave={handleSave}
        initialValues={
          editingLocation
            ? {
                place_name: editingLocation.place_name,
                city: editingLocation.city,
                country: editingLocation.country,
                latitude: editingLocation.latitude,
                longitude: editingLocation.longitude,
                location_type: editingLocation.location_type,
                start_date: editingLocation.start_date || '',
                end_date: editingLocation.end_date || '',
                is_ongoing: Boolean(editingLocation.is_ongoing),
                description: editingLocation.description || '',
              }
            : null
        }
        title={editingLocation ? 'Edit Life Location' : 'Add a Life Place'}
      />
    </div>
  );
};
