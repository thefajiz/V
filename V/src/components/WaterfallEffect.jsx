import React, { useEffect, useRef } from 'react';

const WaterfallEffect = () => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;
    
    const setCanvasDimensions = () => {
      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = (window.innerWidth || 1200) * pixelRatio;
      canvas.height = (window.innerHeight || 800) * pixelRatio;
      ctx.scale(pixelRatio, pixelRatio);
    };
    
    setCanvasDimensions();
    window.addEventListener('resize', setCanvasDimensions);
    
    const draw = () => {
      time += 0.003;
      
      // Clear canvas
      ctx.fillStyle = 'rgba(10, 10, 10, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw waterfall particles
      for (let i = 0; i < 50; i++) {
        const x = (Math.sin(time + i * 0.1) * 0.5 + 0.5) * canvas.width;
        const y = (time * 0.2 + i * 0.02) % 1 * canvas.height;
        
        const size = 2 + Math.sin(time + i) * 1;
        const alpha = 0.3 + Math.sin(time + i) * 0.2;
        
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(123, 97, 255, ${alpha})`;
        ctx.fill();
        
        // Add glow effect
        ctx.shadowColor = 'rgba(123, 97, 255, 0.5)';
        ctx.shadowBlur = 10;
        ctx.fill();
      }
      
      animationFrameId = window.requestAnimationFrame(draw);
    };
    
    draw();
    
    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', setCanvasDimensions);
    };
  }, []);
  
  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
      style={{ zIndex: -1 }}
    />
  );
};

export default WaterfallEffect; 