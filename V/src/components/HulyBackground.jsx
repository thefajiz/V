import React, { useEffect, useRef } from 'react';

const HulyBackground = ({ children }) => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;
    let noiseTexture;
    
    // Set canvas dimensions with device pixel ratio for retina support
    const setCanvasDimensions = () => {
      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = (window.innerWidth || 1200) * pixelRatio;
      canvas.height = (window.innerHeight || 800) * pixelRatio;
      ctx.scale(pixelRatio, pixelRatio);
    };
    
    setCanvasDimensions();
    window.addEventListener('resize', setCanvasDimensions);
    
    // Create noise texture
    const createNoiseTexture = () => {
      const width = Math.max(canvas.width, 1);
      const height = Math.max(canvas.height, 1);
      
      const noiseCanvas = document.createElement('canvas');
      noiseCanvas.width = width;
      noiseCanvas.height = height;
      const noiseCtx = noiseCanvas.getContext('2d');
      
      const imgData = noiseCtx.createImageData(width, height);
      const data = imgData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const value = Math.random() * 5;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = 3; // Very subtle noise
      }
      
      noiseCtx.putImageData(imgData, 0, 0);
      return noiseCanvas;
    };
    
    setTimeout(() => {
      noiseTexture = createNoiseTexture();
    }, 100);
    
    const draw = () => {
      time += 0.003; // Slower animation
      
      // Clear and set background
      ctx.fillStyle = '#0A0A0A';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Apply noise
      if (noiseTexture) {
        ctx.globalAlpha = 0.015;
        ctx.drawImage(noiseTexture, 0, 0);
        ctx.globalAlpha = 1;
      }
      
      const beamCenterX = canvas.width * 0.55;
      const pulseIntensity = 1 + Math.sin(time) * 0.02;
      
      // Draw outer glow layers
      ctx.save();
      for (let i = 1; i <= 60; i++) {
        const glowSize = i * 5;
        const glowTopWidth = (canvas.width * 0.004 + glowSize) * pulseIntensity;
        const glowBottomWidth = (canvas.width * 0.25 + glowSize * 3) * pulseIntensity;
        
        ctx.beginPath();
        ctx.moveTo(beamCenterX - glowTopWidth, 0);
        ctx.lineTo(beamCenterX + glowTopWidth, 0);
        
        // Enhanced curve control points
        const cp1x = beamCenterX + glowTopWidth * 4;
        const cp1y = canvas.height * 0.25;
        const cp2x = beamCenterX + glowBottomWidth * 0.9;
        const cp2y = canvas.height * 0.75;
        
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, beamCenterX + glowBottomWidth, canvas.height);
        ctx.lineTo(beamCenterX - glowBottomWidth, canvas.height);
        
        const cp3x = beamCenterX - glowBottomWidth * 0.9;
        const cp3y = canvas.height * 0.75;
        const cp4x = beamCenterX - glowTopWidth * 4;
        const cp4y = canvas.height * 0.25;
        
        ctx.bezierCurveTo(cp3x, cp3y, cp4x, cp4y, beamCenterX - glowTopWidth, 0);
        ctx.closePath();
        
        const alpha = 0.035 - (i / 2000);
        ctx.fillStyle = `rgba(82, 109, 255, ${alpha})`;
        ctx.fill();
      }
      ctx.restore();
      
      // Main beam
      const beamGradient = ctx.createLinearGradient(
        beamCenterX, 0,
        beamCenterX, canvas.height
      );
      
      beamGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      beamGradient.addColorStop(0.3, 'rgba(200, 220, 255, 1)');
      beamGradient.addColorStop(0.7, 'rgba(150, 190, 255, 1)');
      beamGradient.addColorStop(1, 'rgba(100, 160, 255, 1)');
      
      ctx.save();
      ctx.beginPath();
      
      const topWidth = canvas.width * 0.003 * pulseIntensity;
      const bottomWidth = canvas.width * 0.05 * pulseIntensity;
      
      ctx.moveTo(beamCenterX - topWidth, 0);
      ctx.lineTo(beamCenterX + topWidth, 0);
      
      const beamCp1x = beamCenterX + topWidth * 3;
      const beamCp1y = canvas.height * 0.35;
      const beamCp2x = beamCenterX + bottomWidth * 0.8;
      const beamCp2y = canvas.height * 0.85;
      
      ctx.bezierCurveTo(beamCp1x, beamCp1y, beamCp2x, beamCp2y, beamCenterX + bottomWidth, canvas.height);
      ctx.lineTo(beamCenterX - bottomWidth, canvas.height);
      
      const beamCp3x = beamCenterX - bottomWidth * 0.8;
      const beamCp3y = canvas.height * 0.85;
      const beamCp4x = beamCenterX - topWidth * 3;
      const beamCp4y = canvas.height * 0.35;
      
      ctx.bezierCurveTo(beamCp3x, beamCp3y, beamCp4x, beamCp4y, beamCenterX - topWidth, 0);
      ctx.closePath();
      
      ctx.fillStyle = beamGradient;
      ctx.shadowColor = 'rgba(82, 109, 255, 0.8)';
      ctx.shadowBlur = 25;
      ctx.fill();
      ctx.restore();
      
      // Light pool effect
      ctx.save();
      const poolGradient = ctx.createRadialGradient(
        beamCenterX, canvas.height, 0,
        beamCenterX, canvas.height, canvas.width * 0.6
      );
      
      poolGradient.addColorStop(0, 'rgba(200, 220, 255, 0.8)');
      poolGradient.addColorStop(0.1, 'rgba(150, 190, 255, 0.6)');
      poolGradient.addColorStop(0.3, 'rgba(100, 160, 255, 0.4)');
      poolGradient.addColorStop(0.6, 'rgba(82, 109, 255, 0.2)');
      poolGradient.addColorStop(1, 'rgba(82, 109, 255, 0)');
      
      ctx.globalAlpha = 0.85 + Math.sin(time * 1.5) * 0.15;
      ctx.beginPath();
      ctx.ellipse(
        beamCenterX,
        canvas.height * 0.99,
        canvas.width * 0.6,
        canvas.height * 0.25,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = poolGradient;
      ctx.shadowColor = 'rgba(82, 109, 255, 0.6)';
      ctx.shadowBlur = 50;
      ctx.fill();
      ctx.restore();
      
      // Flowing particles
      ctx.save();
      for (let i = 0; i < 20; i++) {
        const flowPos = (time * 0.2 + i / 20) % 1;
        const y = flowPos * canvas.height;
        
        const progressFactor = Math.pow(flowPos, 1.5);
        const width = topWidth + (bottomWidth - topWidth) * progressFactor;
        
        const flowAlpha = 0.35 - Math.abs(0.5 - flowPos) * 0.18;
        
        ctx.globalAlpha = flowAlpha;
        ctx.beginPath();
        
        const particleSize = 0.7 * width * (5 + Math.sin(flowPos * Math.PI * 2) * 2);
        
        // Draw a blurred ellipse for a softer, more blended look
        ctx.ellipse(
          beamCenterX + Math.sin(flowPos * Math.PI * 8) * width * 2,
          y,
          particleSize * 1.1,
          particleSize * 0.8,
          0,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = 'rgba(200, 220, 255, 0.45)';
        ctx.shadowColor = 'rgba(120, 180, 255, 0.45)';
        ctx.shadowBlur = 36;
        ctx.fill();
      }
      ctx.restore();
      
      // Center line (progressively widened)
      ctx.save();
      ctx.beginPath();
      for (let y = 0; y <= canvas.height; y += 4) {
        // Interpolate width at this y
        const t = y / canvas.height;
        const widthAtY = topWidth + (bottomWidth - topWidth) * t;
        if (y === 0) {
          ctx.moveTo(beamCenterX - widthAtY * 0.15, y);
        } else {
          ctx.lineTo(beamCenterX - widthAtY * 0.15, y);
        }
      }
      for (let y = canvas.height; y >= 0; y -= 4) {
        const t = y / canvas.height;
        const widthAtY = topWidth + (bottomWidth - topWidth) * t;
        ctx.lineTo(beamCenterX + widthAtY * 0.15, y);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.shadowColor = 'rgba(82, 109, 255, 0.7)';
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
      
      animationFrameId = window.requestAnimationFrame(draw);
    };
    
    draw();
    
    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', setCanvasDimensions);
    };
  }, []);
  
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0A0A0A]">
      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 w-full h-full"
        style={{ opacity: 0.9 }}
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default HulyBackground; 