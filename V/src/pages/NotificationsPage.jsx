import React, { useState, useEffect } from 'react';
import NotificationCard from '../components/NotificationCard';
import Button from '../components/Button';
// Removed: import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';

// --- Added: Placeholder Data --- Start
const placeholderNotifications = [
  {
    id: 'notif1',
    title: 'Reminder: Mindful Breathing',
    message: 'Take 5 minutes today for your mindful breathing exercise. Find a calm space and focus on your breath.',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    read: false,
  },
  {
    id: 'notif2',
    title: 'Weekly Review Available',
    message: 'Your weekly summary and reflection prompts for the past week are ready. Check the Reviews section!',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    read: false,
  },
  {
    id: 'notif3',
    title: 'New Resource Added',
    message: 'Check out the new article on managing stress during busy times in the Resources section.',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    read: true,
  },
];
// --- Placeholder Data --- End

const NotificationsPage = () => {
  // Use placeholder data
  const [notifications, setNotifications] = useState(placeholderNotifications);
  const [isLoading, setIsLoading] = useState(false); // Set initial loading to false
  const [error, setError] = useState(null);

  // --- Commented out API Fetching --- Start
  /*
  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("Fetching notifications...");
      const response = await axiosInstance.get('/notifications');
      console.log("Notifications Response:", response.data);
      const notificationsArray = response.data?.notifications ?? [];
      setNotifications(Array.isArray(notificationsArray) ? notificationsArray : []);
    } catch (err) {
      console.error("Error fetching notifications:", err);
      const errorMsg = err.response?.data?.detail || 'Failed to load notifications.';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);
  */
  // --- Commented out API Fetching --- End

  // --- Simplified Handlers for Demo --- //
  const handleDismiss = (id) => {
    console.log(`Dismissing notification ${id} (Placeholder)`);
    // Optimistic UI update
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast.success('Notification dismissed (Demo)');
    // No API call in demo mode
  };

  const handleMarkAllRead = () => {
    console.log("Marking all as read (Placeholder)");
    // Optimistic UI update
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read (Demo)');
    // No API call in demo mode
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all notifications (Demo)?')) {
        console.log("Clearing all notifications (Placeholder)");
        // Optimistic UI update
        setNotifications([]);
        toast.success('All notifications cleared (Demo)');
        // No API call in demo mode
    }
  };

  // Check if all notifications are read (use the safeguard)
  const areAllRead = Array.isArray(notifications) && notifications.length > 0 && notifications.every(n => n.read);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Notifications</h1>
        <div className="space-x-2">
            {/* Ensure button logic works with placeholder data */}
            <Button variant="secondary" size="sm" onClick={handleMarkAllRead} disabled={isLoading || notifications.length === 0 || areAllRead}>
                Mark All Read
            </Button>
            <Button variant="outline" size="sm" onClick={handleClearAll} disabled={isLoading || notifications.length === 0}>
                Clear All
            </Button>
        </div>
      </div>

      {isLoading && <p className="text-center text-gray-500 dark:text-gray-400">Loading notifications...</p>}
      {error && <p className="text-center text-red-500 dark:text-red-400">{error}</p>}

      {!isLoading && !error && notifications.length === 0 && (
        <p className="text-center text-gray-500 dark:text-gray-400">You have no notifications.</p>
      )}

      {!isLoading && !error && notifications.length > 0 && (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onDismiss={handleDismiss} // Pass updated dismiss handler
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage; 