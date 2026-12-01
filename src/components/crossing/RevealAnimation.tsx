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
  crossingCount: number;
  samplePlaces?: string[];
  onComplete: () => void;
}

export const RevealOverlay: React.FC<RevealOverlayProps> = ({
  personAName,
  personBName,
  crossingCount,
  samplePlaces = [],
  onComplete,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 2500);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-twilight px-6 text-center text-[#FFF9FC]"
    >
      <div className="relative w-full max-w-2xl space-y-7">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.22em] text-[#C7B5D9]"
        >
          <span>{personAName}</span>
          <span className="text-[#E8BFCB]">Invisible Thread</span>
          <span>{personBName}</span>
        </motion.div>

        <svg viewBox="0 0 600 120" className="w-full overflow-visible">
          <motion.circle
            cx="24"
            cy="60"
            r="7"
            fill="#E8DDF2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          />
          <motion.circle
            cx="576"
            cy="60"
            r="7"
            fill="#E8BFCB"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          />
          <motion.path
            d="M 24 60 C 160 10, 220 110, 300 60 C 380 10, 440 110, 576 60"
            fill="none"
            stroke="#C86B7E"
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 1.35, ease: 'easeInOut' }}
            style={{ filter: 'drop-shadow(0 0 12px rgba(200,107,126,0.75))' }}
          />
          <motion.circle
            cx="300"
            cy="60"
            r="10"
            fill="#A8324A"
            stroke="#FFF9FC"
            strokeWidth="2.5"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.35, 1], opacity: 1 }}
            transition={{ delay: 0.95, duration: 0.5 }}
          />
        </svg>

        {/* Gradual locations & dates fade-in */}
        {samplePlaces.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {samplePlaces.slice(0, 3).map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="rounded-full border border-[#C7B5D9]/35 bg-[#30213F]/80 px-3 py-1 text-xs text-[#E8DDF2]"
              >
                {label}
              </span>
            ))}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.5 }}
          className="space-y-2"
        >
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FFF9FC]">
            {crossingCount > 0 ? 'Your paths crossed.' : 'Every journey leaves a trace.'}
          </h2>
          <p className="text-sm sm:text-base text-[#E8BFCB]">
            {crossingCount} {crossingCount === 1 ? 'moment' : 'moments'}. 2 lives. 1
            invisible connection.
          </p>
        </motion.div>

        <button
          type="button"
          onClick={onComplete}
          className="text-xs text-[#C7B5D9] hover:text-[#FFF9FC] transition"
        >
          Skip intro
        </button>
      </div>
    </motion.div>
  );
};
