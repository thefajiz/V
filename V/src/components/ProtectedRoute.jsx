import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import toast from 'react-hot-toast'; // Optional: for notifications

const ProtectedRoute = ({ children }) => {
  // Check for the regular user authentication token
  // Adjust 'authToken' if you use a different key in localStorage for user tokens
  const token = localStorage.getItem('authToken');

  if (!token) {
    // Optional: Notify user they need to log in
    // toast.error("Please log in to access this page.");

    // Redirect them to the login page, replacing the current entry in history
    return <Navigate to="/login" replace />;
  }

  // If token exists, render the child component (the protected page)
  // Outlet is used if this component wraps nested routes in App.jsx
  // children is used if the component wraps a single element like <ProtectedRoute><ChatPage /></ProtectedRoute>
  return children ? children : <Outlet />;
};

export default ProtectedRoute; 