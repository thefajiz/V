import React from 'react';
import { motion } from 'framer-motion';

const HoverEffect = ({ children, scale = 1.05, duration = 0.2 }) => {
  return (
    <motion.div
      whileHover={{
        scale: scale,
        transition: { duration: duration },
      }}
      whileTap={{ scale: 0.95 }}
      className="cursor-pointer"
    >
      {children}
    </motion.div>
  );
};

export default HoverEffect; 