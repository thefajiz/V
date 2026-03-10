import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';
import InputField from '../components/InputField';
import Button from '../components/Button';
import useAuthStore from '../store/authStore';
import jwt_decode from 'jwt-decode';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser, setToken, setIsAuthenticated } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);

      console.log('Sending login request...');
      const response = await axiosInstance.post('/auth/login', formData);
      console.log('Login response:', response.data);
      
      if (response.data && response.data.access_token) {
        // Store token
        localStorage.setItem('token', response.data.access_token);
        
        // Decode token to get user data
        const decodedToken = jwt_decode(response.data.access_token);
        console.log('Decoded token:', decodedToken);
        
        // Extract user data from token
        const userData = {
          id: decodedToken.user_id, // This should be the MongoDB ObjectId
          email: decodedToken.sub,
          full_name: '' // We'll get this from the user profile
        };
        
        console.log('Extracted user data:', userData);
        
        if (!userData.id) {
          console.error('No user ID found in token:', decodedToken);
          throw new Error('No user ID found in token');
        }

        // Verify the user ID format
        if (typeof userData.id !== 'string' || userData.id.length !== 24) {
          console.error('Invalid user ID format:', userData.id);
          throw new Error('Invalid user ID format');
        }
        
        // Update auth store with user data from token
        setUser(userData);
        setToken(response.data.access_token);
        setIsAuthenticated(true);
        
        // Fetch user profile to get full name
        try {
          const profileResponse = await axiosInstance.get('/users/me');
          console.log('User profile response:', profileResponse.data);
          if (profileResponse.data) {
            setUser({
              ...userData,
              full_name: profileResponse.data.full_name || ''
            });
          }
        } catch (profileError) {
          console.error('Error fetching user profile:', profileError);
          // Continue without the full name
        }
        
        toast.success('Login successful!');
        navigate('/chat');
      } else {
        console.error('Login response missing access token:', response.data);
        throw new Error('Login successful but no token received');
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMsg = error.response?.data?.detail || error.message || 'Login failed';
      toast.error(errorMsg);
      // Clear any existing token on failure
      localStorage.removeItem('token');
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-900 dark:text-white">Login</h2>
        <form onSubmit={handleSubmit}>
          <InputField
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="mb-4"
          />
          <InputField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            className="mb-6"
          />
          <Button
            type="submit"
            variant="primary"
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage; 