import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const InteractiveOrb = () => {
  const orbRef = useRef(null);
  
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!orbRef.current) return;
      
      const { clientX, clientY } = e;
      const { left, top, width, height } = orbRef.current.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;
      
      // Calculate angle between mouse and orb center
      const angle = Math.atan2(clientY - centerY, clientX - centerX);
      const distance = Math.min(10, Math.sqrt(Math.pow(clientX - centerX, 2) + Math.pow(clientY - centerY, 2)) / 8);
      
      // Update gradient position based on mouse
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      
      orbRef.current.style.setProperty('--x', `${x}px`);
      orbRef.current.style.setProperty('--y', `${y}px`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <motion.div
      className="fixed z-0"
      animate={{
        x: [-20, 20, -20],
        y: [-15, 15, -15],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      style={{
        left: '15%',
        top: '30%',
      }}
    >
      <motion.div
        ref={orbRef}
        className="relative w-[45px] h-[45px] rounded-full"
        animate={{
          filter: [
            'blur(8px) brightness(1.3) contrast(1.2)',
            'blur(10px) brightness(1.4) contrast(1.3)',
            'blur(8px) brightness(1.3) contrast(1.2)',
          ],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background: `
            radial-gradient(circle at calc(50% + var(--x, 0)) calc(50% + var(--y, 0)), 
              rgba(0,182,255,0.7) 0%,
              rgba(255,255,255,0.7) 30%,
              rgba(147,51,255,0.5) 60%,
              transparent 100%
            )
          `,
          '--x': '0px',
          '--y': '0px',
          backdropFilter: 'blur(5px)',
        }}
      >
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={{
            background: [
              'radial-gradient(circle at 30% 30%, rgba(0,182,255,0.6), transparent 60%)',
              'radial-gradient(circle at 70% 70%, rgba(147,51,255,0.6), transparent 60%)',
              'radial-gradient(circle at 30% 70%, rgba(255,255,255,0.6), transparent 60%)',
              'radial-gradient(circle at 30% 30%, rgba(0,182,255,0.6), transparent 60%)',
            ],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            mixBlendMode: 'soft-light',
          }}
        />
      </motion.div>
    </motion.div>
  );
};

export default InteractiveOrb; 