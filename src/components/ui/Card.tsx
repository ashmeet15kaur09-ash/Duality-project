import React from 'react';
import { cn } from '@/lib/utils';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={cn(
      'rounded-2xl border border-[#D9CBB7] bg-[#EDE4D5]/60 shadow-editorial transition-all duration-300',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'forest' | 'sage' | 'terracotta' | 'gold' | 'outline';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'sage',
  ...props
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    forest: 'bg-[#263D32] text-[#F5F0E6]',
    sage: 'bg-[#DCE4D8] text-[#263D32] border border-[#263D32]/15',
    terracotta:
      'bg-[#C66B58]/15 text-[#9A4736] border border-[#C66B58]/35',
    gold: 'bg-[#B68B53]/15 text-[#7A592D] border border-[#B68B53]/35',
    outline: 'border border-[#D9CBB7] text-[#6E6A60] bg-[#F5F0E6]',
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
      'animate-pulse rounded-xl bg-gradient-to-r from-[#EDE4D5] via-[#E3D7C3] to-[#EDE4D5]',
      className
    )}
  />
);
