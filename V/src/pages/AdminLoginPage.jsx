import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InputField from '../components/InputField';
import GlowingButton from '../components/GlowingButton';
import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';
import { AnimatedText, HoverEffect, MicroInteraction, LoadingSpinner } from '../components/animations';
import QuoteCollage from '../components/QuoteCollage';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    let tempErrors = {};
    if (!password) {
      tempErrors.password = "Password is required.";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors({ ...errors, password: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});
    try {
      // Send JSON body for admin login
      const loginResponse = await axiosInstance.post('/api/admin/login', { password });

      if (loginResponse.data.access_token) {
        const token = loginResponse.data.access_token;
        localStorage.setItem('adminToken', token);
        toast.success('Admin login successful!');
        navigate('/admin/dashboard');
      }
    } catch (error) {
      console.error("Admin Login Error:", error);
      const errorMsg = error.response?.data?.detail || error.message || 'Admin login failed. Invalid credentials?';
      toast.error(errorMsg);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('currentUser');
      setErrors({ form: errorMsg });
      // Do NOT navigate away on error!
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-dark py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <QuoteCollage />
      
      <div className="max-w-md w-full space-y-8 p-10 relative overflow-hidden"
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
            text="Admin Portal"
            type="fadeIn"
            delay={0.2}
            className="text-4xl font-extrabold text-white"
          />
          <AnimatedText
            text="Access the admin dashboard"
            type="fadeIn"
            delay={0.4}
            className="mt-2 text-sm text-gray-400"
          />
        </div>

        <form className="mt-8 space-y-6 relative z-10" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
          <HoverEffect scale={1.02}>
            <InputField
                id="password"
              type="password"
                label="Admin Password"
                value={password}
                onChange={handleChange}
                error={errors.password}
                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-700 placeholder-gray-500 text-white bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-500/50"
                style={{
                  boxShadow: '0 0 10px rgba(139, 92, 246, 0.1)',
                  background: 'linear-gradient(135deg, rgba(17, 25, 40, 0.8) 0%, rgba(30, 41, 59, 0.6) 100%)',
                }}
            />
          </HoverEffect>
          </div>

          {errors.form && (
            <div className="text-center text-sm text-red-400">
              {errors.form}
            </div>
          )}

          <div>
            <MicroInteraction type="button">
              <GlowingButton
                type="submit"
                variant="primary"
                className="w-full"
                disabled={isLoading}
                style={{
                  boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)',
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.8) 0%, rgba(91, 33, 182, 0.8) 100%)',
                }}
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
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage; 