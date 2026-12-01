import React from 'react';
import { cn } from '@/lib/utils';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={cn(
      'rounded-2xl border border-[#191923]/8 bg-[#FFFDFD] shadow-editorial transition-all duration-300',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'crimson' | 'rose' | 'charcoal' | 'outline' | 'amber';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'rose',
  ...props
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    crimson: 'bg-[#C91F3D] text-[#FFFDFD]',
    rose: 'bg-[#FCE8ED] text-[#C91F3D] border border-[#E63950]/15',
    charcoal: 'bg-[#191923] text-[#FFFDFD]',
    outline: 'border border-[#191923]/15 text-[#777783] bg-[#FFFDFD]',
    amber: 'bg-amber-50 text-amber-800 border border-amber-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium tracking-wide',
        styles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'animate-pulse rounded-xl bg-gradient-to-r from-[#FCE8ED]/60 via-[#f6dde3] to-[#FCE8ED]/60',
      className
    )}
  />
);
