import React from 'react';
import GlowingButton from './GlowingButton';

const HeroSection = () => {
  return (
    <div className="relative min-h-screen bg-background-dark pt-24">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background-dark to-gray-900/50" />
      
      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-glow-blue rounded-full filter blur-3xl opacity-20 animate-glow-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-glow-purple rounded-full filter blur-3xl opacity-20 animate-glow-pulse" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
            <span className="bg-gradient-to-r from-glow-blue via-glow-purple to-glow-orange bg-clip-text text-transparent">
              Transform Your Workflow
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto animate-fade-in animation-delay-200">
            Experience the future of productivity with our AI-powered platform. Streamline your tasks, boost efficiency, and achieve more.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in animation-delay-400">
            <GlowingButton variant="blue" size="lg">
              Get Started Free
            </GlowingButton>
            <GlowingButton variant="purple" size="lg">
              Watch Demo
            </GlowingButton>
          </div>
        </div>

        {/* Feature preview cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'AI-Powered',
              description: 'Leverage cutting-edge AI to automate your workflow',
              icon: '🤖',
              variant: 'blue',
            },
            {
              title: 'Real-time Sync',
              description: 'Stay in sync across all your devices',
              icon: '⚡',
              variant: 'purple',
            },
            {
              title: 'Secure & Private',
              description: 'Enterprise-grade security for your data',
              icon: '🔒',
              variant: 'orange',
            },
          ].map((feature, index) => (
            <div
              key={feature.title}
              className="animate-fade-in"
              style={{ animationDelay: `${(index + 1) * 200}ms` }}
            >
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 hover:shadow-glow-md transition-all duration-300">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroSection; 