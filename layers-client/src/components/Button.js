import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../utils/cn'; // Assuming utils/cn exists, if not I will create it or use simple template literals

const Button = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  isLoading = false,
  type = 'button',
  fullWidth = false,
  icon: Icon
}) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus:outline-none focus:ring-2 focus:ring-offset-2';

  const variants = {
    primary: 'bg-primary-royal text-text-light hover:bg-primary-dark shadow-lg shadow-primary-royal/30 focus:ring-primary-royal',
    secondary: 'bg-primary-surface text-primary-royal hover:bg-primary-light border border-transparent focus:ring-primary-royal',
    outline: 'bg-transparent border-2 border-primary-royal text-primary-royal hover:bg-primary-royal hover:text-white focus:ring-primary-royal',
    ghost: 'bg-transparent text-text-secondary hover:bg-slate-100 hover:text-primary-royal focus:ring-slate-200',
    danger: 'bg-accent-red text-white hover:bg-red-600 shadow-lg shadow-accent-red/30 focus:ring-accent-red',
    shimmer: 'relative overflow-hidden bg-primary-royal text-white shadow-glow hover:shadow-lg transition-all animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-primary-royal via-primary-light to-primary-royal',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-base',
    xl: 'px-10 py-4 text-lg',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        fullWidth ? 'w-full' : '',
        className
      )}
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading...
        </>
      ) : (
        <>
          {Icon && <Icon className="mr-2 h-4 w-4" />}
          {children}
        </>
      )}
    </button>
  );
};

export default Button;

