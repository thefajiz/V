import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const GlowingButton = ({
  children,
  to,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseStyles = `
    relative inline-flex items-center justify-center
    font-medium rounded-lg
    transition-all duration-300
    focus:outline-none
    backdrop-blur-sm
    overflow-hidden
    group
  `;

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-2.5 text-lg',
  };

  const variantStyles = {
    primary: `
      bg-[rgba(123,97,255,0.1)]
      text-white
      border border-[rgba(123,97,255,0.3)]
      shadow-[0_0_15px_rgba(123,97,255,0.15)]
      hover:shadow-[0_0_25px_rgba(123,97,255,0.25)]
      hover:border-[rgba(123,97,255,0.5)]
      before:bg-gradient-to-r before:from-[rgba(123,97,255,0)] before:via-[rgba(123,97,255,0.1)] before:to-[rgba(123,97,255,0)]
    `,
    secondary: `
      bg-[rgba(255,97,123,0.1)]
      text-white
      border border-[rgba(255,97,123,0.3)]
      shadow-[0_0_15px_rgba(255,97,123,0.15)]
      hover:shadow-[0_0_25px_rgba(255,97,123,0.25)]
      hover:border-[rgba(255,97,123,0.5)]
      before:bg-gradient-to-r before:from-[rgba(255,97,123,0)] before:via-[rgba(255,97,123,0.1)] before:to-[rgba(255,97,123,0)]
    `,
    blue: `
      bg-[rgba(97,218,255,0.1)]
      text-white
      border border-[rgba(97,218,255,0.3)]
      shadow-[0_0_15px_rgba(97,218,255,0.15)]
      hover:shadow-[0_0_25px_rgba(97,218,255,0.25)]
      hover:border-[rgba(97,218,255,0.5)]
      before:bg-gradient-to-r before:from-[rgba(97,218,255,0)] before:via-[rgba(97,218,255,0.1)] before:to-[rgba(97,218,255,0)]
    `,
    purple: `
      bg-[rgba(168,97,255,0.1)]
      text-white
      border border-[rgba(168,97,255,0.3)]
      shadow-[0_0_15px_rgba(168,97,255,0.15)]
      hover:shadow-[0_0_25px_rgba(168,97,255,0.25)]
      hover:border-[rgba(168,97,255,0.5)]
      before:bg-gradient-to-r before:from-[rgba(168,97,255,0)] before:via-[rgba(168,97,255,0.1)] before:to-[rgba(168,97,255,0)]
    `,
  };

  const classes = `
    ${baseStyles}
    ${sizeStyles[size]}
    ${variantStyles[variant]}
    ${className}
  `;

  const buttonContent = (
    <>
      <span className="relative z-10 font-medium">{children}</span>
      
      {/* Gradient Glow Effect */}
      <motion.div
        className="absolute inset-0 z-0"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      />

      {/* RGB Shine Effect */}
      <motion.div
        className="absolute inset-0 z-0"
        initial={false}
        whileHover={{
          boxShadow: [
            '0 0 20px rgba(123,97,255,0.3) inset',
            '0 0 20px rgba(255,97,123,0.3) inset',
            '0 0 20px rgba(97,255,123,0.3) inset',
            '0 0 20px rgba(123,97,255,0.3) inset',
          ],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      {/* Hover Glow Overlay */}
      <motion.div
        className={`
          absolute inset-0 rounded-lg opacity-0 
          bg-gradient-to-r from-[rgba(123,97,255,0.1)] via-[rgba(255,97,123,0.1)] to-[rgba(97,255,123,0.1)]
          transition-opacity duration-300
          group-hover:opacity-20
        `}
        whileHover={{ opacity: 0.3 }}
        whileTap={{ opacity: 0.4 }}
      />
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {buttonContent}
      </Link>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      className={classes}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {buttonContent}
    </motion.button>
  );
};

export default GlowingButton; 