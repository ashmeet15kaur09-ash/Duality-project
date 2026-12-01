import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SlideItem {
  id: string;
  eyebrow: string;
  headline: string;
  caption: string;
  visualType: 'map' | 'timeline' | 'globe';
}

const SLIDES: SlideItem[] = [
  {
    id: 'made-to-meet',
    eyebrow: 'Chapter I · Geography',
    headline: 'MADE TO MEET.',
    caption:
      'Two separate coordinates, drawn toward one another across neighborhoods, campuses, and quiet city corners.',
    visualType: 'map',
  },
  {
    id: 'before-you-knew',
    eyebrow: 'Chapter II · Time',
    headline: 'BEFORE YOU KNEW.',
    caption:
      'Overlapping seasons hidden in plain sight — months and years you both breathed the same city air.',
    visualType: 'timeline',
  },
  {
    id: 'smaller-world',
    eyebrow: 'Chapter III · Fate',
    headline: 'THE WORLD IS SMALLER THAN YOU THINK.',
    caption:
      'Watch two independent journeys curve across the globe and converge on the exact moments your paths nearly touched.',
    visualType: 'globe',
  },
];

export const HeroCarousel: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = SLIDES[index];

  const handlePrev = () =>
    setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const handleNext = () => setIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden bg-twilight py-20 sm:py-24 text-[#FFF9FC]"
    >
      {/* Atmospheric twilight glow */}
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#A8324A]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#E8DDF2]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Animated Slide Typography */}
          <div className="lg:col-span-6 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45 }}
                className="space-y-5"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#E8BFCB]">
                  {current.eyebrow}
                </p>
                <h2 className="font-serif text-4xl font-semibold leading-[1.04] tracking-tight text-[#FFF9FC] sm:text-6xl">
                  {current.headline}
                </h2>
                <p className="max-w-lg text-sm sm:text-base leading-relaxed text-[#E8DDF2]/85">
                  {current.caption}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Progress indicators & Prev/Next controls */}
            <div className="flex items-center justify-between gap-4 pt-4">
              <div className="flex items-center gap-2.5">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Show slide ${idx + 1}: ${s.headline}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === index
                        ? 'w-12 bg-[#C86B7E]'
                        : 'w-5 bg-[#C7B5D9]/35 hover:bg-[#C7B5D9]/70'
                    }`}
                  />
                ))}
                <span className="ml-2 text-xs text-[#C7B5D9]">
                  0{index + 1} / 0{SLIDES.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C7B5D9]/35 bg-[#30213F]/70 text-[#FFF9FC] hover:border-[#C86B7E] hover:bg-[#A8324A] transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C7B5D9]/35 bg-[#30213F]/70 text-[#FFF9FC] hover:border-[#C86B7E] hover:bg-[#A8324A] transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Slide Visual */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.visualType}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45 }}
                className="relative overflow-hidden rounded-[2rem] border border-[#C7B5D9]/30 bg-[#21172F]/80 p-6 sm:p-8 shadow-midnight"
              >
                {current.visualType === 'map' && (
                  <div className="aspect-[16/10] w-full relative flex items-center justify-center">
                    <svg viewBox="0 0 420 240" className="w-full h-full">
                      <circle cx="95" cy="155" r="7" fill="#E8DDF2" />
                      <circle cx="325" cy="80" r="7" fill="#E8BFCB" />
                      <motion.path
                        d="M 95 155 C 165 65, 250 190, 325 80"
                        fill="none"
                        stroke="#C86B7E"
                        strokeWidth="3"
                        pathLength={1}
                        strokeDasharray="1"
                        initial={{ strokeDashoffset: 1 }}
                        animate={{ strokeDashoffset: 0 }}
                        transition={{ duration: 1.5 }}
                      />
                      <circle cx="212" cy="124" r="10" fill="#A8324A" stroke="#FFF9FC" strokeWidth="2.5" />
                    </svg>
                    <div className="absolute left-6 bottom-5 rounded-xl border border-[#C7B5D9]/30 bg-[#30213F]/90 px-3 py-1.5 text-xs">
                      <span className="text-[#C7B5D9]">Origin A · </span>
                      <span className="font-semibold">Delhi University</span>
                    </div>
                    <div className="absolute right-6 top-5 rounded-xl border border-[#C7B5D9]/30 bg-[#30213F]/90 px-3 py-1.5 text-xs">
                      <span className="text-[#E8BFCB]">Origin B · </span>
                      <span className="font-semibold">Civil Lines</span>
                    </div>
                  </div>
                )}

                {current.visualType === 'timeline' && (
                  <div className="aspect-[16/10] w-full flex flex-col justify-center space-y-5">
                    <div className="rounded-2xl border border-[#C7B5D9]/30 bg-[#30213F]/80 p-4">
                      <div className="flex justify-between text-xs text-[#C7B5D9]">
                        <span>Person A Timeline</span>
                        <span>2018 — 2022</span>
                      </div>
                      <p className="mt-1 font-serif text-lg text-[#FFF9FC]">
                        Connaught Place &amp; Jaipur
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-3 text-xs text-[#E8BFCB]">
                      <span className="h-px flex-1 bg-[#A8324A]" />
                      <span className="rounded-full bg-[#A8324A] px-3 py-1 font-medium text-[#FFF9FC]">
                        8 months overlapped · 2021
                      </span>
                      <span className="h-px flex-1 bg-[#A8324A]" />
                    </div>
                    <div className="rounded-2xl border border-[#C86B7E]/35 bg-[#30213F]/80 p-4">
                      <div className="flex justify-between text-xs text-[#E8BFCB]">
                        <span>Person B Timeline</span>
                        <span>2019 — 2021</span>
                      </div>
                      <p className="mt-1 font-serif text-lg text-[#FFF9FC]">
                        Jaipur Fellowship &amp; Delhi
                      </p>
                    </div>
                  </div>
                )}

                {current.visualType === 'globe' && (
                  <div className="aspect-[16/10] w-full flex items-center justify-center relative">
                    <svg viewBox="0 0 360 220" className="w-full h-full">
                      <circle
                        cx="180"
                        cy="110"
                        r="86"
                        fill="none"
                        stroke="#C7B5D9"
                        strokeWidth="1"
                        opacity="0.45"
                      />
                      <ellipse
                        cx="180"
                        cy="110"
                        rx="42"
                        ry="86"
                        fill="none"
                        stroke="#C7B5D9"
                        strokeWidth="0.9"
                        opacity="0.35"
                      />
                      <ellipse
                        cx="180"
                        cy="110"
                        rx="86"
                        ry="30"
                        fill="none"
                        stroke="#C7B5D9"
                        strokeWidth="0.9"
                        opacity="0.35"
                      />
                      <motion.path
                        d="M 75 150 Q 180 35 285 95"
                        fill="none"
                        stroke="#C86B7E"
                        strokeWidth="2.8"
                        pathLength={1}
                        strokeDasharray="1"
                        initial={{ strokeDashoffset: 1 }}
                        animate={{ strokeDashoffset: 0 }}
                        transition={{ duration: 1.5 }}
                      />
                      <circle cx="180" cy="82" r="8" fill="#A8324A" stroke="#FFF9FC" strokeWidth="2.5" />
                    </svg>
                    <span className="absolute bottom-3 rounded-full border border-[#C7B5D9]/30 bg-[#30213F]/90 px-3.5 py-1 text-xs text-[#E8DDF2]">
                      Two paths converging across coordinates
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
