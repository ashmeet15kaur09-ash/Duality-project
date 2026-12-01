import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MapPin,
  Plus,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  createAndAnalyzeConnection,
  findConnectableUser,
  getUserLocations,
} from '@/services/dataService';
import { DEMO_PERSON_B_LOCATIONS, SAMPLE_DIRECTORY_PROFILES } from '@/data/demoData';
import {
  ConnectionLocationInput,
  LifeLocation,
  ProximityPreset,
  UserProfile,
} from '@/types';
import { PROXIMITY_PRESETS } from '@/utils/crossingAlgorithm';
import { DISTANCE, DURATION, EASE_EDITORIAL } from '@/lib/motion';
import { formatDateRange, generateId } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import {
  LocationFormModal,
  LocationFormValues,
} from '@/components/ui/LocationFormModal';
import { ScrollReveal, SplitHeading } from '@/components/motion';

const STEP_TITLES = [
  'Choose a person',
  'Life locations',
  'Sensitivity',
  'Reveal crossings',
];

export const CreateConnectionPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefersReduced = useReducedMotion();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [method, setMethod] = useState<'guest' | 'registered'>('guest');

  // Person A (current user)
  const [myLocations, setMyLocations] = useState<LifeLocation[]>([]);
  const [selectedAIds, setSelectedAIds] = useState<string[]>([]);

  // Method A: registered user lookup
  const [lookupQuery, setLookupQuery] = useState('');
  const [searchingUser, setSearchingUser] = useState(false);
  const [matchedUser, setMatchedUser] = useState<UserProfile | null>(null);

  // Method B: guest / manual
  const [guestName, setGuestName] = useState('');
  const [connectionTitle, setConnectionTitle] = useState('');
  const [personBLocations, setPersonBLocations] = useState<ConnectionLocationInput[]>([]);

  // Step 3: Sensitivity
  const [proximityPreset, setProximityPreset] =
    useState<ProximityPreset>('neighborhood');

  // Modal & submission state
  const [addModalTarget, setAddModalTarget] = useState<'A' | 'B' | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const goToStep = (nextStep: number) => {
    setDirection(nextStep >= step ? 1 : -1);
    setStep(nextStep);
  };

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      const locs = await getUserLocations(user.id, isDemoMode);
      if (active) {
        setMyLocations(locs);
        setSelectedAIds(locs.map((l) => l.id));
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, isDemoMode]);

  useEffect(() => {
    const inviteParam = searchParams.get('invite');
    if (inviteParam && user) {
      setMethod('registered');
      setLookupQuery(inviteParam);
      handleLookupUser(inviteParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, user?.id]);

  const handleLookupUser = async (overrideQuery?: string) => {
    if (!user) return;
    const q = (overrideQuery ?? lookupQuery).trim();
    if (!q) return;
    setSearchingUser(true);
    const match = await findConnectableUser(q, user.id);
    setSearchingUser(false);

    if (!match) {
      setMatchedUser(null);
      toast({
        title: 'No matching user found',
        description:
          'Try sample usernames "meera_kapoor", "kabir_sen", or switch to Guest Mode.',
        variant: 'info',
      });
      return;
    }

    setMatchedUser(match.profile);
    setGuestName(match.profile.full_name);
    setPersonBLocations(match.locations);
    setConnectionTitle(
      `${user.full_name.split(' ')[0]} & ${match.profile.full_name.split(' ')[0]}`
    );
    toast({
      title: `Connected with ${match.profile.full_name}`,
      description: `${match.locations.length} locations loaded for comparison.`,
      variant: 'success',
    });
  };

  const handleLoadSampleGuest = () => {
    setGuestName('Meera (Sample Guest)');
    setConnectionTitle(
      `${user?.full_name.split(' ')[0] || 'You'} & Meera — North India`
    );
    setPersonBLocations(DEMO_PERSON_B_LOCATIONS);
    toast({
      title: 'Sample locations loaded',
      description: 'You can edit, add, or remove any of these places.',
      variant: 'info',
    });
  };

  const handleAddLocation = (values: LocationFormValues) => {
    if (addModalTarget === 'A') {
      const newLoc: LifeLocation = {
        ...values,
        id: generateId('tmpA'),
        user_id: user?.id || 'local',
        created_at: new Date().toISOString(),
      };
      setMyLocations((prev) => [...prev, newLoc]);
      setSelectedAIds((prev) => [...prev, newLoc.id]);
    } else if (addModalTarget === 'B') {
      const newLoc: ConnectionLocationInput = {
        ...values,
        id: generateId('tmpB'),
        person_identifier: 'B',
      };
      setPersonBLocations((prev) => [...prev, newLoc]);
    }
  };

  const handleCopyInviteLink = () => {
    if (!user) return;
    const link = `${window.location.origin}/connect?invite=${encodeURIComponent(
      user.invite_code
    )}`;
    navigator.clipboard.writeText(link);
    toast({
      title: 'Invitation link copied',
      description: `Share this link or invite code (${user.invite_code}) with another user.`,
      variant: 'success',
    });
  };

  const selectedLocationsA: ConnectionLocationInput[] = myLocations
    .filter((l) => selectedAIds.includes(l.id))
    .map((l) => ({
      id: l.id,
      person_identifier: 'A',
      place_name: l.place_name,
      city: l.city,
      country: l.country,
      latitude: l.latitude,
      longitude: l.longitude,
      location_type: l.location_type,
      start_date: l.start_date,
      end_date: l.end_date,
      is_ongoing: l.is_ongoing,
      description: l.description,
    }));

  const canProceedStep1 =
    method === 'registered' ? Boolean(matchedUser) : guestName.trim().length > 0;
  const canProceedStep2 =
    selectedLocationsA.length > 0 && personBLocations.length > 0;

  const handleReveal = async () => {
    if (!user) return;
    setAnalyzing(true);

    const personAName = user.full_name.split(' ')[0] || 'You';
    const personBName =
      (method === 'registered' && matchedUser
        ? matchedUser.full_name.split(' ')[0]
        : guestName.trim()) || 'Guest';

    const title =
      connectionTitle.trim() || `${personAName} & ${personBName}`;

    const [created] = await Promise.all([
      createAndAnalyzeConnection({
        userId: user.id,
        isDemoMode,
        otherUserId: method === 'registered' ? matchedUser?.id : null,
        guestName: personBName,
        personAName,
        personBName,
        title,
        proximityPreset,
        locationsA: selectedLocationsA,
        locationsB: personBLocations,
      }),
      new Promise((r) => setTimeout(r, 1150)),
    ]);

    setAnalyzing(false);
    navigate(`/results/${created.id}`, { state: { reveal: true } });
  };

  const stepVariants = {
    enter: (dir: 1 | -1) =>
      prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * DISTANCE.md },
    center: { opacity: 1, x: 0 },
    exit: (dir: 1 | -1) =>
      prefersReduced ? { opacity: 0 } : { opacity: 0, x: dir * -DISTANCE.md },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <ScrollReveal variant="fadeIn">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A8324A]">
            Connection Wizard
          </p>
        </ScrollReveal>
        <SplitHeading
          as="h1"
          text="Create a Connection"
          immediate
          className="mt-1.5 text-4xl font-semibold text-[#21172F] sm:text-5xl"
        />
        <ScrollReveal variant="fadeUp" delay={0.12}>
          <p className="mt-2 text-sm sm:text-base text-[#30213F]/75">
            Compare two timelines to uncover shared spaces and overlapping years.
          </p>
        </ScrollReveal>
      </div>

      {/* Stepper Indicator */}
      <div className="grid grid-cols-4 gap-2.5">
        {STEP_TITLES.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (num < step) goToStep(num);
              }}
              className={`rounded-2xl border px-3 py-3 text-left transition ${
                active
                  ? 'border-[#A8324A] bg-[#F3EAF7]'
                  : done
                  ? 'border-[#C7B5D9] bg-[#E8DDF2]/65'
                  : 'border-[#C7B5D9]/60 bg-[#FFF9FC] opacity-65'
              }`}
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8324A]">
                Step {num}
              </span>
              <p className="truncate text-xs sm:text-sm font-medium text-[#21172F]">
                {label}
              </p>
            </button>
          );
        })}
      </div>

      {/* Direction-aware horizontal step transitions */}
      <AnimatePresence mode="wait" custom={direction}>
        {step === 1 && (
          <motion.div
            key="step-1"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: prefersReduced ? 0.2 : DURATION.fast, ease: EASE_EDITORIAL }}
          >
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMethod('guest')}
                  className={`rounded-2xl border p-4 text-left transition ${
                    method === 'guest'
                      ? 'border-[#A8324A] bg-[#F3EAF7]'
                      : 'border-[#C7B5D9] bg-[#FFF9FC] hover:border-[#A8324A]/45'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <UserPlus className="h-5 w-5 text-[#A8324A]" />
                    <span className="font-serif text-lg font-semibold text-[#21172F]">
                      Guest / Manual Entry
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#30213F]/70">
                    Enter another person&apos;s locations directly — no second account
                    needed. Ideal for instant testing.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('registered')}
                  className={`rounded-2xl border p-4 text-left transition ${
                    method === 'registered'
                      ? 'border-[#A8324A] bg-[#F3EAF7]'
                      : 'border-[#C7B5D9] bg-[#FFF9FC] hover:border-[#A8324A]/45'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <UserCheck className="h-5 w-5 text-[#A8324A]" />
                    <span className="font-serif text-lg font-semibold text-[#21172F]">
                      Registered User / Invite
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#30213F]/70">
                    Search by username, paste an invite code, or share your unique
                    connection link.
                  </p>
                </button>
              </div>

              {method === 'guest' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#21172F]">
                        Other Person&apos;s Name *
                      </label>
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Meera, Rohan, or Alex"
                        className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 px-4 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#21172F]">
                        Connection Title{' '}
                        <span className="text-[#30213F]/60 font-normal">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={connectionTitle}
                        onChange={(e) => setConnectionTitle(e.target.value)}
                        placeholder="e.g. College & Travel Crossings"
                        className="h-11 w-full rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/45 px-4 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C7B5D9]/70 bg-[#E8DDF2]/50 p-4">
                    <p className="text-xs text-[#30213F]/75">
                      Want to pre-fill sample guest places for a quick test?
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleLoadSampleGuest}
                    >
                      Pre-fill Sample Guest
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#21172F]">
                      Find User by Username or Invite Code
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#30213F]/55" />
                        <input
                          type="text"
                          value={lookupQuery}
                          onChange={(e) => setLookupQuery(e.target.value)}
                          placeholder="e.g. meera_kapoor or RED-MEERA-2021"
                          className="h-11 w-full rounded-full border border-[#C7B5D9] bg-[#F3EAF7]/45 pl-10 pr-4 text-sm text-[#21172F] focus:border-[#A8324A] focus:outline-none"
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={() => handleLookupUser()}
                        isLoading={searchingUser}
                      >
                        Find
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#30213F]/70">
                    <span>Try sample profiles:</span>
                    {SAMPLE_DIRECTORY_PROFILES.map((s) => (
                      <button
                        key={s.profile.id}
                        type="button"
                        onClick={() => {
                          setLookupQuery(s.profile.username);
                          handleLookupUser(s.profile.username);
                        }}
                        className="rounded-full border border-[#C7B5D9] bg-[#F3EAF7] px-3 py-1 font-medium text-[#30213F] hover:border-[#A8324A] hover:text-[#A8324A] transition"
                      >
                        @{s.profile.username}
                      </button>
                    ))}
                  </div>

                  {matchedUser && (
                    <div className="flex items-center justify-between rounded-2xl border border-[#A8324A]/35 bg-[#F3EAF7] p-4">
                      <div>
                        <p className="font-serif text-lg font-semibold text-[#21172F]">
                          {matchedUser.full_name}
                        </p>
                        <p className="text-xs text-[#30213F]/70">
                          @{matchedUser.username} · {personBLocations.length} locations
                          ready
                        </p>
                      </div>
                      <Badge variant="cherry">
                        <Check className="h-3 w-3" /> Matched
                      </Badge>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C7B5D9]/70 bg-[#F3EAF7]/50 p-4 text-xs">
                    <span className="text-[#30213F]/75">
                      Or invite a friend using your unique link (code:{' '}
                      <strong className="text-[#21172F]">{user?.invite_code}</strong>)
                    </span>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleCopyInviteLink}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy Invite Link
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button disabled={!canProceedStep1} onClick={() => goToStep(2)}>
                  Continue to Locations
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: prefersReduced ? 0.2 : DURATION.fast, ease: EASE_EDITORIAL }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#30213F]/65">
                      Person A
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-[#21172F]">
                      {user?.full_name.split(' ')[0]}&apos;s Places (
                      {selectedLocationsA.length})
                    </h2>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setAddModalTarget('A')}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>

                {myLocations.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#C7B5D9] p-6 text-center text-xs text-[#30213F]/70">
                    You haven&apos;t added any places yet. Add at least one location to
                    compare.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {myLocations.map((loc) => {
                      const checked = selectedAIds.includes(loc.id);
                      return (
                        <label
                          key={loc.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition ${
                            checked
                              ? 'border-[#30213F]/35 bg-[#F3EAF7]/65'
                              : 'border-[#E8DDF2] opacity-60'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedAIds((prev) =>
                                prev.includes(loc.id)
                                  ? prev.filter((id) => id !== loc.id)
                                  : [...prev, loc.id]
                              )
                            }
                            className="mt-1 accent-[#A8324A]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#21172F] truncate">
                              {loc.place_name}
                            </p>
                            <p className="text-xs text-[#30213F]/70">
                              {loc.city}, {loc.country} ·{' '}
                              {formatDateRange(
                                loc.start_date,
                                loc.end_date,
                                loc.is_ongoing
                              )}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </Card>

              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A8324A]">
                      Person B
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-[#21172F]">
                      {guestName || 'Guest'}&apos;s Places ({personBLocations.length})
                    </h2>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setAddModalTarget('B')}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Place
                  </Button>
                </div>

                {personBLocations.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#C86B7E]/60 bg-[#F3EAF7]/55 p-6 text-center space-y-3">
                    <MapPin className="mx-auto h-6 w-6 text-[#A8324A]" />
                    <p className="text-xs text-[#30213F]/75">
                      Add places where {guestName || 'the other person'} has lived,
                      studied, worked, or traveled.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setAddModalTarget('B')}
                      >
                        Add First Place
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleLoadSampleGuest}
                      >
                        Use Sample Places
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {personBLocations.map((loc) => (
                      <div
                        key={loc.id}
                        className="flex items-start justify-between gap-2 rounded-2xl border border-[#C7B5D9] bg-[#F3EAF7]/55 p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#21172F] truncate">
                            {loc.place_name}
                          </p>
                          <p className="text-xs text-[#30213F]/70">
                            {loc.city}, {loc.country} ·{' '}
                            {formatDateRange(
                              loc.start_date,
                              loc.end_date,
                              loc.is_ongoing
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPersonBLocations((prev) =>
                              prev.filter((item) => item.id !== loc.id)
                            )
                          }
                          className="rounded-full p-1.5 text-[#30213F]/60 hover:bg-[#E8BFCB]/45 hover:text-[#A8324A]"
                          aria-label="Remove location"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => goToStep(1)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button disabled={!canProceedStep2} onClick={() => goToStep(3)}>
                Choose Sensitivity
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: prefersReduced ? 0.2 : DURATION.fast, ease: EASE_EDITORIAL }}
          >
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8DDF2] text-[#A8324A]">
                  <Sliders className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#21172F]">
                    How close should paths be?
                  </h2>
                  <p className="mt-1 text-sm text-[#30213F]/70">
                    Set the geographic radius for the Haversine crossing detector. You can
                    also adjust this live on the results screen.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(Object.keys(PROXIMITY_PRESETS) as ProximityPreset[]).map((key) => {
                  const preset = PROXIMITY_PRESETS[key];
                  const active = proximityPreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setProximityPreset(key)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-[#A8324A] bg-[#F3EAF7] shadow-sm'
                          : 'border-[#C7B5D9] bg-[#FFF9FC] hover:border-[#A8324A]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#21172F]">
                          {preset.label}
                        </span>
                        <Badge variant={active ? 'cherry' : 'outline'}>
                          {preset.shortLabel}
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-xs text-[#30213F]/70">
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="ghost" onClick={() => goToStep(2)}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={() => goToStep(4)}>
                  Review &amp; Reveal
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step-4"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: prefersReduced ? 0.2 : DURATION.fast, ease: EASE_EDITORIAL }}
          >
            <Card className="border-[#C7B5D9] bg-twilight p-8 sm:p-12 text-center text-[#FFF9FC] space-y-6 shadow-midnight">
              <Badge variant="cherry">Ready to Compare</Badge>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FFF9FC]">
                {user?.full_name.split(' ')[0]} &amp; {guestName || matchedUser?.full_name}
              </h2>
              <p className="mx-auto max-w-lg text-sm text-[#E8DDF2]/85">
                Comparing <strong>{selectedLocationsA.length}</strong> places against{' '}
                <strong>{personBLocations.length}</strong> places within{' '}
                <strong>{PROXIMITY_PRESETS[proximityPreset].label}</strong>.
              </p>

              {analyzing ? (
                <div className="py-6 space-y-3">
                  <div className="mx-auto h-12 w-12 rounded-full border-4 border-[#30213F] border-t-[#C86B7E] animate-spin" />
                  <p className="font-serif italic text-lg text-[#E8BFCB]">
                    Tracing coordinates and overlapping seasons...
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Button
                    variant="ghost"
                    className="text-[#E8DDF2] hover:bg-[#30213F] hover:text-[#FFF9FC]"
                    onClick={() => goToStep(3)}
                  >
                    <ArrowLeft className="h-4 w-4" /> Adjust Sensitivity
                  </Button>
                  <Button size="lg" onClick={handleReveal}>
                    <Sparkles className="h-4 w-4" />
                    Reveal Our Crossings
                  </Button>
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <LocationFormModal
        open={addModalTarget !== null}
        onClose={() => setAddModalTarget(null)}
        onSave={handleAddLocation}
        title={
          addModalTarget === 'A'
            ? 'Add Your Place'
            : `Add ${guestName || 'Their'} Place`
        }
      />
    </div>
  );
};
