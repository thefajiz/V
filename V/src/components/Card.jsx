import React from 'react';

const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden p-4 md:p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card; 