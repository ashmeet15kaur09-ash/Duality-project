import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface AnimatedCounterProps {
  target: number;
  durationMs?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  durationMs = 1100,
}) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target === 0) {
      setValue(0);
      return;
    }
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return <>{value}</>;
};

interface RevealOverlayProps {
  personAName: string;
  personBName: string;
  onComplete: () => void;
}

export const RevealOverlay: React.FC<RevealOverlayProps> = ({
  personAName,
  personBName,
  onComplete,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 2100);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-[#263D32] px-6 text-center text-[#F5F0E6]"
    >
      <div className="relative w-full max-w-xl">
        <div className="mb-8 flex items-center justify-between text-xs font-medium uppercase tracking-[0.2em] text-[#D9CBB7]">
          <span>{personAName}</span>
          <span className="text-[#B68B53]">Tracing Connection</span>
          <span>{personBName}</span>
        </div>

        <svg viewBox="0 0 600 120" className="w-full overflow-visible">
          <motion.circle
            cx="24"
            cy="60"
            r="7"
            fill="#F5F0E6"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          />
          <motion.circle
            cx="576"
            cy="60"
            r="7"
            fill="#B68B53"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          />
          <motion.path
            d="M 24 60 C 160 10, 220 110, 300 60 C 380 10, 440 110, 576 60"
            fill="none"
            stroke="#C66B58"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            style={{ filter: 'drop-shadow(0 0 8px rgba(198,107,88,0.55))' }}
          />
          <motion.circle
            cx="300"
            cy="60"
            r="9"
            fill="#C66B58"
            stroke="#F5F0E6"
            strokeWidth="2.5"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.3, 1], opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.5 }}
          />
        </svg>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-8 font-serif text-xl sm:text-2xl italic text-[#F5F0E6]"
        >
          Comparing coordinates, distances, and overlapping seasons...
        </motion.p>

        <button
          type="button"
          onClick={onComplete}
          className="mt-6 text-xs text-[#D9CBB7] hover:text-[#F5F0E6] transition"
        >
          Skip intro
        </button>
      </div>
    </motion.div>
  );
};
