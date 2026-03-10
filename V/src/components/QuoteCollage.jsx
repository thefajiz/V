import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimation, useMotionValue, useTransform } from 'framer-motion';

const quotes = [
  "Effort is non-negotiable. - Diego Simeone",
  "If you want to win big, you must be ready to lose big. - Jürgen Klopp",
  "We must show our strength through unity and humility. - Zinedine Zidane",
  "The only moment of possible happiness is the present. The past gives regrets. And future uncertainties. - Arsène Wenger",
  "A man with new ideas is a madman, until his ideas triumph. - Marcelo Bielsa",
  "Your love makes me strong. Your hate makes me unstoppable. - Cristiano Ronaldo",
  "You have to fight to reach your dream. You have to sacrifice and work hard for it. - Lionel Messi",
  "I came like a king, left like a legend. - Zlatan Ibrahimović",
  "When the seagulls follow the trawler, it is because they think sardines will be thrown into the sea. - Eric Cantona",
  "Time doth heal everything - ML",
  "Stressing about something is basically going through it twice - ML",
  "Expect disappointment and you'll never be disappointed - Mary Jane",
  "The strong one doesn't win. The one that wins is strong. - Franz Beckenbauer",
  "The secret is to believe in your dreams; in your potential that you can be like your star, keep searching, keep believing, and don't lose faith in yourself. - Neymar Jr.",
  "Never stop believing - ML",
  "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love of what you are doing. - Pelé",
  "Effort is non-negotiable. - ML",
  "Hard work beats talent when talent doesn't work hard. - TK",
  "Winners never quit and quitters never win. - VL",
  "Champions keep playing until they get it right. - SB",
  "The world is a temporary stage, act accordingly - ML"
];

const QuoteCollage = () => {
  const [activeQuotes, setActiveQuotes] = useState([]);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const containerRef = useRef(null);
  
  // Enhanced mouse movement transforms
  const x = useTransform(mouseX, [0, 1], [-30, 30]);
  const y = useTransform(mouseY, [0, 1], [-30, 30]);
  const glow = useTransform(mouseX, [0, 0.5, 1], ['0px 0px 5px rgba(255, 255, 255, 0.3)', '0px 0px 15px rgba(255, 255, 255, 0.5)', '0px 0px 5px rgba(255, 255, 255, 0.3)']);

  const calculatePositions = () => {
    const positions = [];
    const numQuotes = quotes.length;
    
    // Define grid with fewer columns and start from left
    const numCols = 3;
    const numRows = Math.ceil(numQuotes / numCols);
    
    const cellWidth = 100 / numCols;
    const cellHeight = 100 / numRows;
    
    // Reduced margins and shift left
    const marginX = cellWidth * 0.1; // 10% margin
    const marginY = cellHeight * 0.1; // 10% margin
    
    quotes.forEach((quote, index) => {
      const row = Math.floor(index / numCols);
      const col = index % numCols;
      
      // Start from left with smaller margins
      const x = (col * cellWidth) + (cellWidth * 0.2); // Shift left
      const y = (row * cellHeight) + (cellHeight / 2);
      
      // Minimal random offset
      const smallRandomX = (Math.random() - 0.5) * (cellWidth * 0.02);
      const smallRandomY = (Math.random() - 0.5) * (cellHeight * 0.02);
      
      positions.push({
        id: index,
        text: quote,
        x: x + smallRandomX,
        y: y + smallRandomY,
        rotation: (Math.random() - 0.5) * 3, // Very subtle rotation
        scale: 0.95 + Math.random() * 0.1,
        opacity: 0.85 + Math.random() * 0.15, // Higher base opacity
        delay: index * 0.12,
        cellWidth: cellWidth - marginX,
        cellHeight: cellHeight - marginY
      });
    });
    
    return positions;
  };

  useEffect(() => {
    const initialQuotes = calculatePositions();
    setActiveQuotes(initialQuotes);

    const handleMouseMove = (e) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        mouseX.set((e.clientX - rect.left) / rect.width);
        mouseY.set((e.clientY - rect.top) / rect.height);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Rotate quotes periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveQuotes(prevQuotes => {
        const newQuotes = [...prevQuotes];
        const quoteToReplace = Math.floor(Math.random() * newQuotes.length);
        const newQuote = {
          ...newQuotes[quoteToReplace],
          text: quotes[Math.floor(Math.random() * quotes.length)],
          opacity: 0.6 + Math.random() * 0.2
        };
        newQuotes[quoteToReplace] = newQuote;
        return newQuotes;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 0 }}
    >
      {activeQuotes.map((quote) => (
        <motion.div
          key={quote.id}
          className="absolute font-['1913_Typewriter'] text-[#F5F5F5]"
          style={{
            position: 'absolute',
            left: `${quote.x}%`,
            top: `${quote.y}%`,
            width: `${quote.cellWidth}%`,
            transform: `
              translate(-20%, -50%) 
              rotate(${quote.rotation}deg)
              scale(${quote.scale})
            `,
            opacity: quote.opacity,
            fontSize: '1.1rem',
            padding: '12px 20px',
            lineHeight: '1.5',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            borderRadius: '4px',
            textAlign: 'left',
            display: 'block',
            minHeight: '50px',
            whiteSpace: 'normal',
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(2px)',
            WebkitBackdropFilter: 'blur(2px)',
            transition: 'all 0.4s ease-out',
            boxShadow: '0 0 15px rgba(139, 92, 246, 0.1)', // Purple glow
            background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.2) 0%, rgba(139, 92, 246, 0.1) 100%)'
          }}
          initial={{ opacity: 0, scale: 0.8, x: -20 }}
          animate={{ 
            opacity: quote.opacity,
            scale: quote.scale,
            x: x,
            y: y,
            transition: {
              duration: 0.8,
              delay: quote.delay
            }
          }}
          whileHover={{
            scale: quote.scale * 1.1,
            opacity: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            boxShadow: '0 0 30px rgba(139, 92, 246, 0.3)', // Enhanced purple glow on hover
            background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(139, 92, 246, 0.2) 100%)',
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.7)',
            transition: { 
              duration: 0.3,
              ease: "easeOut"
            },
            zIndex: 1
          }}
        >
          {quote.text}
        </motion.div>
      ))}
    </div>
  );
};

export default QuoteCollage; 