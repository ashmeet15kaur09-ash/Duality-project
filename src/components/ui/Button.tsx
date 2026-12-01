import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'midnight' | 'secondary' | 'outline' | 'ghost' | 'danger';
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
      'bg-[#A8324A] text-[#FFF9FC] shadow-cherry hover:bg-[#8E283D] hover:-translate-y-0.5 active:translate-y-0',
    midnight:
      'bg-[#21172F] text-[#FFF9FC] shadow-midnight hover:bg-[#30213F] hover:-translate-y-0.5 active:translate-y-0',
    secondary:
      'bg-[#F3EAF7] text-[#30213F] border border-[#C7B5D9] hover:bg-[#E8DDF2] hover:border-[#A8324A]/40 hover:-translate-y-0.5',
    outline:
      'border border-[#C7B5D9] bg-[#FFF9FC] text-[#30213F] hover:border-[#30213F]/50 hover:bg-[#F3EAF7]',
    ghost: 'text-[#30213F] hover:bg-[#E8DDF2]/75 hover:text-[#A8324A]',
    danger: 'bg-[#A8324A] text-[#FFF9FC] hover:bg-[#8A2338]',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-4 text-xs rounded-full',
    md: 'h-11 px-5 text-sm rounded-full',
    lg: 'h-12 px-7 text-base rounded-full',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8324A]/35 disabled:opacity-55 disabled:pointer-events-none',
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
