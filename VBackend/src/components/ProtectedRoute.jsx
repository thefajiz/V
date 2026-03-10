import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // Adjust 'token' if your user token is stored under a different key
  const token = localStorage.getItem('token');

  // Basic check: Does the token exist?
  // Add more robust validation if needed (e.g., verify expiry with a library like jwt-decode)
  if (!token) {
    // Redirect to the standard login page if token is missing
    // Adjust '/login' if your login route is different
    return <Navigate to="/login" replace />;
  }

  // If token exists, render the intended component/route
  // Outlet is used for wrapping routes in App.jsx (<Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />)
  // children is used for direct wrapping (<ProtectedRoute><SomeComponent /></ProtectedRoute>)
  return children ? children : <Outlet />;
};

export default ProtectedRoute; 