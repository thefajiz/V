import React, { useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import {
  SignupAssessmentData,
  StressManagement,
  PeakTime,
  ExercisePreference,
  MindfulnessPreference,
  AssessmentQuestion
} from './types';
import { FatoomModel } from '../animations/Fatoom3DAssistant';
import './styles.css';

interface SignupAssessmentProps {
  onSubmit: (assessment: SignupAssessmentData) => void;
}

const questions: AssessmentQuestion<StressManagement | PeakTime | ExercisePreference | MindfulnessPreference>[] = [
  {
    question: "How do you prefer to manage stress?",
    options: [
      { value: 'meditation', label: 'Meditation 🧘‍♀️', description: 'Find peace through mindfulness' },
      { value: 'exercise', label: 'Exercise 🏃‍♀️', description: 'Stay active to reduce stress' },
      { value: 'breathing', label: 'Breathing 💨', description: 'Use breathing techniques' },
      { value: 'journaling', label: 'Journaling ✍️', description: 'Write down thoughts and feelings' },
      { value: 'social_support', label: 'Talk it Out 💭', description: 'Share with friends or family' }
    ]
  },
  {
    question: "When do you feel most energetic?",
    options: [
      { value: 'morning', label: 'Morning 🌅', description: 'Early bird gets the worm' },
      { value: 'afternoon', label: 'Afternoon ☀️', description: 'Mid-day momentum' },
      { value: 'evening', label: 'Evening 🌆', description: 'Sunset serenity' },
      { value: 'night', label: 'Night 🌙', description: 'Night owl energy' }
    ]
  },
  {
    question: "What type of exercise do you enjoy most?",
    options: [
      { value: 'yoga', label: 'Yoga 🧘‍♀️', description: 'Flexibility and mindfulness' },
      { value: 'cardio', label: 'Cardio 🏃‍♀️', description: 'Get your heart pumping' },
      { value: 'strength', label: 'Strength 💪', description: 'Build strength and muscle' },
      { value: 'walking', label: 'Walking 🚶‍♀️', description: 'Simple and effective' },
      { value: 'dancing', label: 'Dancing 💃', description: 'Move to the rhythm' }
    ]
  },
  {
    question: "How do you prefer to practice mindfulness?",
    options: [
      { value: 'guided', label: 'Guided Meditation 🎧', description: 'Follow along with instructions' },
      { value: 'unguided', label: 'Silent Meditation 🧘‍♀️', description: 'Practice in silence' },
      { value: 'music', label: 'Calming Music 🎵', description: 'Relax with soothing sounds' },
      { value: 'nature_sounds', label: 'Nature Sounds 🌿', description: 'Connect with nature' },
      { value: 'silence', label: 'Complete Silence 🤫', description: 'Find peace in quiet' }
    ]
  }
];

const SignupAssessment: React.FC<SignupAssessmentProps> = ({ onSubmit }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<SignupAssessmentData>>({});

  const handleOptionSelect = (value: any) => {
    const newAnswers = { ...answers };
    switch (step) {
      case 0:
        newAnswers.stress_management = value;
        break;
      case 1:
        newAnswers.peak_time = value;
        break;
      case 2:
        newAnswers.exercise_preference = value;
        break;
      case 3:
        newAnswers.mindfulness_preference = value;
        break;
    }
    setAnswers(newAnswers);

    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      onSubmit(newAnswers as SignupAssessmentData);
    }
  };

  const handleSkip = () => {
    onSubmit({
      stress_management: 'meditation' as StressManagement,
      peak_time: 'morning' as PeakTime,
      exercise_preference: 'walking' as ExercisePreference,
      mindfulness_preference: 'guided' as MindfulnessPreference
    });
  };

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

      {/* Progress bar */}
      <div className="h-1 w-full bg-gray-800 rounded-full mb-4">
        <div 
          className="h-1 bg-purple-500 rounded-full transition-all duration-300"
          style={{ width: `${((step + 1) / questions.length) * 100}%` }}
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
            {step === 0 ? "Let's get to know you better!" : questions[step].question}
          </h3>

          <div className="grid grid-cols-1 gap-2">
            {questions[step].options.map((option) => (
              <motion.button
                key={option.value}
                onClick={() => handleOptionSelect(option.value)}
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

export default SignupAssessment; 