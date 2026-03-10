import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';

const LandingPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-gradient-to-br from-phthalo-green-light via-phthalo-green to-phthalo-green-dark dark:from-gray-800 dark:via-gray-900 dark:to-black text-white">
      <h1 className="text-6xl md:text-8xl font-bold mb-4">
        V
      </h1>
      <p className="text-2xl md:text-3xl font-light mb-8">
        "V are in this together"
      </p>
      <p className="max-w-2xl text-lg md:text-xl mb-10">
        Welcome to V, your personal AI companion for mental wellness. Start a conversation, explore resources, and take a step towards a healthier mind.
      </p>
      <div className="space-x-4">
        <Link to="/signup">
          <Button variant="secondary" className="bg-white text-phthalo-green hover:bg-gray-100 dark:bg-gray-200 dark:text-gray-900 dark:hover:bg-gray-300 px-8 py-3 text-lg">
            Get Started
          </Button>
        </Link>
        <Link to="/login">
          <Button variant="outline" className="border-white text-white hover:bg-white hover:text-phthalo-green dark:hover:text-phthalo-green-dark px-8 py-3 text-lg">
            Login
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default LandingPage; 