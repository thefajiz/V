import React from 'react';
import { 
  LoadingSpinner, 
  HoverEffect, 
  AnimatedText, 
  MouseFollower, 
  MicroInteraction 
} from './animations';

const AnimationDemo = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Mouse Follower - Add this to your main App component */}
      <MouseFollower />

      <div className="max-w-4xl mx-auto space-y-12">
        {/* Loading Spinner Demo */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Loading Animation</h2>
          <div className="flex space-x-4">
            <LoadingSpinner size={40} color="#3B82F6" />
            <LoadingSpinner size={60} color="#10B981" />
            <LoadingSpinner size={80} color="#F59E0B" />
          </div>
        </section>

        {/* Hover Effect Demo */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Hover Effects</h2>
          <div className="grid grid-cols-3 gap-4">
            <HoverEffect scale={1.1}>
              <div className="p-4 bg-blue-500 text-white rounded-lg text-center">
                Hover me!
              </div>
            </HoverEffect>
            <HoverEffect scale={1.2}>
              <div className="p-4 bg-green-500 text-white rounded-lg text-center">
                Scale up!
              </div>
            </HoverEffect>
            <HoverEffect scale={1.15}>
              <div className="p-4 bg-purple-500 text-white rounded-lg text-center">
                Try me!
              </div>
            </HoverEffect>
          </div>
        </section>

        {/* Animated Text Demo */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Text Animations</h2>
          <div className="space-y-4">
            <AnimatedText 
              text="Fade In Effect" 
              type="fadeIn" 
              delay={0.2}
              className="text-2xl font-bold text-blue-600"
            />
            <AnimatedText 
              text="Slide In Effect" 
              type="slideIn" 
              delay={0.4}
              className="text-2xl font-bold text-green-600"
            />
            <AnimatedText 
              text="Scale In Effect" 
              type="scaleIn" 
              delay={0.6}
              className="text-2xl font-bold text-purple-600"
            />
          </div>
        </section>

        {/* Micro-interactions Demo */}
        <section className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Micro-interactions</h2>
          <div className="grid grid-cols-3 gap-4">
            <MicroInteraction type="button">
              <button className="w-full p-4 bg-blue-500 text-white rounded-lg">
                Button Effect
              </button>
            </MicroInteraction>
            <MicroInteraction type="card">
              <div className="p-4 bg-green-500 text-white rounded-lg">
                Card Effect
              </div>
            </MicroInteraction>
            <MicroInteraction type="icon">
              <div className="p-4 bg-purple-500 text-white rounded-lg text-center">
                Icon Effect
              </div>
            </MicroInteraction>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AnimationDemo; 