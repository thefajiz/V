import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChatBubbleOvalLeftEllipsisIcon, ClipboardDocumentListIcon, ChartBarIcon, HeartIcon } from '@heroicons/react/24/outline';
import Footer from '../components/Footer';
import Layout from '../components/Layout';
import LogoImage from '../assets/logo1.png';
import GlowingBox from '../components/GlowingBox';
import GlowingButton from '../components/GlowingButton';
import { ChatIcon, CalendarIcon, ChartIcon } from '../components/icons';

const HomePage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const logoRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    setIsLoggedIn(!!token);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!logoRef.current) return;
      
      const { left, top, width, height } = logoRef.current.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;
      
      // Calculate angle and distance between mouse and logo center
      const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
      const distance = Math.min(100, Math.sqrt(Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2)) / 5);
      
      // Update gradient position based on mouse
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* Logo with RGB Glow */}
        <div className="flex justify-center mb-12">
          <motion.div
            ref={logoRef}
            className="relative group"
            animate={{
              filter: [
                'brightness(1.2)',
                'brightness(1.3)',
                'brightness(1.2)',
              ],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {/* Base glow effect */}
            <div
              className="absolute inset-[-20px] rounded-full opacity-70 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at ${50 + (mousePosition.x / 2)}% ${50 + (mousePosition.y / 2)}%, rgba(0,182,255,0.3), rgba(147,51,255,0.2), transparent 70%)`,
                filter: 'blur(20px)',
              }}
            />

            {/* Animated glow effect */}
            <motion.div
              className="absolute inset-[-20px] rounded-full"
              animate={{
                background: [
                  'radial-gradient(circle at 50% 50%, rgba(0,182,255,0.3), transparent 70%)',
                  'radial-gradient(circle at 50% 50%, rgba(147,51,255,0.3), transparent 70%)',
                  'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.3), transparent 70%)',
                  'radial-gradient(circle at 50% 50%, rgba(0,182,255,0.3), transparent 70%)',
                ],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "linear",
              }}
              style={{
                filter: 'blur(20px)',
                opacity: 0.5,
              }}
            />

            <img 
              src={LogoImage} 
              alt="V Logo" 
              className="h-24 md:h-32 relative z-10 transition-transform duration-300 group-hover:scale-105"
            />

            {/* Hover glow overlay */}
            <div 
              className="absolute inset-0 opacity-0 group-hover:opacity-40 transition-opacity duration-500"
              style={{
                background: `radial-gradient(circle at ${50 + (mousePosition.x / 2)}% ${50 + (mousePosition.y / 2)}%, rgba(0,182,255,0.8), rgba(147,51,255,0.4), transparent 70%)`,
                filter: 'blur(15px)',
              }}
            />
          </motion.div>
        </div>

        {/* Rest of the content */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
            Your Mental Wellness Journey Starts Here
          </h1>
          <div className="flex justify-center gap-4 mb-12">
            <GlowingButton to="/signup" variant="primary" size="lg">
              Sign Up
            </GlowingButton>
            <GlowingButton to="/login" variant="secondary" size="lg">
              Login
            </GlowingButton>
          </div>
          <GlowingButton to="/chat" variant="blue" size="lg" className="animate-fade-in animation-delay-200">
            Start Chatting
          </GlowingButton>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <GlowingBox
            icon={ChatIcon}
            title="AI-Powered Chatbot"
            description="Engage in supportive conversations anytime you need someone to talk to."
          />
          <GlowingBox
            icon={CalendarIcon}
            title="Daily Wellness Plans"
            description="Create and track personalized daily tasks to build healthy habits."
          />
          <GlowingBox
            icon={ChartIcon}
            title="Personal Insights"
            description="Visualize your progress and gain insights with usage statistics."
          />
          <GlowingBox
            icon={HeartIcon}
            title="Guided Exercises"
            description="Access a library of exercises for mindfulness and relaxation."
          />
        </div>
      </div>

      {/* Testimonial/Quote Section */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[rgba(123,97,255,0.1)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <blockquote className="text-2xl md:text-3xl font-light italic max-w-3xl mx-auto text-white">
            "Indeed, it is not the eyes that are blind, but it is the hearts in the chests that grow blind."
            <cite className="block mt-4 text-lg not-italic text-gray-300">- Qur'an 22:46</cite>
          </blockquote>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </Layout>
  );
};

export default HomePage; 