import React, { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, OrbitControls, PerspectiveCamera, Text } from '@react-three/drei';
import { useSpring, animated } from '@react-spring/three';
import { useNavigate } from 'react-router-dom';
import LoginAssessment from '../assessments/LoginAssessment';
import SignupAssessment from '../assessments/SignupAssessment';

// Floating glowing container
const FloatingGlow = ({ children, onClick, style, className = '' }) => (
  <div
    onClick={onClick}
    className={`fixed z-50 bottom-8 right-8 cursor-pointer select-none ${className}`}
    style={{
      ...style,
    }}
  >
    {children}
  </div>
);

// Mouse-follow effect
const useMouseFollow = () => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);
  return pos;
};

// Load the Fatoom GLB model
export const FatoomModel = ({ onInteraction = () => {} }) => {
  const { scene } = useGLTF('/src/assets/fatoom2.0.glb');
  // Hide any mesh named 'background' or similar
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh && child.name && child.name.toLowerCase().includes('background')) {
        child.visible = false;
      }
    });
  }, [scene]);
  const [spring, set] = useSpring(() => ({
    rotation: [0, 0, 0],
    config: { mass: 1, tension: 170, friction: 26 },
  }));

  const handleClick = () => {
    onInteraction?.();
    set({ rotation: [0, Math.PI / 4, 0] });
    setTimeout(() => set({ rotation: [0, 0, 0] }), 1000);
  };

  return (
    <group onClick={handleClick}>
      <animated.primitive
        object={scene}
        scale={[1.7, 1.7, 1.7]}
        position={[0, -1, 0]}
        rotation={spring.rotation}
      />
    </group>
  );
};

// Message display component
const MessageDisplay = ({ message }) => {
  if (!message) return null;
  return (
    <Text
      position={[0, 2, 0]}
      fontSize={0.2}
      color="white"
      anchorX="center"
      anchorY="middle"
    >
      {message}
    </Text>
  );
};

