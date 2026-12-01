import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useIsDesktop } from '@/lib/motion';

interface ParallaxProps {
  children: React.ReactNode;
  speed?: number; // px range from -speed to +speed
  className?: string;
}

export const Parallax: React.FC<ParallaxProps> = ({
  children,
  speed = 30,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const disabled = Boolean(prefersReduced) || !isDesktop;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed]);

  if (disabled) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, willChange: 'transform' }}>
        {children}
      </motion.div>
    </div>
  );
};
