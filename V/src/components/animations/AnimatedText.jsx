import React from 'react';
import { motion } from 'framer-motion';

const AnimatedText = ({ 
  text, 
  type = 'fadeIn', 
  delay = 0, 
  duration = 0.5,
  className = ''
}) => {
  const variants = {
    fadeIn: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
    },
    slideIn: {
      initial: { x: -100, opacity: 0 },
      animate: { x: 0, opacity: 1 },
    },
    scaleIn: {
      initial: { scale: 0.8, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
    },
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={variants[type]}
      transition={{
        duration: duration,
        delay: delay,
        ease: "easeOut",
      }}
      className={className}
    >
      {text}
    </motion.div>
  );
};

export default AnimatedText; 