import React from 'react';

const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false, ...props }) => {
  const baseStyles = 'px-4 py-2 rounded-md font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors duration-200 ease-in-out';

  const variants = {
    primary: `bg-phthalo-green text-white hover:bg-phthalo-green-dark focus:ring-phthalo-green ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
    secondary: `bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 focus:ring-gray-500 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
    outline: `border border-phthalo-green text-phthalo-green hover:bg-phthalo-green hover:text-white dark:text-phthalo-green-light dark:border-phthalo-green-light dark:hover:bg-phthalo-green-light dark:hover:text-gray-900 focus:ring-phthalo-green ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
    danger: `bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
    // Add more variants as needed (e.g., ghost, link)
  };

  const variantStyles = variants[variant] || variants.primary; // Default to primary

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button; 