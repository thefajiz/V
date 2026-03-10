import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import InputField from '../components/InputField';
import GlowingButton from '../components/GlowingButton';
import axiosInstance from '../utils/axiosInstance'; // Import axios instance
import toast from 'react-hot-toast'; // Import toast
import { AnimatedText, HoverEffect, MicroInteraction, LoadingSpinner, Fatoom3DAssistant } from '../components/animations';
import QuoteCollage from '../components/QuoteCollage';
// import useAuthStore from '../stores/useAuthStore'; // Placeholder for auth state

const assessmentQuestions = [
  {
    question: "What brings you to our wellness platform?",
    options: [
      "I want to improve my mental health",
      "I'm looking for stress management tools",
      "I need help with anxiety or depression",
      "I'm interested in personal growth"
    ]
  },
  {
    question: "What are your primary wellness goals?",
    options: [
      "Better stress management",
      "Improved emotional balance",
      "Enhanced self-awareness",
      "Building healthy habits"
    ]
  },
  {
    question: "How do you usually cope with stress?",
    options: [
      "Physical exercise",
      "Meditation or mindfulness",
      "Talking to friends/family",
      "I'm not sure how to cope effectively"
    ]
  },
  {
    question: "What type of support interests you most?",
    options: [
      "Guided meditation exercises",
      "Cognitive behavioral techniques",
      "Mood tracking and journaling",
      "Community support and sharing"
    ]
  }
];

const SignUpPage = () => {
  const navigate = useNavigate();
  // const signup = useAuthStore(state => state.signup); // Placeholder
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showAssessment, setShowAssessment] = useState(false);

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.name) tempErrors.name = "Name is required.";
    if (!formData.email) {
      tempErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Email is invalid.";
    }
    if (!formData.password) {
      tempErrors.password = "Password is required.";
    } else if (formData.password.length < 6) { // Example: min length 6
      tempErrors.password = "Password must be at least 6 characters.";
    }
    if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    // Optionally clear specific error on change
    if (errors[e.target.id]) {
      setErrors({ ...errors, [e.target.id]: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      setErrors({});
      try {
        const payload = {
            full_name: formData.name,
            email: formData.email,
            password: formData.password
        };
        console.log('Submitting signup:', payload);

        // Assuming backend expects JSON for registration
        const response = await axiosInstance.post('/auth/register', payload);

        // Check for successful response (adjust based on your backend)
        // For example, if backend returns the created user or just a success message
        console.log('Signup response:', response.data); 

        toast.success('Signup successful! Please complete your assessment.');
        setShowAssessment(true); // Show assessment modal
        // navigate('/login'); // Move navigation after assessment

      } catch (error) {
        console.error("Signup failed:", error);
        let errorMsg = 'Signup failed. Please try again.';
         if (error.response && error.response.data) {
            // Handle specific validation errors or other details from backend
            if (error.response.data.detail) {
                // Handle FastAPI validation errors (often an array)
                if (Array.isArray(error.response.data.detail)) {
                     errorMsg = error.response.data.detail.map(err => `${err.loc[1]}: ${err.msg}`).join(', ');
                } else {
                    errorMsg = error.response.data.detail; // Handle single string detail
                }
            } else if (typeof error.response.data === 'string') {
                errorMsg = error.response.data; // Handle plain string error
            }
         }
        setErrors({ form: errorMsg });
        toast.error(errorMsg);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-dark py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <QuoteCollage />
      
      <Fatoom3DAssistant
        modal={true}
        isVisible={showAssessment}
        onAssessmentComplete={(assessmentData) => {
          console.log('Signup Assessment Data:', assessmentData);
          setShowAssessment(false);
          navigate('/chat');
        }}
        isSignup={true}
      />
      
      <div className={`max-w-md w-full space-y-8 p-10 relative overflow-hidden ${showAssessment ? 'pointer-events-none opacity-30' : ''}`}
        style={{
          background: 'linear-gradient(135deg, rgba(23, 25, 35, 0.9) 0%, rgba(30, 41, 59, 0.8) 100%)',
          borderRadius: '16px',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          boxShadow: '0 0 20px rgba(139, 92, 246, 0.15)',
        }}>
        <div className="absolute inset-0 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-purple-500/20 animate-gradient-x"></div>
        </div>
        
        <div className="relative z-10 text-center">
          <AnimatedText
            text="Create Your Account"
            type="fadeIn"
            delay={0.2}
            className="text-4xl font-extrabold text-white"
          />
          <AnimatedText
            text="Start your wellness journey today"
            type="fadeIn"
            delay={0.4}
            className="mt-2 text-sm text-gray-400"
          />
        </div>

        <form className="mt-8 space-y-6 relative z-10" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <HoverEffect scale={1.02}>
              <InputField
                id="name"
                type="text"
                label="Full Name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-700 placeholder-gray-500 text-white bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-500/50"
                style={{
                  boxShadow: '0 0 10px rgba(139, 92, 246, 0.1)',
                  background: 'linear-gradient(135deg, rgba(17, 25, 40, 0.8) 0%, rgba(30, 41, 59, 0.6) 100%)',
                }}
              />
            </HoverEffect>

            <HoverEffect scale={1.02}>
          <InputField
            id="email"
                type="email"
            label="Email address"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-700 placeholder-gray-500 text-white bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-500/50"
                style={{
                  boxShadow: '0 0 10px rgba(139, 92, 246, 0.1)',
                  background: 'linear-gradient(135deg, rgba(17, 25, 40, 0.8) 0%, rgba(30, 41, 59, 0.6) 100%)',
                }}
              />
            </HoverEffect>

            <HoverEffect scale={1.02}>
          <InputField
            id="password"
                type="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-700 placeholder-gray-500 text-white bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-500/50"
                style={{
                  boxShadow: '0 0 10px rgba(139, 92, 246, 0.1)',
                  background: 'linear-gradient(135deg, rgba(17, 25, 40, 0.8) 0%, rgba(30, 41, 59, 0.6) 100%)',
                }}
              />
            </HoverEffect>

            <HoverEffect scale={1.02}>
          <InputField
            id="confirmPassword"
                type="password"
            label="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-700 placeholder-gray-500 text-white bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-500/50"
                style={{
                  boxShadow: '0 0 10px rgba(139, 92, 246, 0.1)',
                  background: 'linear-gradient(135deg, rgba(17, 25, 40, 0.8) 0%, rgba(30, 41, 59, 0.6) 100%)',
                }}
              />
            </HoverEffect>
          </div>

          <div>
            <MicroInteraction type="button">
              <GlowingButton
                type="submit"
                variant="primary"
                className="w-full"
                disabled={isLoading || showAssessment}
                style={{
                  boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)',
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.8) 0%, rgba(91, 33, 182, 0.8) 100%)',
                }}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <LoadingSpinner size={20} color="#ffffff" />
                    <span className="ml-2">Creating account...</span>
                  </div>
                ) : (
                  'Sign up'
                )}
            </GlowingButton>
            </MicroInteraction>
          </div>

          <div className="text-center">
            <AnimatedText
              text="Already have an account?"
              type="fadeIn"
              delay={0.6}
              className="text-sm text-gray-400"
            />
            <MicroInteraction type="button">
              <Link
                to="/login"
                className="ml-2 font-medium text-purple-400 hover:text-purple-300 transition-colors duration-200"
                style={{
                  textShadow: '0 0 10px rgba(139, 92, 246, 0.3)',
                }}
              >
                Sign in
              </Link>
            </MicroInteraction>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUpPage; 