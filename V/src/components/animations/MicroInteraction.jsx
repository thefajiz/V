import React from 'react';
import { motion } from 'framer-motion';

const MicroInteraction = ({ 
  children, 
  type = 'button',
  onClick,
  className = ''
}) => {
  const variants = {
    button: {
      hover: { scale: 1.05, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' },
      tap: { scale: 0.95 },
    },
    card: {
      hover: { y: -5, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' },
      tap: { y: 0 },
    },
    icon: {
      hover: { rotate: 360 },
      tap: { scale: 0.9 },
    },
  };

  return (
    <motion.div
      whileHover={variants[type].hover}
      whileTap={variants[type].tap}
      onClick={onClick}
      className={className}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 10
      }}
    >
      {children}
    </motion.div>
  );
};

export default MicroInteraction; 