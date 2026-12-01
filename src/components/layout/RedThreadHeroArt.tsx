import React from 'react';
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useIsDesktop } from '@/lib/motion';

export const RedThreadHeroArt: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const { scrollY } = useScroll();
  const scrollOffset = useTransform(scrollY, [0, 600], [0, 36]);

  return (
    <motion.div
      style={
        !prefersReduced && isDesktop ? { y: scrollOffset } : undefined
      }
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Twilight lavender & dusty rose ambient halos */}
      <div className="absolute -top-36 right-[-8%] h-[500px] w-[500px] rounded-full bg-[#E8DDF2]/80 blur-3xl" />
      <div className="absolute bottom-[-160px] left-[-6%] h-[420px] w-[420px] rounded-full bg-[#E8BFCB]/45 blur-3xl" />

      {/* Organic flowing & subtly floating cherry thread */}
      <motion.svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-85"
        aria-hidden="true"
        animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
        transition={
          prefersReduced
            ? undefined
            : { duration: 9, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <defs>
          <linearGradient id="cherryThreadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C86B7E" stopOpacity="0.2" />
            <stop offset="35%" stopColor="#A8324A" stopOpacity="0.88" />
            <stop offset="70%" stopColor="#C86B7E" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#C7B5D9" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <motion.path
          d="M -60 500 C 240 300, 480 610, 780 370 C 1060 140, 1230 480, 1500 250"
          fill="none"
          stroke="#C7B5D9"
          strokeWidth="1.4"
          strokeDasharray="6 8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 1.4 }}
        />

        <motion.path
          d="M -40 265 C 220 490, 490 155, 760 390 C 980 560, 1220 200, 1500 400"
          fill="none"
          stroke="url(#cherryThreadGrad)"
          strokeWidth="2.4"
          pathLength={1}
          strokeDasharray="1"
          initial={prefersReduced ? { strokeDashoffset: 0, opacity: 1 } : { strokeDashoffset: 1, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: prefersReduced ? 0 : 2.3, ease: 'easeOut' }}
        />
      </motion.svg>
    </motion.div>
  );
};

interface HeroJourneyVisualProps {
  imageParallaxY?: MotionValue<number>;
}

/**
 * Editorial twilight journey visual for the right side of the split hero composition.
 */
export const HeroJourneyVisual: React.FC<HeroJourneyVisualProps> = ({
  imageParallaxY,
}) => {
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktop();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0.25 : 0.75, delay: 0.15 }}
      className="relative overflow-hidden rounded-[2rem] border border-[#C7B5D9] bg-twilight p-5 sm:p-7 text-[#FFF9FC] shadow-midnight"
    >
      {/* Subtle twilight glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#C86B7E]/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 h-52 w-52 rounded-full bg-[#E8DDF2]/15 blur-3xl" />

      {/* Top metadata bar */}
      <div className="relative z-10 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#C7B5D9]">
        <span>Two Timelines · One City</span>
        <span className="text-[#E8BFCB]">28.68° N · 77.21° E</span>
      </div>

      {/* Interactive-feel Twilight Skyline & Curved Red Thread Canvas */}
      <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#C7B5D9]/30 bg-[#21172F]">
        <motion.img
          src="/images/hero-twilight.jpg"
          alt="Two distant silhouettes overlooking a twilight city skyline connected by a thread"
          style={
            !prefersReduced && isDesktop && imageParallaxY
              ? { y: imageParallaxY, scale: 1.08 }
              : undefined
          }
          className="absolute inset-0 h-full w-full object-cover object-[86%_center] opacity-90"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#21172F]/80 via-[#30213F]/20 to-[#21172F]/35" />

        <svg viewBox="0 0 480 360" className="relative z-10 h-full w-full">
          {[90, 180, 270].map((y) => (
            <line
              key={`h-${y}`}
              x1="0"
              y1={y}
              x2="480"
              y2={y}
              stroke="#E8DDF2"
              strokeWidth="0.5"
              strokeOpacity="0.12"
            />
          ))}

          {/* Curved Glowing Cherry Red Thread connecting the two figures */}
          <motion.path
            d="M 62 245 C 145 280, 200 132, 248 162 C 296 192, 355 82, 416 116"
            fill="none"
            stroke="#C86B7E"
            strokeWidth="2.8"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: prefersReduced ? 0 : 2.2, ease: 'easeInOut' }}
            style={{ filter: 'drop-shadow(0 0 12px rgba(200,107,126,0.95))' }}
          />
        </svg>

        {/* Location Card A (Bottom Left) */}
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
          transition={
            prefersReduced
              ? undefined
              : { duration: 5, repeat: Infinity, ease: 'easeInOut' }
          }
          className="z-20 absolute left-4 bottom-4 rounded-2xl border border-[#C7B5D9]/35 bg-[#30213F]/85 px-3.5 py-2.5 backdrop-blur-md"
        >
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E8BFCB]">
            Person A · 2018–2022
          </span>
          <p className="font-serif text-sm font-semibold text-[#FFF9FC]">
            New Delhi
          </p>
        </motion.div>

        {/* Crossing Point Center */}
        <div className="z-20 absolute left-[52%] top-[45%] -translate-x-1/2 -translate-y-1/2">
          <span className="relative flex h-8 w-8 items-center justify-center">
            {!prefersReduced && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C86B7E]/60" />
            )}
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#FFF9FC] bg-[#A8324A] text-[10px] text-[#FFF9FC] shadow-cherry">
              ✦
            </span>
          </span>
        </div>

        {/* Location Card B (Top Right) */}
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
          transition={
            prefersReduced
              ? undefined
              : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
          }
          className="z-20 absolute right-4 top-4 rounded-2xl border border-[#C7B5D9]/35 bg-[#30213F]/85 px-3.5 py-2.5 backdrop-blur-md text-right"
        >
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C7B5D9]">
            Person B · 2019–2021
          </span>
          <p className="font-serif text-sm font-semibold text-[#FFF9FC]">
            Jaipur &amp; Delhi
          </p>
        </motion.div>
      </div>

      {/* Bottom timeline fragment */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E8DDF2]/85">
        <span className="font-serif italic text-[#E8BFCB]">
          &ldquo;2.1 km apart · 2019–2021 overlap&rdquo;
        </span>
        <span className="rounded-full border border-[#C86B7E]/45 bg-[#A8324A]/25 px-3 py-1 text-[11px] font-medium text-[#FFF9FC]">
          Possible Crossing
        </span>
      </div>
    </motion.div>
  );
};
