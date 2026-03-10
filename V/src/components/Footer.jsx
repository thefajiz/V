import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import LogoImage from '../assets/logo1.png';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const linkClass = "text-sm text-gray-400 hover:text-white transition-all duration-300 hover:shadow-[0_0_10px_rgba(123,97,255,0.2)] hover:bg-gray-800/30 px-3 py-1 rounded-md relative overflow-hidden group";

  return (
    <footer className="bg-background-dark relative overflow-hidden mt-auto border-t border-gray-800/50">
      {/* Background gradient and glow effects */}
      <div className="absolute inset-0 bg-gradient-to-t from-background-dark to-gray-900/50" />
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-[rgba(123,97,255,0.2)] rounded-full filter blur-3xl opacity-10 animate-glow-pulse" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-[rgba(255,97,123,0.2)] rounded-full filter blur-3xl opacity-10 animate-glow-pulse" />

      {/* Content */}
      <div className="relative container mx-auto px-4 py-6">
        <div className="text-center">
          <div className="mb-4 flex items-center justify-center space-x-6">
            {/* Logo with RGB Glow */}
            <div className="relative group">
              <Link to="/home" className="block relative" title="Home">
                <motion.div
                  className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  initial={false}
                  animate={{
                    boxShadow: [
                      '0 0 20px rgba(123,97,255,0.3)',
                      '0 0 20px rgba(255,97,123,0.3)',
                      '0 0 20px rgba(97,255,123,0.3)',
                      '0 0 20px rgba(123,97,255,0.3)',
                    ],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
                <img 
                  src={LogoImage} 
                  alt="V Logo" 
                  className="h-8 opacity-90 transition-all duration-300 group-hover:opacity-100 relative z-10"
                />
                {/* RGB Glow Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-[rgba(123,97,255,0.1)] via-[rgba(255,97,123,0.1)] to-[rgba(97,255,123,0.1)] opacity-0 group-hover:opacity-30 transition-opacity duration-300 rounded-xl" />
              </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center space-x-2">
              <Link to="/settings" className={linkClass}>
                Settings
                <div className="absolute inset-0 bg-gradient-to-r from-[rgba(123,97,255,0.1)] via-[rgba(255,97,123,0.1)] to-[rgba(97,255,123,0.1)] opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
              </Link>
              <Link to="/feedback" className={linkClass}>
                Feedback
                <div className="absolute inset-0 bg-gradient-to-r from-[rgba(123,97,255,0.1)] via-[rgba(255,97,123,0.1)] to-[rgba(97,255,123,0.1)] opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
              </Link>
            </div>
          </div>

          {/* Copyright Text */}
          <div className="relative">
            <p className="text-sm text-gray-400 relative z-10 animate-fade-in group">
              &copy; {currentYear} V. All rights reserved.
              <span className="ml-2 inline-block bg-gradient-to-r from-[rgba(0,255,255,1)] via-[rgba(0,128,255,1)] to-[rgba(0,0,255,1)] bg-clip-text text-transparent group-hover:opacity-80 transition-opacity duration-300">
                "V are in this together"
              </span>
            </p>
            {/* Text Glow Effect */}
            <motion.div
              className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              initial={false}
              animate={{
                boxShadow: [
                  '0 0 20px rgba(123,97,255,0.1)',
                  '0 0 20px rgba(255,97,123,0.1)',
                  '0 0 20px rgba(97,255,123,0.1)',
                  '0 0 20px rgba(123,97,255,0.1)',
                ],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 