import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Compass,
  GitBranch,
  Globe2,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  RedThreadHeroArt,
  VintageMapHeroPlate,
} from '@/components/layout/RedThreadHeroArt';
import { Button } from '@/components/ui/Button';
import { Badge, Card } from '@/components/ui/Card';

const STEPS = [
  {
    number: '01',
    title: 'Add your life locations.',
    description:
      'Pin the neighborhoods you grew up in, schools, campuses, workplaces, and quiet cities you wandered through — with years or dates.',
    icon: MapPin,
  },
  {
    number: '02',
    title: 'Connect with another person.',
    description:
      'Invite a partner, friend, or classmate via username or invite code — or enter their places directly in guest mode.',
    icon: Users,
  },
  {
    number: '03',
    title: 'Discover where your paths crossed.',
    description:
      'Our Haversine & timeline engine reveals shared spaces, overlapping seasons, and the quiet thread linking your stories.',
    icon: Sparkles,
  },
];

const FEATURES = [
  {
    title: 'Shared locations',
    description:
      'Detect exact venues, neighborhoods, or shared cities within 100 m to 15 km.',
    icon: MapPin,
  },
  {
    title: 'Timeline overlaps',
    description:
      'Smart date handling compares year-only, month-level, exact, and ongoing stays.',
    icon: Clock,
  },
  {
    title: 'Geographic connections',
    description:
      'True great-circle Haversine distance calculation with configurable sensitivity.',
    icon: Globe2,
  },
  {
    title: 'Interactive maps',
    description:
      'Explore archival-toned OpenStreetMap layers with terracotta threads, popups, and year filters.',
    icon: Compass,
  },
  {
    title: 'Red thread visualization',
    description:
      'Dual horizontal timelines visually converge whenever two lives align in time.',
    icon: GitBranch,
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, enterDemoMode } = useAuth();

  const handleDiscover = () => {
    if (user) {
      navigate('/connect');
    } else {
      navigate('/auth');
    }
  };

  const handleTryDemo = () => {
    enterDemoMode();
    navigate('/results/demo');
  };

  return (
    <div className="overflow-x-hidden bg-[#F5F0E6]">
      {/* SPLIT EDITORIAL HERO SECTION */}
      <section className="relative min-h-[86vh] flex items-center border-b border-[#D9CBB7] bg-[#F5F0E6]">
        <RedThreadHeroArt />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-7"
            >
              <Badge variant="sage" className="mb-6 px-4 py-1.5 text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B68B53]" />
                Red String Theory · Travel Journal &amp; Timeline Atlas
              </Badge>

              <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#263D32] sm:text-6xl lg:text-[4rem]">
                Some strangers were{' '}
                <span className="italic text-[#C66B58]">always meant</span> to meet.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#6E6A60] sm:text-lg">
                Your lives may have crossed long before you knew each other. Discover the
                places, moments, and invisible connections hiding in your timelines.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Button size="lg" onClick={handleDiscover}>
                  Discover Your Crossings
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <a href="#how-it-works">
                  <Button variant="secondary" size="lg">
                    Explore How It Works
                  </Button>
                </a>

                <Button variant="outline" size="lg" onClick={handleTryDemo}>
                  <Compass className="h-4 w-4 text-[#B68B53]" />
                  Try Live Demo
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-6 text-xs text-[#6E6A60]">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#C66B58]" />
                  Real Haversine &amp; overlap engine
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#263D32]" />
                  Interactive archival map &amp; timeline
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#B68B53]" />
                  Instant Demo Mode (no signup needed)
                </div>
              </div>
            </motion.div>

            {/* Right Vintage Map Plate */}
            <div className="lg:col-span-5">
              <VintageMapHeroPlate />
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-b border-[#D9CBB7] bg-[#EDE4D5]/55 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B68B53]">
              How It Works
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#263D32] sm:text-4xl">
              Three quiet steps to trace an invisible thread.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: index * 0.12 }}
                >
                  <Card className="relative h-full bg-[#F5F0E6] p-7 hover:-translate-y-1 hover:border-[#263D32]/35">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-3xl font-semibold text-[#B68B53]">
                        {step.number}
                      </span>
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCE4D8] text-[#263D32]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="mt-6 font-serif text-xl font-semibold text-[#263D32]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#6E6A60]">
                      {step.description}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DRAMATIC FOREST-GREEN EMOTIONAL INTERLUDE */}
      <section className="relative overflow-hidden bg-[#263D32] py-24 text-[#F5F0E6]">
        <div className="pointer-events-none absolute inset-0 opacity-45">
          <svg viewBox="0 0 1200 300" className="h-full w-full" preserveAspectRatio="none">
            <path
              d="M -40 180 C 260 40, 560 280, 900 110 C 1060 30, 1140 160, 1240 120"
              fill="none"
              stroke="#C66B58"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#B68B53]">
              The Red Thread
            </p>
            <blockquote className="mt-6 font-serif text-2xl font-normal leading-relaxed text-[#F5F0E6] sm:text-4xl">
              &ldquo;Maybe you stood in the same bookstore.
              <br className="hidden sm:block" /> Maybe you walked the same street.
              <br className="hidden sm:block" />{' '}
              <span className="italic text-[#DCE4D8]">
                Maybe you were closer than you ever imagined.
              </span>
              &rdquo;
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B68B53]">
              Crafted for Discovery
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#263D32] sm:text-4xl">
              Geometry meets memory.
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#6E6A60]">
            Built with real geospatial distance formulas, temporal interval matching, and
            an interactive synchronized map &amp; timeline.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <Card className="h-full p-6 hover:border-[#263D32]/35">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE4D8] text-[#263D32]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-semibold text-[#263D32]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6E6A60]">
                    {feat.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}

          {/* Interactive preview card */}
          <Card className="flex flex-col justify-between border-[#B68B53]/40 bg-[#DCE4D8]/45 p-6">
            <div>
              <Badge variant="terracotta">Interactive Preview</Badge>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#263D32]">
                See Aarav &amp; Meera&apos;s crossings right now.
              </h3>
              <p className="mt-2 text-sm text-[#6E6A60]">
                Jump straight into a full calculated crossing reveal with real coordinates
                across Delhi, Jaipur, and Chandigarh.
              </p>
            </div>
            <Button className="mt-6 w-full" onClick={handleTryDemo}>
              Launch Demo Experience
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Card>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#D9CBB7] bg-[#EDE4D5] p-8 sm:p-14 text-center shadow-editorial">
          <span className="mx-auto mb-4 block h-1 w-12 rounded-full bg-[#B68B53]" />
          <h2 className="font-serif text-3xl font-semibold text-[#263D32] sm:text-5xl">
            Every crossing has a story.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-[#6E6A60]">
            Map the places you&apos;ve called home, compare timelines with someone special,
            and uncover the moments you nearly met.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Button size="lg" onClick={handleDiscover}>
              Discover Your Crossings
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" onClick={handleTryDemo}>
              Try Sample Story
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
