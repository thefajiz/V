import React from 'react';
import InteractiveOrb from './InteractiveOrb';
import HulyBackground from './HulyBackground';

const Layout = ({ children }) => {
  return (
    <HulyBackground>
      {/* Interactive Orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div style={{ position: 'absolute', left: '15%', top: '20%', transform: 'translate(-50%, -50%)' }}>
          <InteractiveOrb />
        </div>
        <div style={{ position: 'absolute', left: '85%', top: '30%', transform: 'translate(-50%, -50%)' }}>
          <InteractiveOrb />
        </div>
        <div style={{ position: 'absolute', left: '25%', top: '70%', transform: 'translate(-50%, -50%)' }}>
          <InteractiveOrb />
        </div>
        <div style={{ position: 'absolute', left: '75%', top: '80%', transform: 'translate(-50%, -50%)' }}>
          <InteractiveOrb />
        </div>
      </div>
      
      {/* Main Content */}
      <div className="relative">
        {children}
      </div>
    </HulyBackground>
  );
};

export default Layout; 