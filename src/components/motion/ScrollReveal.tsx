import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  DEFAULT_VIEWPORT,
  DURATION,
  EASE_EDITORIAL,
  MOTION_VARIANTS,
  RevealVariantName,
  useIsDesktop,
} from '@/lib/motion';

type MotionTag = 'div' | 'section' | 'article' | 'header' | 'footer' | 'span' | 'p';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariantName;
  delay?: number;
  as?: MotionTag;
  amount?: number | 'some' | 'all';
  once?: boolean;
  className?: string;
}

const MOTION_ELEMENTS: Record<MotionTag, typeof motion.div> = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  footer: motion.footer,
  span: motion.span,
  p: motion.p,
};

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fadeUp',
  delay = 0,
  as = 'div',
  amount = DEFAULT_VIEWPORT.amount,
  once = true,
  className,
}) => {
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const Component = MOTION_ELEMENTS[as] || motion.div;

  if (prefersReduced) {
    return (
      <Component
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once, amount }}
        transition={{ duration: 0.25 }}
        className={className}
      >
        {children}
      </Component>
    );
  }

  // blurIn is headings-only & desktop-only; degrade to fadeUp on mobile
  const effectiveVariant: RevealVariantName =
    variant === 'blurIn' && !isDesktop ? 'fadeUp' : variant;
  const chosen = MOTION_VARIANTS[effectiveVariant];

  return (
    <Component
      variants={chosen}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount, margin: DEFAULT_VIEWPORT.margin }}
      transition={{
        duration: DURATION.base,
        delay,
        ease: EASE_EDITORIAL,
      }}
      className={className}
    >
      {children}
    </Component>
  );
};
