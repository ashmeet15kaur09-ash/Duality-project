import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  ...props
}) => {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-gradient-to-r from-[#C91F3D] to-[#E63950] text-[#FFFDFD] shadow-crimson hover:brightness-110 active:scale-[0.99]',
    secondary:
      'bg-[#FCE8ED] text-[#C91F3D] hover:bg-[#f9d6df] border border-[#E63950]/15',
    outline:
      'border border-[#191923]/15 bg-[#FFFDFD] text-[#191923] hover:border-[#C91F3D]/40 hover:bg-[#FCE8ED]/35',
    ghost: 'text-[#191923] hover:bg-[#FCE8ED]/60 hover:text-[#C91F3D]',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-3.5 text-xs rounded-xl',
    md: 'h-11 px-5 text-sm rounded-xl',
    lg: 'h-12 px-7 text-base rounded-2xl',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E63950]/40 disabled:opacity-55 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};
