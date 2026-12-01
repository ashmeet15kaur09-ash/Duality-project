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
      'bg-[#263D32] text-[#F5F0E6] shadow-forest hover:bg-[#1D3027] hover:-translate-y-0.5 active:translate-y-0',
    secondary:
      'bg-[#F5F0E6] text-[#263D32] border border-[#263D32]/40 hover:bg-[#DCE4D8]/65 hover:border-[#263D32] hover:-translate-y-0.5',
    outline:
      'border border-[#D9CBB7] bg-[#F5F0E6] text-[#30302D] hover:border-[#263D32]/50 hover:bg-[#EDE4D5]/70',
    ghost: 'text-[#30302D] hover:bg-[#EDE4D5]/80 hover:text-[#263D32]',
    danger: 'bg-[#9E3F32] text-[#F5F0E6] hover:bg-[#843328]',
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
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#263D32]/35 disabled:opacity-55 disabled:pointer-events-none',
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