// Assessment Modal
const AssessmentModal = ({ open, onComplete, isSignup = false }) => {
  if (!open) return null;

  const handleSubmit = (data) => {
    onComplete(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
      <div className="max-w-md w-full">
        {isSignup ? (
          <SignupAssessment onSubmit={handleSubmit} />
        ) : (
          <LoginAssessment onSubmit={handleSubmit} />
        )}
      </div>
    </div>
  );
};

// Main Fatoom3DAssistant component
const Fatoom3DAssistant = ({
  isVisible = true,
  floating = false,
  modal = false,
  expertMode = false,
  onInteraction = () => {},
  onAssessmentComplete = () => {},
  isSignup = false,
  size = 96,
}) => {
  const [message, setMessage] = useState('');
  const [showExpert, setShowExpert] = useState(false);
  const mouse = useMouseFollow();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]); // Array of {from: 'user'|'bot', text: string}
  const [inputValue, setInputValue] = useState('');

  // Floating style
  const floatingStyle = floating
    ? {
        transform: `translateY(-${20 + 10 * Math.sin(Date.now() / 500)}px)`
      }
    : {};

  // Add handleSend function inside Fatoom3DAssistant
  const handleSend = () => {
    if (!inputValue.trim()) return;
    const userText = inputValue;
    setMessages(prev => [...prev, { from: 'user', text: userText }]);
    setInputValue('');
    let botText = '';
    const lowerText = userText.toLowerCase();
    if (lowerText.includes('settings')) {
      botText = 'Navigating to Settings...';
      setTimeout(() => navigate('/settings'), 1200);
    } else if (lowerText.includes('profile')) {
      botText = 'Navigating to Profile...';
      setTimeout(() => navigate('/profile'), 1200);
    } else if (lowerText.includes('chat')) {
      botText = 'The Chat section lets you start new conversations, view your chat history, and interact with the AI for support or questions.';
    } else if (lowerText.includes('daily plan')) {
      botText = 'The Daily Plan helps you organize your day with personalized tasks and reminders to support your mental health journey.';
    } else if (lowerText.includes('exercise')) {
      botText = 'In Exercises, you will find guided activities and practices designed to help you manage stress, anxiety, and improve your well-being.';
    } else if (lowerText.includes('resource')) {
      botText = 'The Resources section provides articles, videos, and links to helpful materials for mental health and self-care.';
    } else if (lowerText.includes('review')) {
      botText = 'In Reviews, you can see feedback and testimonials from other users about their experiences with the app.';
    } else if (lowerText.includes('stat')) {
      botText = 'The Stats page shows your progress, activity streaks, and other insights to help you stay motivated.';
    } else if (lowerText.includes('feedback')) {
      botText = 'You can send us your thoughts or report issues using the Feedback button at the top right. We appreciate your input!';
    } else if (lowerText.includes('navigation')) {
      botText = 'Use the tabs at the top (Chat, Daily Plan, Exercises, Resources, Reviews, Stats) to move between sections. Profile, Settings, and Feedback are in the top right.';
    } else if (lowerText.includes('hello') || lowerText.includes('hi')) {
      botText = 'Hello! How can I assist you with the app today?';
    } else if (lowerText.includes('help')) {
      botText = 'I am here to help you with any questions about using the app, its features, or your mental health journey.';
    } else if (lowerText.includes('sign up') || lowerText.includes('signup')) {
      botText = 'To sign up, click the Sign Up button and fill in your details. You will be guided through a quick assessment to personalize your experience.';
    } else if (lowerText.includes('log in') || lowerText.includes('login')) {
      botText = 'To log in, click the Login button and enter your credentials. If you forgot your password, use the Forgot Password link.';
    } else {
      botText = "I'm here to help! Please ask about any section of the app, its features, or how to get the most out of your experience.";
    }
    setTimeout(() => setMessages(prev => [...prev, { from: 'bot', text: botText }]), 500);
  };

  // Assessment modal
  if (modal) {
    return (
      <AssessmentModal
        open={isVisible}
        onComplete={onAssessmentComplete}
        isSignup={isSignup}
      />
    );
  }

  // Floating assistant
  if (floating && isVisible) {
    return (
      <FloatingGlow
        onClick={() => setShowExpert((v) => !v)}
        style={{ ...floatingStyle, left: undefined, top: undefined }}
      >
        <div style={{ width: size, height: size }}>
          <Canvas
            gl={{ alpha: true }}
            style={{ background: 'transparent' }}
            onCreated={({ gl, scene }) => {
              gl.setClearColor(0x000000, 0);
              scene.background = null;
            }}
          >
            <Suspense fallback={null}>
              <PerspectiveCamera makeDefault position={[0, 0, 5]} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} />
              <FatoomModel onInteraction={onInteraction} />
              <OrbitControls enableZoom={false} enablePan={false} />
            </Suspense>
          </Canvas>
        </div>
        {/* Expert chat popup */}
        {showExpert && (
          <div className="absolute bottom-40 right-0 w-80 bg-gray-900 text-white rounded-xl shadow-2xl p-4 z-50"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="font-bold mb-2">Ask Fatoom</h3>
            <div className="flex flex-col space-y-2 max-h-60 overflow-y-auto mb-2">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg ${msg.from === 'user' ? 'bg-green-800 self-end text-right' : 'bg-gray-800 self-start text-left'} text-white max-w-[80%]`}
                >
                  {msg.text}
                </div>
              ))}
            </div>
            <input
              className="w-full p-2 rounded bg-gray-800 border border-gray-700 mb-2 text-white"
              placeholder="Ask about features, navigation, etc."
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && inputValue.trim()) {
                  handleSend();
                }
              }}
            />
            <button
              className="w-full mt-1 p-2 rounded bg-green-700 hover:bg-green-800 text-white"
              onClick={handleSend}
            >
              Send
            </button>
            <button className="mt-2 text-phthalo-green underline" onClick={e => { e.stopPropagation(); setShowExpert(false); }}>Close</button>
          </div>
        )}
      </FloatingGlow>
    );
  }

  // Default (inline, e.g. in sidebar)
  if (!isVisible) return null;
  return (
    <div className="w-full h-full">
      <Canvas>
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
          <FatoomModel onInteraction={onInteraction} />
          <MessageDisplay message={message} />
          <OrbitControls enableZoom={false} enablePan={false} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Fatoom3DAssistant; 