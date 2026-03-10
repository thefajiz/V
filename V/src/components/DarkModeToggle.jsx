import React from 'react';
import { motion } from 'framer-motion';
import useThemeStore from '../stores/useThemeStore';

const DarkModeToggle = () => {
  const { isDarkMode, toggleTheme } = useThemeStore();

  return (
    <motion.button
      onClick={toggleTheme}
      className={`
        relative w-16 h-8 rounded-full 
        transition-all duration-500
        focus:outline-none
        backdrop-blur-sm
        ${isDarkMode 
          ? 'bg-gray-800/30 shadow-[0_0_15px_rgba(255,255,255,0.15)] hover:shadow-[0_0_20px_rgba(255,255,255,0.25)]' 
          : 'bg-white/30 shadow-[0_0_15px_rgba(0,0,0,0.15)] hover:shadow-[0_0_20px_rgba(0,0,0,0.25)]'
        }
        before:content-[''] before:absolute before:inset-0 
        before:rounded-full before:backdrop-blur-xl
        before:border before:border-white/10
        before:bg-gradient-to-b 
        ${isDarkMode 
          ? 'before:from-gray-800/50 before:to-gray-900/50' 
          : 'before:from-white/50 before:to-gray-100/50'
        }
      `}
      aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        className={`
          absolute top-1 left-1 w-6 h-6 rounded-full z-10
          flex items-center justify-center
          ${isDarkMode 
            ? 'bg-gray-700 shadow-[0_0_10px_rgba(255,255,255,0.2)]' 
            : 'bg-white shadow-[0_0_10px_rgba(0,0,0,0.2)]'
          }
        `}
        animate={{
          x: isDarkMode ? 32 : 0,
          rotate: isDarkMode ? 360 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 25
        }}
      >
        {/* Moon Icon */}
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className={`w-4 h-4 absolute transition-opacity duration-300 ${
            isDarkMode 
              ? 'opacity-100 text-gray-300' 
              : 'opacity-0'
          }`}
        >
          <path
            fill="currentColor"
            d="M9.57 3.38a8 8 0 0 0 10.4 10.4 8 8 0 1 1-10.4-10.4z"
          />
        </motion.svg>

        {/* Sun Icon */}
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className={`w-4 h-4 absolute transition-opacity duration-300 ${
            isDarkMode 
              ? 'opacity-0' 
              : 'opacity-100 text-yellow-500'
          }`}
        >
          <path
            fill="currentColor"
            d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"
          />
        </motion.svg>
      </motion.div>

      {/* Glow Effect Overlay */}
      <motion.div
        className={`
          absolute inset-0 rounded-full 
          transition-opacity duration-300
          ${isDarkMode 
            ? 'bg-white/5' 
            : 'bg-black/5'
          }
        `}
        whileHover={{ opacity: 0.8 }}
        whileTap={{ opacity: 1 }}
      />
    </motion.button>
  );
};

export default DarkModeToggle; 