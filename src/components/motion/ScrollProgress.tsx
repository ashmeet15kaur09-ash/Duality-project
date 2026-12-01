import React from 'react';
import { useLocation } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';

export const ScrollProgress: React.FC = () => {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 32,
    restDelta: 0.001,
  });

  if (pathname === '/auth' || prefersReduced) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#C86B7E] via-[#A8324A] to-[#C86B7E]"
    />
  );
};
