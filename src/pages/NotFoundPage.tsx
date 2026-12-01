import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ScrollReveal, SplitHeading } from '@/components/motion';
import { EASE_EDITORIAL } from '@/lib/motion';

export const NotFoundPage: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <span className="font-serif text-7xl font-semibold text-[#C7B5D9]">404</span>

      {/* Short red thread that draws itself and frays into two delicate strands */}
      <svg viewBox="0 0 260 44" className="mt-3 h-10 w-56 overflow-visible" aria-hidden="true">
        <motion.path
          d="M 16 22 C 64 10, 114 34, 174 22"
          fill="none"
          stroke="#A8324A"
          strokeWidth="2.4"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          initial={prefersReduced ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.85, ease: EASE_EDITORIAL }}
        />
        {/* Fraying upper strand */}
        <motion.path
          d="M 174 22 C 198 18, 222 8, 244 10"
          fill="none"
          stroke="#C86B7E"
          strokeWidth="1.6"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          initial={prefersReduced ? { strokeDashoffset: 0, y: -2 } : { strokeDashoffset: 1, y: 0 }}
          animate={{ strokeDashoffset: 0, y: -2 }}
          transition={{
            duration: prefersReduced ? 0 : 0.55,
            delay: prefersReduced ? 0 : 0.72,
            ease: EASE_EDITORIAL,
          }}
        />
        {/* Fraying lower strand */}
        <motion.path
          d="M 174 22 C 198 26, 222 36, 244 34"
          fill="none"
          stroke="#C86B7E"
          strokeWidth="1.6"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          initial={prefersReduced ? { strokeDashoffset: 0, y: 2 } : { strokeDashoffset: 1, y: 0 }}
          animate={{ strokeDashoffset: 0, y: 2 }}
          transition={{
            duration: prefersReduced ? 0 : 0.55,
            delay: prefersReduced ? 0 : 0.72,
            ease: EASE_EDITORIAL,
          }}
        />
      </svg>

      <SplitHeading
        as="h1"
        text="This thread wandered off the map."
        immediate
        className="mt-4 text-3xl font-semibold text-[#21172F] sm:text-4xl"
      />

      <ScrollReveal variant="fadeUp" delay={0.18}>
        <p className="mt-3 text-sm text-[#30213F]/70">
          The page you are looking for doesn&apos;t exist or may have moved. Let&apos;s
          guide you back to familiar coordinates.
        </p>
      </ScrollReveal>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="secondary">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Button>
        </Link>
        <Link to="/results/demo">
          <Button>
            <Compass className="h-4 w-4" />
            Explore Demo Crossings
          </Button>
        </Link>
      </div>
    </div>
  );
};
