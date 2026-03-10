import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');

  // Basic check: Does the token exist?
  // More robust check would involve validating the token (e.g., expiry, signature)
  // or making a quick API call to a /verify-admin endpoint.
  if (!token) {
    // Optional: Notify user why they are redirected
    // toast.error("Admin access required. Please log in.");
    return <Navigate to="/admin/login" replace />;
  }

  // If token exists, render the intended component/route
  // Outlet is used if this component wraps other routes in App.js
  // children is used if the component is used like <AdminProtectedRoute><Dashboard /></AdminProtectedRoute>
  return children ? children : <Outlet />;
};

export default AdminProtectedRoute; 