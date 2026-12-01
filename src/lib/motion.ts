import { useEffect, useState } from 'react';
import type { Transition, Variants } from 'framer-motion';

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.4,
  base: 0.7,
  slow: 1.0,
} as const;

export const DISTANCE = {
  sm: 16,
  md: 32,
  lg: 56,
} as const;

export const STAGGER = {
  list: 0.08,
  card: 0.12,
} as const;

export const DEFAULT_VIEWPORT = {
  once: true,
  amount: 0.25,
  margin: '0px 0px -10% 0px',
} as const;

export const TRANSITION_EDITORIAL: Transition = {
  duration: DURATION.base,
  ease: EASE_EDITORIAL,
};

export type RevealVariantName =
  | 'fadeUp'
  | 'fadeIn'
  | 'slideFromLeft'
  | 'slideFromRight'
  | 'scaleIn'
  | 'blurIn';

export const MOTION_VARIANTS: Record<RevealVariantName, Variants> = {
  fadeUp: {
    hidden: { opacity: 0, y: DISTANCE.md },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
    },
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
    },
  },
  slideFromLeft: {
    hidden: { opacity: 0, x: -DISTANCE.md },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
    },
  },
  slideFromRight: {
    hidden: { opacity: 0, x: DISTANCE.md },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
    },
  },
  scaleIn: {
    hidden: { opacity: 0, scale: 0.96 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
    },
  },
  blurIn: {
    hidden: { opacity: 0, filter: 'blur(6px)', y: DISTANCE.sm },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
    },
  },
};

export function useIsDesktop(minWidthPx = 768): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia(`(min-width: ${minWidthPx}px)`).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(`(min-width: ${minWidthPx}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [minWidthPx]);

  return isDesktop;
}
