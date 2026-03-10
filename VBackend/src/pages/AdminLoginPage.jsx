import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance'; // Assuming you have this configured
import toast from 'react-hot-toast';
import InputField from '../components/InputField'; // Reuse existing component if available
import Button from '../components/Button'; // Reuse existing component if available
import useAuthStore from '../store/authStore';

const AdminLoginPage = () => {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { setIsAdmin, isAdmin } = useAuthStore();

  // Check if already logged in as admin
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken && isAdmin) {
      navigate('/admin/dashboard');
    }
  }, [navigate, isAdmin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password) {
      toast.error('Password is required');
      return;
    }
    setIsLoading(true);
    try {
      const response = await axiosInstance.post('/admin/login', { password });
      if (response.data && response.data.access_token) {
        // Store admin token
        localStorage.setItem('adminToken', response.data.access_token);
        // Update auth store
        setIsAdmin(true);
        toast.success('Admin login successful!');
        navigate('/admin/dashboard');
      } else {
        throw new Error('Login successful but no token received.');
      }
    } catch (error) {
      console.error("Admin Login Error:", error);
      const errorMsg = error.response?.data?.detail || error.message || 'Admin login failed. Invalid credentials?';
      toast.error(errorMsg);
      // Clear any existing admin token on failure
      localStorage.removeItem('adminToken');
      setIsAdmin(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-900 dark:text-white">Admin Login</h2>
        <form onSubmit={handleLogin}>
          <InputField
            id="admin-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            required
            className="mb-4"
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

export default AdminLoginPage; 