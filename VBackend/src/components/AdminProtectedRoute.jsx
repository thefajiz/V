import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';

const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  const { isAdmin } = useAuthStore();

  // Check both token and admin status
  if (!token || !isAdmin) {
    toast.error("Admin access required. Please log in.");
    return <Navigate to="/admin/login" replace />;
  }

  // If token exists, render the intended component/route
  // Outlet is used if this component wraps other routes in App.js
  // children is used if the component is used like <AdminProtectedRoute><Dashboard /></AdminProtectedRoute>
  return children ? children : <Outlet />;
};

export default AdminProtectedRoute; 