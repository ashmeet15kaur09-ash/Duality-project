import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { EASE_EDITORIAL } from '@/lib/motion';

export interface ScrollThreadNode {
  x: number;
  y: number;
  /** Scroll progress threshold (0 to 1) at which this node pops in */
  progress: number;
  icon?: 'heart' | 'dot';
}

interface ScrollThreadProps {
  d: string;
  viewBox: string;
  className?: string;
  strokeWidth?: number;
  nodes?: ScrollThreadNode[];
  targetRef?: React.RefObject<HTMLElement>;
  offset?: NonNullable<Parameters<typeof useScroll>[0]>['offset'];
}

export const ScrollThread: React.FC<ScrollThreadProps> = ({
  d,
  viewBox,
  className,
  strokeWidth = 2.5,
  nodes = [],
  targetRef,
  offset = ['start 75%', 'end 65%'],
}) => {
  const localRef = useRef<HTMLDivElement>(null);
  const refToTrack = targetRef ?? localRef;
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: refToTrack,
    offset,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
  });

  const [reachedIndex, setReachedIndex] = useState<number>(-1);

  const updateReached = (latest: number) => {
    if (prefersReduced) return;
    let maxIdx = -1;
    nodes.forEach((n, idx) => {
      if (latest >= n.progress) maxIdx = idx;
    });
    setReachedIndex((prev) => (prev === maxIdx ? prev : maxIdx));
  };

  useMotionValueEvent(smoothProgress, 'change', updateReached);

  useEffect(() => {
    updateReached(smoothProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [vbWidth, vbHeight] = useMemo(() => {
    const parts = viewBox.trim().split(/\s+/).map(Number);
    return [parts[2] || 100, parts[3] || 100];
  }, [viewBox]);

  return (
    <div ref={localRef} className={className} aria-hidden="true">
      <svg
        viewBox={viewBox}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        {/* Faint guide rail */}
        <path
          d={d}
          fill="none"
          stroke="#C7B5D9"
          strokeOpacity="0.35"
          strokeWidth={Math.max(1, strokeWidth - 1)}
          strokeDasharray="4 6"
        />

        {/* Scroll-drawn glowing Cherry Red thread */}
        {prefersReduced ? (
          <path
            d={d}
            fill="none"
            stroke="#A8324A"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 8px rgba(168,50,74,0.45))' }}
          />
        ) : (
          <motion.path
            d={d}
            fill="none"
            stroke="#A8324A"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            style={{
              pathLength: smoothProgress,
              filter: 'drop-shadow(0 0 10px rgba(168,50,74,0.55))',
            }}
          />
        )}
      </svg>

      {/* Percentage-positioned circular nodes that never distort */}
      {nodes.map((node, idx) => {
        const active = prefersReduced || reachedIndex >= idx;
        const leftPct = (node.x / vbWidth) * 100;
        const topPct = (node.y / vbHeight) * 100;

        return (
          <motion.span
            key={`${node.x}-${node.y}-${idx}`}
            data-thread-node={node.icon || 'dot'}
            data-active={active ? 'true' : 'false'}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
            }}
            initial={false}
            animate={{
              scale: active ? 1 : 0,
              opacity: active ? 1 : 0,
              x: '-50%',
              y: '-50%',
            }}
            transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
            className={
              node.icon === 'heart'
                ? 'absolute flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#A8324A] bg-[#FFF9FC] text-xs text-[#A8324A] shadow-cherry'
                : 'absolute h-3.5 w-3.5 rounded-full border-2 border-[#A8324A] bg-[#FFF9FC]'
            }
          >
            {node.icon === 'heart' ? '♥' : null}
          </motion.span>
        );
      })}
    </div>
  );
};
