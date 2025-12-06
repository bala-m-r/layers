import React from 'react';

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, type = 'button' }) => {
  const baseClasses = 'px-6 py-2 rounded font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary-royal text-white hover:bg-opacity-90',
    secondary: 'bg-primary-powder text-gray-800 hover:bg-opacity-80',
    danger: 'bg-accent-red text-white hover:bg-opacity-90',
    outline: 'border-2 border-primary-royal text-primary-royal hover:bg-primary-royal hover:text-white',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;

