import React from 'react';
import { cn } from '@/lib/utils';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={cn(
      'rounded-3xl border border-[#C7B5D9]/70 bg-[#FFF9FC] shadow-editorial transition-all duration-300',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'cherry' | 'lavender' | 'midnight' | 'rose' | 'outline';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'lavender',
  ...props
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    cherry: 'bg-[#A8324A] text-[#FFF9FC]',
    lavender: 'bg-[#E8DDF2] text-[#30213F] border border-[#C7B5D9]',
    midnight: 'bg-[#21172F] text-[#FFF9FC]',
    rose: 'bg-[#E8BFCB]/60 text-[#A8324A] border border-[#C86B7E]/40',
    outline: 'border border-[#C7B5D9] text-[#30213F]/75 bg-[#FFF9FC]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide',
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
      'animate-pulse rounded-2xl bg-gradient-to-r from-[#F3EAF7] via-[#E8DDF2] to-[#F3EAF7]',
      className
    )}
  />
);
