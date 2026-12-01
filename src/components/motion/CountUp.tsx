import React, { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';

interface CountUpProps {
  value: number;
  duration?: number;
  enabled?: boolean;
}

export const CountUp: React.FC<CountUpProps> = ({
  value,
  duration = 0.95,
  enabled = true,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(() =>
    prefersReduced ? value : 0
  );

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!enabled || !inView) return;

    const controls = animate(0, value, {
      duration,
      ease: EASE_EDITORIAL,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, duration, inView, enabled, prefersReduced]);

  return <span ref={ref}>{prefersReduced ? value : display}</span>;
};
