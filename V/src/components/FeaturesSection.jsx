import React from 'react';
import GlowingCard from './GlowingCard';

const FeaturesSection = () => {
  const features = [
    {
      title: 'AI-Powered Automation',
      description: 'Let our advanced AI handle repetitive tasks while you focus on what matters most.',
      icon: '🤖',
      variant: 'blue',
    },
    {
      title: 'Real-time Collaboration',
      description: 'Work seamlessly with your team, no matter where they are in the world.',
      icon: '🌐',
      variant: 'purple',
    },
    {
      title: 'Smart Analytics',
      description: 'Get actionable insights from your data with our powerful analytics engine.',
      icon: '📊',
      variant: 'orange',
    },
    {
      title: 'Secure Cloud Storage',
      description: 'Your data is safe with enterprise-grade encryption and security.',
      icon: '🔒',
      variant: 'blue',
    },
    {
      title: 'Custom Workflows',
      description: 'Create and automate workflows that match your unique business needs.',
      icon: '⚙️',
      variant: 'purple',
    },
    {
      title: '24/7 Support',
      description: 'Our dedicated support team is always here to help you succeed.',
      icon: '💬',
      variant: 'orange',
    },
  ];

  return (
    <section className="py-24 bg-background-dark relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background-dark to-gray-900/50" />
      
      {/* Glowing orbs */}
      <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-glow-purple rounded-full filter blur-3xl opacity-20 animate-glow-pulse" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-glow-orange rounded-full filter blur-3xl opacity-20 animate-glow-pulse" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 animate-fade-in">
            <span className="bg-gradient-to-r from-glow-blue via-glow-purple to-glow-orange bg-clip-text text-transparent">
              Powerful Features
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto animate-fade-in animation-delay-200">
            Everything you need to boost your productivity and streamline your workflow
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="animate-fade-in"
              style={{ animationDelay: `${(index + 1) * 100}ms` }}
            >
              <GlowingCard variant={feature.variant}>
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </GlowingCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection; 