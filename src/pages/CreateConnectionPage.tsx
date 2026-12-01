import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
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
import { formatDateRange, generateId } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';
import {
  LocationFormModal,
  LocationFormValues,
} from '@/components/ui/LocationFormModal';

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

  const [step, setStep] = useState(1);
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

  // Support deep link ?invite=RED-XXX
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B68B53]">
          Connection Wizard
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#263D32] sm:text-4xl">
          Create a Connection
        </h1>
        <p className="mt-1 text-sm text-[#6E6A60]">
          Compare two timelines to uncover shared spaces and overlapping years.
        </p>
      </div>

      {/* Stepper Indicator */}
      <div className="grid grid-cols-4 gap-2">
        {STEP_TITLES.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (num < step) setStep(num);
              }}
              className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                active
                  ? 'border-[#263D32] bg-[#DCE4D8]/65'
                  : done
                  ? 'border-[#B68B53]/50 bg-[#EDE4D5]/75'
                  : 'border-[#D9CBB7] bg-[#F5F0E6] opacity-65'
              }`}
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B68B53]">
                Step {num}
              </span>
              <p className="truncate text-xs sm:text-sm font-medium text-[#263D32]">
                {label}
              </p>
            </button>
          );
        })}
      </div>

      {/* STEP 1: CHOOSE A PERSON */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMethod('guest')}
                className={`rounded-2xl border p-4 text-left transition ${
                  method === 'guest'
                    ? 'border-[#263D32] bg-[#DCE4D8]/55'
                    : 'border-[#D9CBB7] bg-[#F5F0E6] hover:border-[#263D32]/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserPlus className="h-5 w-5 text-[#263D32]" />
                  <span className="font-serif text-lg font-semibold text-[#263D32]">
                    Guest / Manual Entry
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#6E6A60]">
                  Enter another person&apos;s locations directly — no second account
                  needed. Ideal for instant testing.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMethod('registered')}
                className={`rounded-2xl border p-4 text-left transition ${
                  method === 'registered'
                    ? 'border-[#263D32] bg-[#DCE4D8]/55'
                    : 'border-[#D9CBB7] bg-[#F5F0E6] hover:border-[#263D32]/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="h-5 w-5 text-[#263D32]" />
                  <span className="font-serif text-lg font-semibold text-[#263D32]">
                    Registered User / Invite
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#6E6A60]">
                  Search by username, paste an invite code, or share your unique
                  connection link.
                </p>
              </button>
            </div>

            {method === 'guest' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#30302D]">
                      Other Person&apos;s Name *
                    </label>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Meera, Rohan, or Alex"
                      className="h-11 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] px-3.5 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#30302D]">
                      Connection Title{' '}
                      <span className="text-[#6E6A60] font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={connectionTitle}
                      onChange={(e) => setConnectionTitle(e.target.value)}
                      placeholder="e.g. College & Travel Crossings"
                      className="h-11 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] px-3.5 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9CBB7] bg-[#F5F0E6] p-4">
                  <p className="text-xs text-[#6E6A60]">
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
                  <label className="mb-1.5 block text-xs font-medium text-[#30302D]">
                    Find User by Username or Invite Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6A60]" />
                      <input
                        type="text"
                        value={lookupQuery}
                        onChange={(e) => setLookupQuery(e.target.value)}
                        placeholder="e.g. meera_kapoor or RED-MEERA-2021"
                        className="h-11 w-full rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] pl-9 pr-3 text-sm text-[#30302D] focus:border-[#263D32] focus:outline-none"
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

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6A60]">
                  <span>Try sample profiles:</span>
                  {SAMPLE_DIRECTORY_PROFILES.map((s) => (
                    <button
                      key={s.profile.id}
                      type="button"
                      onClick={() => {
                        setLookupQuery(s.profile.username);
                        handleLookupUser(s.profile.username);
                      }}
                      className="rounded-full border border-[#D9CBB7] bg-[#F5F0E6] px-3 py-1 font-medium text-[#263D32] hover:border-[#263D32] hover:bg-[#DCE4D8] transition"
                    >
                      @{s.profile.username}
                    </button>
                  ))}
                </div>

                {matchedUser && (
                  <div className="flex items-center justify-between rounded-2xl border border-[#263D32]/30 bg-[#DCE4D8]/60 p-4">
                    <div>
                      <p className="font-serif text-lg font-semibold text-[#263D32]">
                        {matchedUser.full_name}
                      </p>
                      <p className="text-xs text-[#6E6A60]">
                        @{matchedUser.username} · {personBLocations.length} locations
                        ready
                      </p>
                    </div>
                    <Badge variant="forest">
                      <Check className="h-3 w-3" /> Matched
                    </Badge>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9CBB7] bg-[#F5F0E6] p-4 text-xs">
                  <span className="text-[#6E6A60]">
                    Or invite a friend using your unique link (code:{' '}
                    <strong className="text-[#263D32]">{user?.invite_code}</strong>)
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
              <Button disabled={!canProceedStep1} onClick={() => setStep(2)}>
                Continue to Locations
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* STEP 2: ADD OR SELECT LIFE LOCATIONS */}
      {step === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Person A Column */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6A60]">
                    Person A
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-[#263D32]">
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
                <div className="rounded-2xl border border-dashed border-[#D9CBB7] p-6 text-center text-xs text-[#6E6A60]">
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
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                          checked
                            ? 'border-[#263D32]/35 bg-[#F5F0E6]'
                            : 'border-[#D9CBB7] opacity-60'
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
                          className="mt-1 accent-[#263D32]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#263D32] truncate">
                            {loc.place_name}
                          </p>
                          <p className="text-xs text-[#6E6A60]">
                            {loc.city}, {loc.country} ·{' '}
                            {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Person B Column */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#B68B53]">
                    Person B
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-[#263D32]">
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
                <div className="rounded-2xl border border-dashed border-[#B68B53]/50 bg-[#F5F0E6] p-6 text-center space-y-3">
                  <MapPin className="mx-auto h-6 w-6 text-[#B68B53]" />
                  <p className="text-xs text-[#6E6A60]">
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
                      className="flex items-start justify-between gap-2 rounded-xl border border-[#D9CBB7] bg-[#F5F0E6] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#263D32] truncate">
                          {loc.place_name}
                        </p>
                        <p className="text-xs text-[#6E6A60]">
                          {loc.city}, {loc.country} ·{' '}
                          {formatDateRange(loc.start_date, loc.end_date, loc.is_ongoing)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPersonBLocations((prev) =>
                            prev.filter((item) => item.id !== loc.id)
                          )
                        }
                        className="rounded-lg p-1.5 text-[#6E6A60] hover:bg-[#C66B58]/15 hover:text-[#9A4736]"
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
            <Button variant="ghost" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button disabled={!canProceedStep2} onClick={() => setStep(3)}>
              Choose Sensitivity
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: SENSITIVITY */}
      {step === 3 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE4D8] text-[#263D32]">
                <Sliders className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#263D32]">
                  How close should paths be?
                </h2>
                <p className="mt-1 text-sm text-[#6E6A60]">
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
                        ? 'border-[#263D32] bg-[#DCE4D8]/60 shadow-sm'
                        : 'border-[#D9CBB7] bg-[#F5F0E6] hover:border-[#263D32]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#263D32]">
                        {preset.label}
                      </span>
                      <Badge variant={active ? 'forest' : 'outline'}>
                        {preset.shortLabel}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-[#6E6A60]">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <Button onClick={() => setStep(4)}>
                Review &amp; Reveal
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* STEP 4: REVEAL */}
      {step === 4 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="border-[#D9CBB7] bg-[#EDE4D5] p-8 sm:p-10 text-center space-y-6">
            <Badge variant="terracotta">Ready to Compare</Badge>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#263D32]">
              {user?.full_name.split(' ')[0]} &amp; {guestName || matchedUser?.full_name}
            </h2>
            <p className="mx-auto max-w-lg text-sm text-[#6E6A60]">
              Comparing <strong className="text-[#30302D]">{selectedLocationsA.length}</strong> places against{' '}
              <strong className="text-[#30302D]">{personBLocations.length}</strong> places within{' '}
              <strong className="text-[#30302D]">{PROXIMITY_PRESETS[proximityPreset].label}</strong>.
            </p>

            {analyzing ? (
              <div className="py-6 space-y-3">
                <div className="mx-auto h-12 w-12 rounded-full border-4 border-[#D9CBB7] border-t-[#263D32] animate-spin" />
                <p className="font-serif italic text-lg text-[#263D32]">
                  Tracing coordinates and overlapping seasons...
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button variant="ghost" onClick={() => setStep(3)}>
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
