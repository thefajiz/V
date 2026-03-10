import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';
import Button from '../components/Button';
import useAuthStore from '../store/authStore';

const AdminDashboardPage = () => {
  const [instructions, setInstructions] = useState('');
  const [initialInstructions, setInitialInstructions] = useState('');
  const [criticalMessages, setCriticalMessages] = useState([]);
  const [isLoadingInstructions, setIsLoadingInstructions] = useState(true);
  const [isLoadingCritical, setIsLoadingCritical] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { isAdmin } = useAuthStore();

  const fetchInstructions = useCallback(async () => {
    setIsLoadingInstructions(true);
    try {
      const response = await axiosInstance.get('/admin/instructions');
      const fetchedInstructions = response.data?.instructions || '';
      setInstructions(fetchedInstructions);
      setInitialInstructions(fetchedInstructions);
    } catch (err) {
      console.error("Error fetching instructions:", err);
      setError('Failed to load system instructions.');
      toast.error('Failed to load system instructions.');
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/admin/login');
      }
    } finally {
      setIsLoadingInstructions(false);
    }
  }, [navigate]);

  const fetchCriticalMessages = useCallback(async () => {
    setIsLoadingCritical(true);
    try {
      const response = await axiosInstance.get('/admin/critical');
      setCriticalMessages(Array.isArray(response.data?.messages) ? response.data.messages : []);
    } catch (err) {
      console.error("Error fetching critical messages:", err);
      setError('Failed to load critical messages.');
      toast.error('Failed to load critical messages.');
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/admin/login');
      }
    } finally {
      setIsLoadingCritical(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin/login');
      return;
    }
    setError(null);
    fetchInstructions();
    fetchCriticalMessages();
    const intervalId = setInterval(fetchCriticalMessages, 30000);
    return () => clearInterval(intervalId);
  }, [fetchInstructions, fetchCriticalMessages, navigate, isAdmin]);

  const handleSaveInstructions = async () => {
    setIsSaving(true);
    try {
      await axiosInstance.put('/admin/instructions', { instructions });
      toast.success('System instructions updated successfully!');
      setInitialInstructions(instructions);
    } catch (err) {
      console.error("Error saving instructions:", err);
      toast.error('Failed to save instructions.');
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/admin/login');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    toast.success("Logged out successfully.");
    navigate('/admin/login');
  };

  const hasInstructionsChanged = instructions !== initialInstructions;

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <Button onClick={handleLogout} variant="outline" size="sm">Logout</Button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Error:</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">System Instructions</h2>
        {isLoadingInstructions ? (
          <p className="text-gray-500 dark:text-gray-400">Loading instructions...</p>
        ) : (
          <>
            <textarea
              className="w-full h-40 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Enter system instructions for the chatbot..."
            />
            <Button
              onClick={handleSaveInstructions}
              disabled={isSaving || !hasInstructionsChanged}
              className="mt-4"
            >
              {isSaving ? 'Saving...' : 'Save Instructions'}
            </Button>
            {!hasInstructionsChanged && !isSaving && (
              <span className="text-sm text-gray-500 dark:text-gray-400 ml-3">No changes to save</span>
            )}
          </>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Recent Critical Messages</h2>
        {isLoadingCritical ? (
          <p className="text-gray-500 dark:text-gray-400">Loading critical messages...</p>
        ) : criticalMessages.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No critical messages found.</p>
        ) : (
          <ul className="space-y-3">
            {criticalMessages.map((msg) => (
              <li key={msg.id || msg._id} className="p-3 border border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20 rounded-md">
                <p className="text-sm text-gray-600 dark:text-gray-400">User ID: {msg.userId || 'N/A'}</p>
                <p className="text-gray-800 dark:text-gray-200 my-1">{msg.text}</p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {msg.timestamp ? new Date(msg.timestamp).toLocaleString() : 'No timestamp'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage; 