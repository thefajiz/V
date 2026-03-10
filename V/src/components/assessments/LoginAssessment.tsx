import React, { useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { LoginAssessmentData, Feeling, WellnessGoal, AssessmentQuestion } from './types';
import { FatoomModel } from '../animations/Fatoom3DAssistant';
import './styles.css';

interface LoginAssessmentProps {
  onSubmit: (assessment: LoginAssessmentData) => void;
}

const feelingQuestion: AssessmentQuestion<Feeling> = {
  question: "How are you feeling today?",
  options: [
    { value: 'very_good', label: 'Amazing! 😊', description: 'Full of energy and positivity' },
    { value: 'good', label: 'Pretty Good 🙂', description: 'Feeling positive overall' },
    { value: 'neutral', label: 'Okay 😐', description: 'Neither good nor bad' },
    { value: 'bad', label: 'Not Great 😕', description: 'Could use some support' },
    { value: 'very_bad', label: 'Struggling 😢', description: 'Need someone to talk to' }
  ]
};

const wellnessQuestion: AssessmentQuestion<WellnessGoal> = {
  question: "What would you like to focus on today?",
  options: [
    { value: 'reduce_stress', label: 'Reduce Stress 🧘‍♀️', description: 'Find peace and calmness' },
    { value: 'improve_sleep', label: 'Better Sleep 😴', description: 'Improve sleep quality' },
    { value: 'boost_mood', label: 'Boost Mood 🌟', description: 'Feel more positive' },
    { value: 'increase_energy', label: 'More Energy ⚡', description: 'Feel more energetic' },
    { value: 'better_focus', label: 'Better Focus 🎯', description: 'Improve concentration' }
  ]
};

const LoginAssessment: React.FC<LoginAssessmentProps> = ({ onSubmit }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<LoginAssessmentData>>({});

  const handleOptionSelect = (key: keyof LoginAssessmentData, value: Feeling | WellnessGoal) => {
    const newAnswers = { ...answers, [key]: value };
    setAnswers(newAnswers);

    if (step === 0) {
      setStep(1);
    } else if (step === 1 && newAnswers.feeling && newAnswers.wellness_goal) {
      onSubmit(newAnswers as LoginAssessmentData);
    }
  };

  const handleSkip = () => {
    onSubmit({ 
      feeling: 'neutral' as Feeling, 
      wellness_goal: 'general_wellness' as WellnessGoal 
    });
  };

  const currentQuestion = step === 0 ? feelingQuestion : wellnessQuestion;
  const currentKey = step === 0 ? 'feeling' : 'wellness_goal';

  return (
    <div className="assessment-container max-w-md mx-auto bg-gray-900/95 backdrop-blur-md rounded-lg p-6 shadow-xl">
      {/* Smaller Fatoom 3D Model */}
      <div className="w-24 h-24 mx-auto mb-4">
        <Canvas>
          <Suspense fallback={null}>
            <PerspectiveCamera makeDefault position={[0, 0, 5]} />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} />
            <FatoomModel />
            <OrbitControls enableZoom={false} enablePan={false} />
          </Suspense>
        </Canvas>
      </div>

      {/* Welcome Back text */}
      <h2 className="text-2xl font-bold text-white text-center mb-2">
        Welcome back!
      </h2>

      {/* Progress bar */}
      <div className="h-1 w-full bg-gray-800 rounded-full mb-4">
        <div 
          className="h-1 bg-purple-500 rounded-full transition-all duration-300"
          style={{ width: `${((step + 1) / 2) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-medium text-white mb-3">
            {currentQuestion.question}
          </h3>

          <div className="grid grid-cols-1 gap-2">
            {currentQuestion.options.map((option) => (
              <motion.button
                key={option.value}
                onClick={() => handleOptionSelect(currentKey, option.value)}
                className="p-3 text-left rounded-lg bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="font-medium text-white">{option.label}</div>
                {option.description && (
                  <div className="text-sm text-gray-400">{option.description}</div>
                )}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Skip button */}
      <div className="mt-4 text-center">
        <button
          onClick={handleSkip}
          className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
        >
          Skip assessment →
        </button>
      </div>
    </div>
  );
};

export default LoginAssessment; 