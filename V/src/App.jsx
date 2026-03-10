import React, { useEffect } from 'react';
import {
  Routes,
  Route,
  useLocation
} from 'react-router-dom';
import useThemeStore from './stores/useThemeStore';
import { Toaster } from 'react-hot-toast';
import { MouseFollower } from './components/animations';
import Layout from './components/Layout';

// Import Pages
import HomePage from './pages/HomePage';
import SignUpPage from './pages/SignUpPage';
import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';
import ResourcesPage from './pages/ResourcesPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import FeedbackPage from './pages/FeedbackPage';
import NotificationsPage from './pages/NotificationsPage';
import DailyPlanPage from './pages/DailyPlanPage';
import WellnessExercisesPage from './pages/WellnessExercisesPage';
import UsageStatisticsPage from './pages/UsageStatisticsPage';
import WeeklyReviewsPage from './pages/WeeklyReviewsPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

// Import Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';

function App() {
  const isDarkMode = useThemeStore((state) => state.isDarkMode);
  const initializeTheme = useThemeStore((state) => state.initializeTheme);
  const location = useLocation();

  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const showStandardNavAndFooter = ![
    '/',
    '/login',
    '/signup',
    '/admin/login',
    '/admin/dashboard'
  ].includes(location.pathname);

  const mainContainerClass = showStandardNavAndFooter ? "flex-grow container mx-auto px-4 py-8" : "flex-grow";

  return (
    <div className="flex flex-col min-h-screen text-gray-900 dark:text-gray-100 bg-background-light dark:bg-background-dark">
      <MouseFollower />
      
      {showStandardNavAndFooter && <Navbar />}

      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          className: '',
          duration: 5000,
          style: {
            background: isDarkMode ? '#1F2937' : '#ffffff',
            color: isDarkMode ? '#F9FAFB' : '#111827',
          },
          success: {
            duration: 3000,
          },
          error: {
            duration: 4000,
          },
        }}
      />

      <main className={mainContainerClass}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route path="/chat" element={<ProtectedRoute><Layout><ChatPage /></Layout></ProtectedRoute>} />
          <Route path="/chat/:sessionId" element={<ProtectedRoute><Layout><ChatPage /></Layout></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Layout><NotificationsPage /></Layout></ProtectedRoute>} />
          <Route path="/daily-plan" element={<ProtectedRoute><Layout><DailyPlanPage /></Layout></ProtectedRoute>} />
          <Route path="/exercises" element={<ProtectedRoute><Layout><WellnessExercisesPage /></Layout></ProtectedRoute>} />
          <Route path="/resources" element={<ProtectedRoute><Layout><ResourcesPage /></Layout></ProtectedRoute>} />
          <Route path="/reviews" element={<ProtectedRoute><Layout><WeeklyReviewsPage /></Layout></ProtectedRoute>} />
          <Route path="/statistics" element={<ProtectedRoute><Layout><UsageStatisticsPage /></Layout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Layout><SettingsPage /></Layout></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute><Layout><FeedbackPage /></Layout></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboardPage />
              </AdminProtectedRoute>
            }
          />

          {/* Catch-all Not Found Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {showStandardNavAndFooter && <Footer />}
    </div>
  );
}

export default App; 