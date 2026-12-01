import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { DURATION, EASE_EDITORIAL } from '@/lib/motion';
import { cn } from '@/lib/utils';

type HeadingLevel = 'h1' | 'h2' | 'h3';

interface SplitHeadingProps {
  text: string;
  as?: HeadingLevel;
  className?: string;
  delay?: number;
  highlightWord?: string;
  highlightClassName?: string;
  immediate?: boolean;
}

export const SplitHeading: React.FC<SplitHeadingProps> = ({
  text,
  as = 'h2',
  className,
  delay = 0,
  highlightWord,
  highlightClassName = 'italic text-[#A8324A]',
  immediate = false,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const inView = useInView(headingRef, {
    once: true,
    amount: 0.15,
  });
  const prefersReduced = useReducedMotion();
  const Tag = as;
  const words = text.trim().split(/\s+/);
  const shouldReveal = immediate || inView || Boolean(prefersReduced);

  if (prefersReduced) {
    return (
      <Tag ref={headingRef} aria-label={text} className={cn('font-serif', className)}>
        {words.map((word, idx) => {
          const isHighlighted =
            highlightWord &&
            word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() ===
              highlightWord.toLowerCase();
          return (
            <React.Fragment key={`${word}-${idx}`}>
              <span className={isHighlighted ? highlightClassName : undefined}>
                {word}
              </span>
              {idx < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </Tag>
    );
  }

  return (
    <Tag ref={headingRef} aria-label={text} className={cn('font-serif', className)}>
      {words.map((word, idx) => {
        const isHighlighted =
          highlightWord &&
          word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() ===
            highlightWord.toLowerCase();

        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span
              aria-hidden="true"
              className="inline-block overflow-hidden align-bottom pb-[0.06em]"
            >
              <motion.span
                className={cn(
                  'inline-block',
                  isHighlighted ? highlightClassName : undefined
                )}
                initial={{ y: '105%', opacity: 0 }}
                animate={
                  shouldReveal
                    ? { y: '0%', opacity: 1 }
                    : { y: '105%', opacity: 0 }
                }
                transition={{
                  duration: DURATION.base,
                  delay: delay + idx * 0.045,
                  ease: EASE_EDITORIAL,
                }}
              >
                {word}
              </motion.span>
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </Tag>
  );
};
