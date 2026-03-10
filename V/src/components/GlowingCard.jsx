import React from 'react';

const GlowingCard = ({
  children,
  variant = 'blue',
  className = '',
  ...props
}) => {
  const baseStyles = 'relative p-6 rounded-xl transition-all duration-300 hover:scale-[1.02]';
  
  const variantStyles = {
    blue: 'bg-gray-900/50 border border-gray-800 shadow-glow-sm hover:shadow-glow-md',
    purple: 'bg-gray-900/50 border border-gray-800 shadow-glow-purple hover:shadow-glow-md',
    orange: 'bg-gray-900/50 border border-gray-800 shadow-glow-orange hover:shadow-glow-md',
  };

  const glowEffect = {
    blue: 'before:absolute before:inset-0 before:rounded-xl before:bg-glow-blue before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-10',
    purple: 'before:absolute before:inset-0 before:rounded-xl before:bg-glow-purple before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-10',
    orange: 'before:absolute before:inset-0 before:rounded-xl before:bg-glow-orange before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-10',
  };

  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${glowEffect[variant]} ${className}`}
      {...props}
    >
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default GlowingCard; 