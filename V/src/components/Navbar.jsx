import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BellIcon } from '@heroicons/react/24/solid';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import LogoImage from '../assets/logo1.png';
import DarkModeToggle from './DarkModeToggle';
import GlowingButton from './GlowingButton';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const notificationCount = 3;

  const navLinkClass = ({ isActive }) =>
    `relative px-3 py-2 rounded-md text-sm font-medium transition-all duration-300
    ${isActive
      ? 'text-white bg-gray-800/30 border border-[rgba(123,97,255,0.3)] shadow-[0_0_15px_rgba(123,97,255,0.25)]'
      : 'text-gray-400 hover:text-white hover:bg-gray-800/30 hover:border hover:border-[rgba(123,97,255,0.2)] hover:shadow-[0_0_10px_rgba(123,97,255,0.15)]'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block w-full px-4 py-2 text-base font-medium transition-all duration-300 rounded-md
    ${isActive
      ? 'text-white bg-gray-800/30 border border-[rgba(123,97,255,0.3)] shadow-[0_0_15px_rgba(123,97,255,0.25)]'
      : 'text-gray-400 hover:text-white hover:bg-gray-800/30 hover:border hover:border-[rgba(123,97,255,0.2)] hover:shadow-[0_0_10px_rgba(123,97,255,0.15)]'
    }`;

  return (
    <nav className="bg-background-dark/80 backdrop-blur-sm shadow-lg sticky top-0 z-50 border-b border-gray-800/50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand with RGB Glow */}
          <div className="flex-shrink-0 relative group">
            <Link to="/" title="Home" className="block relative">
              <motion.div
                className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                initial={false}
                whileHover={{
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
                className="h-8 md:h-10 opacity-90 transition-all duration-300 group-hover:opacity-100 relative z-10"
              />
              {/* RGB Glow Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-[rgba(123,97,255,0.1)] via-[rgba(255,97,123,0.1)] to-[rgba(97,255,123,0.1)] opacity-0 group-hover:opacity-30 transition-opacity duration-300 rounded-xl" />
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
            <NavLink to="/chat" className={navLinkClass}>Chat</NavLink>
            <NavLink to="/daily-plan" className={navLinkClass}>Daily Plan</NavLink>
            <NavLink to="/exercises" className={navLinkClass}>Exercises</NavLink>
            <NavLink to="/resources" className={navLinkClass}>Resources</NavLink>
            <NavLink to="/reviews" className={navLinkClass}>Reviews</NavLink>
            <NavLink to="/statistics" className={navLinkClass}>Stats</NavLink>
          </div>

          {/* Right side: Notifications, Theme Toggle, Profile, Settings */}
          <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
            {/* Notification Icon/Link */}
            <NavLink
              to="/notifications"
              className="relative p-2 rounded-full text-gray-400 hover:text-white 
                       transition-all duration-300
                       hover:bg-gray-800/30 hover:shadow-[0_0_10px_rgba(123,97,255,0.2)]
                       focus:outline-none"
              aria-label="View notifications"
            >
              <BellIcon className="h-6 w-6" />
              {notificationCount > 0 && (
                <span className="absolute top-0 right-0 block h-4 w-4 transform -translate-y-1 translate-x-1 
                               rounded-full bg-[rgb(255,97,123)] text-white text-xs flex items-center justify-center
                               shadow-[0_0_10px_rgba(255,97,123,0.5)]">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </NavLink>

            {/* Theme Toggle */}
            <DarkModeToggle />

            {/* Profile & Settings Links */}
            <GlowingButton to="/profile" variant="secondary" size="sm">
              Profile
            </GlowingButton>
            <GlowingButton to="/settings" variant="secondary" size="sm">
              Settings
            </GlowingButton>
            <GlowingButton to="/feedback" variant="primary" size="sm">
              Feedback
            </GlowingButton>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-3">
            <DarkModeToggle />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="relative p-2 rounded-md text-gray-400 hover:text-white
                       transition-all duration-300
                       hover:bg-gray-800/30 hover:shadow-[0_0_10px_rgba(123,97,255,0.2)]
                       focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`
          md:hidden
          transition-all duration-300 ease-in-out
          ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}
        `}
      >
        <div className="px-2 pt-2 pb-3 space-y-1 bg-background-dark/90 backdrop-blur-sm border-t border-gray-800/50">
          <NavLink to="/chat" className={mobileNavLinkClass}>Chat</NavLink>
          <NavLink to="/daily-plan" className={mobileNavLinkClass}>Daily Plan</NavLink>
          <NavLink to="/exercises" className={mobileNavLinkClass}>Exercises</NavLink>
          <NavLink to="/resources" className={mobileNavLinkClass}>Resources</NavLink>
          <NavLink to="/reviews" className={mobileNavLinkClass}>Reviews</NavLink>
          <NavLink to="/statistics" className={mobileNavLinkClass}>Stats</NavLink>
          
          <div className="pt-4 space-y-2">
            <GlowingButton to="/profile" variant="secondary" size="sm" className="w-full">
              Profile
            </GlowingButton>
            <GlowingButton to="/settings" variant="secondary" size="sm" className="w-full">
              Settings
            </GlowingButton>
            <GlowingButton to="/feedback" variant="primary" size="sm" className="w-full">
              Feedback
            </GlowingButton>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar; 