import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Compass, MapPin, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  HeroJourneyVisual,
  RedThreadHeroArt,
} from '@/components/layout/RedThreadHeroArt';
import { HeroCarousel } from '@/components/layout/HeroCarousel';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Card';
import {
  ScrollReveal,
  ScrollThread,
  SplitHeading,
} from '@/components/motion';
import { useIsDesktop } from '@/lib/motion';

const INTERLUDE_WORDS = [
  '“Maybe',
  'you',
  'stood',
  'in',
  'the',
  'same',
  'bookstore.',
  'Maybe',
  'you',
  'walked',
  'the',
  'same',
  'street.',
  'Maybe',
  'you',
  'were',
  'closer',
  'than',
  'you',
  'ever',
  'imagined.”',
];

const ScrollWord: React.FC<{
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}> = ({ word, index, total, progress }) => {
  const start = (index / total) * 0.72;
  const end = Math.min(1, start + 0.18);
  const color = useTransform(progress, [start, end], ['#C7B5D9', '#30213F']);
  const opacity = useTransform(progress, [start, end], [0.55, 1]);

  return (
    <motion.span style={{ color, opacity }} className="inline-block mr-[0.28em]">
      {word}
    </motion.span>
  );
};

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, enterDemoMode } = useAuth();
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktop();

  const heroRef = useRef<HTMLElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const interludeRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroCopyOpacity = useTransform(heroScroll, [0, 0.7], [1, 0]);
  const heroCopyY = useTransform(heroScroll, [0, 1], [0, -40]);
  const heroImageParallaxY = useTransform(heroScroll, [0, 1], [-12, 32]);

  const { scrollYProgress: interludeScroll } = useScroll({
    target: interludeRef,
    offset: ['start 75%', 'end 55%'],
  });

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
    <div className="overflow-x-clip bg-[#FFF9FC]">
      {/* 1. SPLIT EDITORIAL HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[88vh] flex items-center border-b border-[#E8DDF2] bg-lavender-mist"
      >
        <RedThreadHeroArt />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy with gentle scroll drift */}
            <motion.div
              style={
                !prefersReduced && isDesktop
                  ? { opacity: heroCopyOpacity, y: heroCopyY }
                  : undefined
              }
              className="lg:col-span-6 space-y-6"
            >
              <ScrollReveal variant="fadeIn">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#A8324A]">
                  THE RED STRING THEORY
                </p>
              </ScrollReveal>

              <SplitHeading
                as="h1"
                text="Some strangers were always meant to meet."
                highlightWord="always"
                immediate
                className="text-5xl font-semibold leading-[1.06] tracking-tight text-[#21172F] sm:text-6xl lg:text-[4.5rem]"
              />

              <ScrollReveal variant="fadeUp" delay={0.18}>
                <p className="max-w-lg text-base leading-relaxed text-[#30213F]/80 sm:text-lg">
                  Your lives may have crossed long before you knew each other. Discover
                  the places, moments and invisible connections hidden within your
                  timelines.
                </p>
              </ScrollReveal>

              <ScrollReveal variant="fadeUp" delay={0.28}>
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Button size="lg" onClick={handleDiscover}>
                    Discover Your Crossings
                    <ArrowRight className="h-4 w-4" />
                  </Button>

                  <a href="#how-it-works">
                    <Button variant="secondary" size="lg">
                      Explore the Story
                    </Button>
                  </a>

                  <Button variant="ghost" size="lg" onClick={handleTryDemo}>
                    <Compass className="h-4 w-4 text-[#A8324A]" />
                    Try Live Demo
                  </Button>
                </div>
              </ScrollReveal>
            </motion.div>

            {/* Right Visual Composition with slower twilight image parallax */}
            <div className="lg:col-span-6">
              <HeroJourneyVisual imageParallaxY={heroImageParallaxY} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3-SLIDE HERO CAROUSEL */}
      <HeroCarousel />

      {/* 4. HOW IT WORKS — THREE CHAPTERS CONNECTED BY A SINGLE VERTICAL SCROLL THREAD */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl mb-16">
          <ScrollReveal variant="fadeIn">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#A8324A]">
              How It Works
            </p>
          </ScrollReveal>
          <SplitHeading
            as="h2"
            text="Three chapters of an invisible thread."
            className="mt-3 text-4xl font-semibold text-[#21172F] sm:text-5xl"
          />
        </div>

        <div ref={howItWorksRef} className="relative space-y-24 pl-10 md:pl-0">
          {/* Vertical ScrollThread running down the left on mobile, center on desktop */}
          <ScrollThread
            targetRef={howItWorksRef}
            viewBox="0 0 80 1000"
            d="M 40 20 C 18 170, 62 320, 40 480 C 18 640, 62 800, 40 970"
            nodes={[
              { x: 40, y: 150, progress: 0.14, icon: 'heart' },
              { x: 40, y: 500, progress: 0.5, icon: 'heart' },
              { x: 40, y: 850, progress: 0.84, icon: 'heart' },
            ]}
            className="pointer-events-none absolute -left-2 top-0 bottom-0 w-12 md:left-1/2 md:-translate-x-1/2 md:w-16"
          />

          {/* 01 — YOUR JOURNEY */}
          <div className="relative grid grid-cols-1 items-center gap-10 border-t border-[#E8DDF2] pt-14 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <ScrollReveal variant="fadeIn">
                <span className="font-serif text-5xl font-semibold text-[#C7B5D9]">
                  01
                </span>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
                  01 — YOUR JOURNEY
                </p>
              </ScrollReveal>
              <SplitHeading
                as="h3"
                text="Every place leaves a trace."
                delay={0.1}
                className="text-3xl sm:text-4xl font-semibold text-[#21172F]"
              />
              <ScrollReveal variant="fadeUp" delay={0.18}>
                <p className="text-sm sm:text-base leading-relaxed text-[#30213F]/75">
                  Record the cities you called home, the campuses you walked across, the
                  workplaces and seasons you wandered through — geocoded with exact
                  coordinates and timeframes.
                </p>
              </ScrollReveal>
            </div>

            <ScrollReveal
              variant="slideFromRight"
              delay={0.15}
              className="lg:col-span-7 lg:pl-8"
            >
              <div className="rounded-[2rem] border border-[#C7B5D9] bg-[#F3EAF7] p-6 sm:p-8 shadow-editorial">
                <div className="flex items-center justify-between">
                  <Badge variant="lavender">Personal Atlas</Badge>
                  <span className="text-xs text-[#30213F]/65">2018 — 2022</span>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#C7B5D9]/70 bg-[#FFF9FC] p-4">
                    <div className="flex items-center gap-2 text-xs text-[#A8324A] font-medium">
                      <MapPin className="h-3.5 w-3.5" />
                      College · New Delhi
                    </div>
                    <p className="mt-2 font-serif text-lg font-semibold text-[#21172F]">
                      Delhi University
                    </p>
                    <p className="mt-1 text-xs text-[#30213F]/65">
                      28.6880° N, 77.2116° E
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#C7B5D9]/70 bg-[#FFF9FC] p-4">
                    <div className="flex items-center gap-2 text-xs text-[#A8324A] font-medium">
                      <MapPin className="h-3.5 w-3.5" />
                      Travel · Jaipur
                    </div>
                    <p className="mt-2 font-serif text-lg font-semibold text-[#21172F]">
                      C-Scheme &amp; Old City
                    </p>
                    <p className="mt-1 text-xs text-[#30213F]/65">
                      26.9124° N, 75.7873° E
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* 02 — THEIR JOURNEY */}
          <div className="relative grid grid-cols-1 items-center gap-10 border-t border-[#E8DDF2] pt-14 lg:grid-cols-12">
            <ScrollReveal
              variant="slideFromLeft"
              delay={0.15}
              className="lg:col-span-7 order-2 lg:order-1 lg:pr-8"
            >
              <div className="rounded-[2rem] border border-[#C7B5D9] bg-gradient-to-br from-[#E8DDF2]/75 via-[#F3EAF7] to-[#E8BFCB]/40 p-6 sm:p-8 shadow-editorial">
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border border-[#C7B5D9]/70 bg-[#FFF9FC] px-4 py-3.5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C86B7E]">
                        2019 — 2021 · Home
                      </p>
                      <p className="font-serif text-base font-semibold text-[#21172F]">
                        Civil Lines, Delhi
                      </p>
                    </div>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#C86B7E]" />
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-[#C7B5D9]/70 bg-[#FFF9FC] px-4 py-3.5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C86B7E]">
                        2021 · Fellowship
                      </p>
                      <p className="font-serif text-base font-semibold text-[#21172F]">
                        Jaipur Architecture Residency
                      </p>
                    </div>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#A8324A]" />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <div className="lg:col-span-5 order-1 lg:order-2 lg:pl-8 space-y-4">
              <ScrollReveal variant="fadeIn">
                <span className="font-serif text-5xl font-semibold text-[#C7B5D9]">
                  02
                </span>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
                  02 — THEIR JOURNEY
                </p>
              </ScrollReveal>
              <SplitHeading
                as="h3"
                text="Another life. Another timeline."
                delay={0.1}
                className="text-3xl sm:text-4xl font-semibold text-[#21172F]"
              />
              <ScrollReveal variant="fadeUp" delay={0.18}>
                <p className="text-sm sm:text-base leading-relaxed text-[#30213F]/75">
                  Connect with another registered user by username or invite code — or
                  enter someone&apos;s chapters directly in Guest Mode to explore
                  instantly.
                </p>
              </ScrollReveal>
            </div>
          </div>

          {/* 03 — THE CROSSING */}
          <div className="relative grid grid-cols-1 items-center gap-10 border-t border-[#E8DDF2] pt-14 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <ScrollReveal variant="fadeIn">
                <span className="font-serif text-5xl font-semibold text-[#C7B5D9]">
                  03
                </span>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A8324A]">
                  03 — THE CROSSING
                </p>
              </ScrollReveal>
              <SplitHeading
                as="h3"
                text="Until the invisible becomes visible."
                delay={0.1}
                className="text-3xl sm:text-4xl font-semibold text-[#21172F]"
              />
              <ScrollReveal variant="fadeUp" delay={0.18}>
                <p className="text-sm sm:text-base leading-relaxed text-[#30213F]/75">
                  Our Haversine proximity and temporal overlap engine calculates exact
                  distances, overlapping months, and confidence scores across an
                  interactive map and parallel timeline.
                </p>
              </ScrollReveal>
            </div>

            <ScrollReveal
              variant="slideFromRight"
              delay={0.15}
              className="lg:col-span-7 lg:pl-8"
            >
              <div className="relative overflow-hidden rounded-[2rem] border border-[#30213F] bg-twilight p-7 sm:p-10 text-[#FFF9FC] shadow-midnight">
                <svg viewBox="0 0 460 140" className="w-full">
                  <motion.path
                    d="M 20 35 C 140 35, 175 70, 230 70 C 285 70, 320 105, 440 105"
                    fill="none"
                    stroke="#E8DDF2"
                    strokeWidth="2"
                    pathLength={1}
                    strokeDasharray="1"
                    initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                    whileInView={{ strokeDashoffset: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: prefersReduced ? 0 : 1.4 }}
                  />
                  <motion.path
                    d="M 20 105 C 140 105, 175 70, 230 70 C 285 70, 320 35, 440 35"
                    fill="none"
                    stroke="#C86B7E"
                    strokeWidth="2.6"
                    pathLength={1}
                    strokeDasharray="1"
                    initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                    whileInView={{ strokeDashoffset: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: prefersReduced ? 0 : 1.4, delay: 0.2 }}
                  />
                  <circle
                    cx="230"
                    cy="70"
                    r="10"
                    fill="#A8324A"
                    stroke="#FFF9FC"
                    strokeWidth="2.5"
                  />
                </svg>
                <div className="mt-4 flex items-center justify-between text-xs text-[#E8BFCB]">
                  <span>Jaipur · Mar–Oct 2021</span>
                  <span className="font-semibold text-[#FFF9FC]">
                    300 m apart · Strong possibility
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* EMOTIONAL INTERLUDE — WORD-BY-WORD MUTED LILAC TO MIDNIGHT PLUM */}
      <section
        ref={interludeRef}
        className="relative overflow-hidden border-y border-[#C7B5D9]/50 bg-[#F3EAF7] py-24 sm:py-28"
      >
        <div className="pointer-events-none absolute inset-0 opacity-45">
          <svg viewBox="0 0 1200 300" className="h-full w-full" preserveAspectRatio="none">
            <path
              d="M -40 180 C 260 40, 560 280, 900 110 C 1060 30, 1140 160, 1240 120"
              fill="none"
              stroke="#C86B7E"
              strokeWidth="2"
              strokeDasharray="5 6"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <ScrollReveal variant="fadeIn">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#A8324A]">
              The Red Thread
            </p>
          </ScrollReveal>

          {prefersReduced ? (
            <ScrollReveal variant="fadeIn" delay={0.1}>
              <blockquote className="mt-6 font-serif text-2xl font-normal leading-relaxed text-[#30213F] sm:text-4xl">
                {INTERLUDE_WORDS.join(' ')}
              </blockquote>
            </ScrollReveal>
          ) : (
            <blockquote className="mt-6 font-serif text-2xl font-normal leading-relaxed sm:text-4xl">
              {INTERLUDE_WORDS.map((word, idx) => (
                <ScrollWord
                  key={`${word}-${idx}`}
                  word={word}
                  index={idx}
                  total={INTERLUDE_WORDS.length}
                  progress={interludeScroll}
                />
              ))}
            </blockquote>
          )}
        </div>
      </section>

      {/* FINAL EDITORIAL CTA */}
      <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6 lg:px-8">
        <ScrollReveal variant="fadeUp">
          <div className="relative overflow-hidden rounded-[2.25rem] border border-[#C7B5D9] bg-gradient-to-br from-[#F3EAF7] via-[#E8DDF2]/80 to-[#E8BFCB]/40 p-10 sm:p-16 text-center shadow-editorial">
            <Sparkles className="mx-auto mb-4 h-7 w-7 text-[#A8324A]" />
            <SplitHeading
              as="h2"
              text="Every crossing has a story."
              className="text-4xl font-semibold text-[#21172F] sm:text-5xl"
            />
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-[#30213F]/75">
              Map the places you&apos;ve called home, compare timelines with someone
              special, and uncover the moments you nearly met.
            </p>
            <ScrollReveal variant="scaleIn" delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Button
                  size="lg"
                  onClick={handleDiscover}
                  className="crossing-pulse-node"
                >
                  Discover Your Crossings
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="secondary" size="lg" onClick={handleTryDemo}>
                  Launch Sample Story
                </Button>
              </div>
            </ScrollReveal>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
