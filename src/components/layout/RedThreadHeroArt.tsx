import React from 'react';
import { motion } from 'framer-motion';

const FLOATING_NODES = [
  { x: 14, y: 26, label: 'New Delhi · 2019', delay: 0 },
  { x: 38, y: 66, label: 'Connaught Place · 2019', delay: 0.6 },
  { x: 64, y: 30, label: 'Jaipur · 2021', delay: 1.2 },
  { x: 84, y: 58, label: 'Chandigarh · 2022', delay: 1.8 },
];

export const RedThreadHeroArt: React.FC = () => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Soft radial rose aura */}
      <div className="absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#FCE8ED]/75 blur-3xl" />
      <div className="absolute bottom-[-140px] left-[-8%] h-[420px] w-[420px] rounded-full bg-[#E63950]/10 blur-3xl" />

      {/* Flowing animated SVG Red Thread */}
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="redThreadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C91F3D" stopOpacity="0.18" />
            <stop offset="30%" stopColor="#E63950" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#C91F3D" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#E63950" stopOpacity="0.15" />
          </linearGradient>
          <filter id="threadGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Secondary whisper thread */}
        <motion.path
          d="M -60 470 C 220 260, 440 590, 740 340 C 1020 110, 1210 490, 1500 240"
          fill="none"
          stroke="#FCE8ED"
          strokeWidth="2.5"
          pathLength={1}
          strokeDasharray="1"
          initial={{ strokeDashoffset: 1, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 0.9 }}
          transition={{ duration: 2.8, ease: 'easeInOut' }}
        />

        {/* Primary glowing red string */}
        <motion.path
          d="M -40 240 C 210 480, 470 120, 730 370 C 960 580, 1210 170, 1500 390"
          fill="none"
          stroke="url(#redThreadGrad)"
          strokeWidth="2.6"
          filter="url(#threadGlow)"
          pathLength={1}
          strokeDasharray="1"
          initial={{ strokeDashoffset: 1, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 2.4, ease: 'easeOut' }}
        />

        {/* Animated glowing pulse travelling along the thread */}
        <motion.path
          d="M -40 240 C 210 480, 470 120, 730 370 C 960 580, 1210 170, 1500 390"
          fill="none"
          stroke="#FFFDFD"
          strokeWidth="2"
          strokeDasharray="16 240"
          initial={{ strokeDashoffset: 256 }}
          animate={{ strokeDashoffset: -1200 }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* Floating location markers & glowing red particles */}
      {FLOATING_NODES.map((node) => (
        <motion.div
          key={node.label}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
          transition={{
            opacity: { delay: 0.6 + node.delay * 0.4, duration: 0.8 },
            y: {
              delay: node.delay,
              duration: 5 + node.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
          className="hidden md:flex absolute -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-[#E63950]/20 bg-[#FFFDFD]/85 px-3 py-1.5 shadow-sm backdrop-blur-md"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E63950] opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#C91F3D]" />
          </span>
          <span className="text-[11px] font-medium text-[#191923]/80">
            {node.label}
          </span>
        </motion.div>
      ))}

      {/* Subtle ambient crimson embers */}
      {[18, 32, 52, 71, 88].map((left, idx) => (
        <motion.span
          key={left}
          style={{ left: `${left}%`, top: `${22 + ((idx * 17) % 55)}%` }}
          animate={{ opacity: [0.2, 0.75, 0.2], scale: [1, 1.4, 1] }}
          transition={{
            duration: 3.5 + idx,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: idx * 0.5,
          }}
          className="absolute h-1.5 w-1.5 rounded-full bg-[#E63950]/50 shadow-[0_0_10px_#E63950]"
        />
      ))}
    </div>
  );
};
