/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // Enable class-based dark mode
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Define custom theme colors
        background: {
          light: '#E6DED0', // Cappuccino White
          dark: '#0A0A0A',  // Dark Gray
        },
        'chat-background': { // Added for chat interface area
          light: '#F8F8F8', // Off-White
          dark: '#1A1A1A',  // New dark gray for chat/sidebar
        },
        'input-background': { // Added for form input fields
          light: '#FFFFFF', // White
          dark: '#0A0A0A',  // Dark background requested by user
        },
        'phthalo-green': {
          light: '#86efac', // Lighter shade for dark mode elements
          DEFAULT: '#15803d', // Primary green
          dark: '#14532d', // Darker shade for hover/active states
        },
        // Huly.io inspired colors
        'glow-blue': {
          light: '#3B82F6',
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
        },
        'glow-purple': {
          light: '#A855F7',
          DEFAULT: '#9333EA',
          dark: '#7E22CE',
        },
        'glow-orange': {
          light: '#F97316',
          DEFAULT: '#EA580C',
          dark: '#C2410C',
        },
        // You can add other theme colors here (primary, secondary, accent, etc.)
        primary: '#123524', // Alias for easier use
        secondary: '#YOUR_SECONDARY_COLOR', // Define a secondary color
        accent: '#YOUR_ACCENT_COLOR',    // Define an accent color
        'background-dark': '#0A0A0F',
      },
      fontFamily: {
        sans: ['Avenir Next', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        display: ['Avenir Next', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        body: ['Avenir Next', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-shift': 'glow-shift 3s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease-out forwards',
        'slide-up': 'slide-up 0.5s ease-out forwards',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': {
            opacity: '0.1',
          },
          '50%': {
            opacity: '0.15',
          },
        },
        'glow-shift': {
          '0%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
          '100%': { 'background-position': '0% 50%' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(59, 130, 246, 0.3)',
        'glow-md': '0 0 20px rgba(59, 130, 246, 0.4)',
        'glow-lg': '0 0 30px rgba(59, 130, 246, 0.5)',
        'glow-purple': '0 0 20px rgba(168, 85, 247, 0.4)',
        'glow-orange': '0 0 20px rgba(249, 115, 22, 0.4)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      // Extend other theme properties like spacing, borderRadius etc.
    },
  },
  plugins: [
    require('@tailwindcss/forms'), // If you use form styling plugin
  ],
} 