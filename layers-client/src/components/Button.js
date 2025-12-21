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
    primary: 'bg-gradient-primary text-white hover:shadow-glow-lg shadow-glow focus:ring-primary genz-button',
    secondary: 'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30 focus:ring-primary',
    outline: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white focus:ring-primary genz-button',
    ghost: 'bg-transparent text-text-secondary hover:bg-primary/10 hover:text-primary focus:ring-primary/20',
    danger: 'bg-accent-red text-white hover:bg-red-600 shadow-lg shadow-accent-red/30 focus:ring-accent-red genz-button',
    shimmer: 'relative overflow-hidden bg-gradient-primary text-white shadow-glow hover:shadow-glow-lg transition-all animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-primary via-primary-light to-primary genz-button',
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

