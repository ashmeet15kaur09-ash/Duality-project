import React from 'react';
import { motion, useReducedMotion, Variants } from 'framer-motion';
import {
  DEFAULT_VIEWPORT,
  DURATION,
  EASE_EDITORIAL,
  MOTION_VARIANTS,
  RevealVariantName,
  STAGGER,
} from '@/lib/motion';

interface StaggerGroupProps {
  children: React.ReactNode;
  stagger?: number;
  delayChildren?: number;
  amount?: number | 'some' | 'all';
  once?: boolean;
  className?: string;
}

export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  stagger = STAGGER.list,
  delayChildren = 0,
  amount = DEFAULT_VIEWPORT.amount,
  once = true,
  className,
}) => {
  const prefersReduced = useReducedMotion();

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReduced ? 0 : stagger,
        delayChildren: prefersReduced ? 0 : delayChildren,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount, margin: DEFAULT_VIEWPORT.margin }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerItemProps {
  children: React.ReactNode;
  variant?: Exclude<RevealVariantName, 'blurIn'>;
  className?: string;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  variant = 'fadeUp',
  className,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <motion.div
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 0.2 } },
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  const base = MOTION_VARIANTS[variant];
  const itemVariants: Variants = {
    hidden: base.hidden,
    visible: {
      ...base.visible,
      transition: { duration: DURATION.base, ease: EASE_EDITORIAL },
    },
  };

  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
};
