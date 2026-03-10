import React from 'react';

const GlowingBox = ({ children, icon: Icon, title, description, className = '' }) => {
  return (
    <div className={`
      relative overflow-hidden rounded-xl bg-gray-900/80 p-6
      border border-gray-800 transition-all duration-300
      hover:scale-[1.02] hover:shadow-glow-md
      group
      ${className}
    `}>
      {/* Glow effect */}
      <div className="absolute inset-0 bg-phthalo-green opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-xl" />
      
      {/* Icon with glow */}
      <div className="text-phthalo-green mb-4 relative">
        {Icon && <Icon className="w-8 h-8 group-hover:text-phthalo-green-light transition-colors duration-300" />}
      </div>

      {/* Content */}
      <h3 className="text-xl font-semibold text-white mb-2 relative z-10">
        {title}
      </h3>
      <p className="text-gray-400 relative z-10">
        {description}
      </p>
      {children}
    </div>
  );
};

export default GlowingBox; 