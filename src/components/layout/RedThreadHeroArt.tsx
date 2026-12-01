import React from 'react';
import { motion } from 'framer-motion';

export const RedThreadHeroArt: React.FC = () => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Twilight lavender & dusty rose ambient halos */}
      <div className="absolute -top-36 right-[-8%] h-[500px] w-[500px] rounded-full bg-[#E8DDF2]/80 blur-3xl" />
      <div className="absolute bottom-[-160px] left-[-6%] h-[420px] w-[420px] rounded-full bg-[#E8BFCB]/45 blur-3xl" />

      {/* Organic flowing & subtly floating cherry thread */}
      <motion.svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-85"
        aria-hidden="true"
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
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
          initial={{ strokeDashoffset: 1, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 2.3, ease: 'easeOut' }}
        />
      </motion.svg>
    </div>
  );
};

/**
 * Editorial twilight journey visual for the right side of the split hero composition.
 */
export const HeroJourneyVisual: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: 0.15 }}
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

      {/* Interactive-feel Map & Curved Red Thread Canvas */}
      <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#C7B5D9]/25 bg-[#21172F]/90">
        <svg viewBox="0 0 480 360" className="h-full w-full">
          {/* Latitude & Longitude Grid */}
          {[60, 120, 180, 240, 300].map((y) => (
            <line
              key={`h-${y}`}
              x1="0"
              y1={y}
              x2="480"
              y2={y}
              stroke="#C7B5D9"
              strokeWidth="0.6"
              strokeOpacity="0.2"
            />
          ))}
          {[80, 160, 240, 320, 400].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="360"
              stroke="#C7B5D9"
              strokeWidth="0.6"
              strokeOpacity="0.2"
            />
          ))}

          {/* Soft Lavender Map Contours */}
          <path
            d="M 35 280 Q 120 200 205 225 T 340 155 T 450 205"
            fill="none"
            stroke="#E8DDF2"
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.08"
          />

          {/* Orbit rings */}
          <circle
            cx="240"
            cy="165"
            r="96"
            fill="none"
            stroke="#C7B5D9"
            strokeWidth="0.8"
            strokeDasharray="4 6"
            opacity="0.35"
          />

          {/* Person A trajectory */}
          <path
            d="M 90 245 C 145 190, 195 160, 240 165"
            fill="none"
            stroke="#E8DDF2"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            opacity="0.65"
          />

          {/* Person B trajectory */}
          <path
            d="M 385 110 C 330 140, 285 170, 240 165"
            fill="none"
            stroke="#E8BFCB"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            opacity="0.65"
          />

          {/* Curved Cherry Red Thread */}
          <motion.path
            d="M 90 245 C 140 295, 200 120, 240 165 C 280 210, 340 65, 385 110"
            fill="none"
            stroke="#C86B7E"
            strokeWidth="2.8"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 2.2, ease: 'easeInOut' }}
            style={{ filter: 'drop-shadow(0 0 10px rgba(168,50,74,0.8))' }}
          />
        </svg>

        {/* Location Card A (Bottom Left) */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-4 bottom-4 rounded-2xl border border-[#C7B5D9]/35 bg-[#30213F]/90 px-3.5 py-2.5 backdrop-blur-md"
        >
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E8BFCB]">
            Person A · 2018–2022
          </span>
          <p className="font-serif text-sm font-semibold text-[#FFF9FC]">
            New Delhi
          </p>
        </motion.div>

        {/* Crossing Point Center */}
        <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
          <span className="relative flex h-8 w-8 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C86B7E]/60" />
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#FFF9FC] bg-[#A8324A] text-[10px] text-[#FFF9FC] shadow-cherry">
              ✦
            </span>
          </span>
        </div>

        {/* Location Card B (Top Right) */}
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-4 top-4 rounded-2xl border border-[#C7B5D9]/35 bg-[#30213F]/90 px-3.5 py-2.5 backdrop-blur-md text-right"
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
