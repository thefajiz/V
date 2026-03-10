import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSpring } from 'react-spring';

const MouseFollower = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => setIsHovering(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const springProps = useSpring({
    to: {
      x: mousePosition.x - 10,
      y: mousePosition.y - 10,
      scale: isHovering ? 1.5 : 1,
    },
    config: { tension: 200, friction: 20 },
  });

  return (
    <motion.div
      className="fixed pointer-events-none z-50"
      style={{
        ...springProps,
        width: 20,
        height: 20,
        borderRadius: '50%',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        mixBlendMode: 'difference',
      }}
    />
  );
};

export default MouseFollower; 