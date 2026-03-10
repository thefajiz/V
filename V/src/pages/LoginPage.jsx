import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import InputField from '../components/InputField';
import GlowingButton from '../components/GlowingButton';
import axiosInstance from '../utils/axiosInstance'; // Import axios instance
import toast from 'react-hot-toast'; // Import toast
import { AnimatedText, HoverEffect, MicroInteraction, LoadingSpinner, Fatoom3DAssistant } from '../components/animations';
import QuoteCollage from '../components/QuoteCollage';
import { jwtDecode } from 'jwt-decode';
// import useAuthStore from '../stores/useAuthStore'; // Placeholder for auth state

// Define feeling map at the top level
const feelingMap = {
  'very_bad': 'very_bad',
  'bad': 'bad',
  'neutral': 'neutral',
  'good': 'good',
  'very_good': 'very_good'
};

// Define wellness goals map
const wellnessGoalMap = {
  'Stress management': 'reduce_stress',
  'Mood improvement': 'boost_mood',
  'Relaxation techniques': 'relaxation',
  'General wellness': 'general_wellness',
  'Improve sleep': 'improve_sleep'
};

const assessmentQuestions = [
  {
    question: "How are you feeling today?",
    options: [
      "I'm feeling great and energetic",
      "I'm feeling okay, but could be better",
      "I'm feeling a bit down",
      "I'm not sure how I feel"
    ]
  },
  {
    question: "What would you like to focus on today?",
    options: [
      "Stress management",
      "Mood improvement",
      "Relaxation techniques",
      "General wellness"
    ]
  }
];

const LoginPage = () => {
  const navigate = useNavigate();
  // const { setToken, setUser } = useAuthStore(state => ({ setToken: state.setToken, setUser: state.setUser })); // Example Zustand
  const [formData, setFormData] = useState({
    email: '', // Use email as username
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showAssessment, setShowAssessment] = useState(false);

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.email) {
      tempErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Email is invalid.";
    }
    if (!formData.password) {
      tempErrors.password = "Password is required.";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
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
        // Create form data with correct field names
        const loginFormData = new URLSearchParams();
        loginFormData.append('username', formData.email);
        loginFormData.append('password', formData.password);

        console.log('Submitting login for:', formData.email);
        
        const response = await axiosInstance.post('/auth/login', loginFormData, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        console.log('Login response:', response.data);

        if (response.data.access_token) {
          const token = response.data.access_token;
          
          // Store token
          localStorage.setItem('authToken', token);
          
          // Set default headers for future requests
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          // Extract user ID from token
          try {
            const decodedToken = jwtDecode(token);
            console.log('Decoded token:', decodedToken); // Debug log
            
            // Since the backend is using email as sub, we'll use that
            const userEmail = decodedToken.sub;
            console.log('User email from token:', userEmail);
            
            if (!userEmail) {
              throw new Error('No user email found in token');
            }

            // Create minimal user object
            const user = {
              id: userEmail, // Use email as ID since that's what backend expects
              email: userEmail
            };
            localStorage.setItem('currentUser', JSON.stringify(user));
            localStorage.setItem('currentUserId', userEmail);
            
          } catch (error) {
            console.error('Error decoding token:', error);
            throw new Error('Failed to extract user information from token');
          }
          
          // Show success message
          toast.success('Login successful!');
          
          // Show assessment after successful login
          setShowAssessment(true);
        } else {
          throw new Error('No access token received');
        }
      } catch (error) {
        console.error('Login error:', error);
        const errorMessage = error.response?.data?.detail || error.message || 'Login failed. Please try again.';
        toast.error(errorMessage);
        setErrors({ submit: errorMessage });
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
        onAssessmentComplete={async (assessmentData) => {
          console.log('Login Assessment Data:', assessmentData);
          setShowAssessment(false);
          
          try {
            // Transform assessment data to match backend expectations
            const loginAssessment = {
              feeling: feelingMap[assessmentData.feeling] || 'neutral',
              wellness_goal: wellnessGoalMap[assessmentData.wellness_goal] || 'general_wellness'
            };

            console.log('Transformed assessment data:', loginAssessment);

            // Save assessment to wellness endpoint
            const response = await axiosInstance.post('/wellness/assessment/login', loginAssessment);
            console.log('Assessment response:', response.data);

            // Check if response is successful (2xx status code)
            if (response.status >= 200 && response.status < 300) {
              // Store assessment data and exercises in localStorage
              localStorage.setItem('userAssessment', JSON.stringify({
                ...loginAssessment,
                exercises: response.data.exercises || [],
                message: response.data.message || 'Welcome to your wellness journey!'
              }));

              // Show success message
              toast.success('Assessment completed successfully!');
              
              // Navigate to chat page
              navigate('/chat', { replace: true });
            } else {
              // Handle non-2xx responses
              throw new Error(response.data?.detail || 'Invalid response from server');
            }
          } catch (error) {
            console.error('Failed to save assessment:', error);
            
            // Only show error toast if it's a real error (not a 2xx response)
            if (error.response?.status >= 400) {
              toast.error(error.response?.data?.detail || 'Failed to save assessment. Please try again.');
            }
            
            // Store assessment data locally if backend save fails
            localStorage.setItem('userAssessment', JSON.stringify({
              feeling: feelingMap[assessmentData.feeling] || 'neutral',
              wellness_goal: wellnessGoalMap[assessmentData.wellness_goal] || 'general_wellness',
              exercises: [],
              message: 'Assessment saved locally due to server error'
            }));
            
            // Still navigate to chat page even if there was an error
            navigate('/chat', { replace: true });
          }
        }}
        isSignup={false}
      />
      
      <div className={`max-w-md w-full space-y-8 p-10 bg-gray-900/80 backdrop-blur-sm rounded-xl shadow-lg border border-gray-800 relative overflow-hidden ${showAssessment ? 'pointer-events-none opacity-30' : ''}`}>
        {/* Glowing border effect */}
        <div className="absolute inset-0 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-purple-500/20 animate-gradient-x"></div>
        </div>
        
        <div className="relative z-10 text-center">
          <AnimatedText
            text="Welcome Back"
            type="fadeIn"
            delay={0.2}
            className="text-4xl font-extrabold text-white"
          />
          <AnimatedText
            text="Sign in to continue your wellness journey"
            type="fadeIn"
            delay={0.4}
            className="mt-2 text-sm text-gray-400"
          />
        </div>

        <form className="mt-8 space-y-6 relative z-10" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
            <HoverEffect scale={1.02}>
              <InputField
                id="email"
                type="email"
                label="Email address"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-700 placeholder-gray-500 text-white bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-500/50"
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
              />
            </HoverEffect>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              <Link to="/forgot-password" className="font-medium text-purple-400 hover:text-purple-300 transition-colors duration-200">
                Forgot your password?
              </Link>
            </div>
          </div>

          <div>
            <MicroInteraction type="button">
              <GlowingButton
                type="submit"
                variant="primary"
                className="w-full"
                disabled={isLoading || showAssessment}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <LoadingSpinner size={20} color="#ffffff" />
                    <span className="ml-2">Signing in...</span>
                  </div>
                ) : (
                  'Sign in'
                )}
              </GlowingButton>
            </MicroInteraction>
          </div>

          <div className="text-center">
            <AnimatedText
              text="Don't have an account?"
              type="fadeIn"
              delay={0.6}
              className="text-sm text-gray-400"
            />
            <MicroInteraction type="button">
              <Link
                to="/signup"
                className="ml-2 font-medium text-purple-400 hover:text-purple-300 transition-colors duration-200"
              >
                Sign up
              </Link>
            </MicroInteraction>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage; 