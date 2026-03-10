import React, { useState, useEffect } from 'react';
import InputField from '../components/InputField';
import Button from '../components/Button';
import Card from '../components/Card';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance'; // Import
import toast from 'react-hot-toast'; // Import
// import useAuthStore from '../stores/useAuthStore'; // Placeholder

const ProfilePage = () => {
  const navigate = useNavigate();
  // const { user, setUser } = useAuthStore(); // Example if using Zustand store

  // --- Replace Placeholder User Data --- Start
  // const [user, setUser] = useState({
  //   id: '123',
  //   name: 'Test User',
  //   email: 'test@example.com',
  //   joinedDate: '2024-01-15T10:30:00Z'
  // });
  // const updateUser = async (updatedData) => { ... };
  // const logout = async () => { ... };
  // --- Replace Placeholder User Data --- End

  // --- Actual State --- 
  const [user, setUser] = useState(null); // User data fetched from backend
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false); // For profile fetching/updating
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [initialLoadError, setInitialLoadError] = useState(null);

   // Fetch user data on component mount
   useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true);
      setInitialLoadError(null);
      try {
        console.log("Fetching user profile...");
        const response = await axiosInstance.get('/users/me'); // Requires auth token
        setUser(response.data);
        setFormData({ name: response.data.full_name || '', email: response.data.email });
      } catch (error) {
        console.error("Error fetching user profile:", error);
        let errorMsg = "Failed to load profile data.";
        if (error.response?.status === 401) {
          errorMsg = "Session expired. Please log in again.";
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/login';
        }
        toast.error(errorMsg);
        setInitialLoadError(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []); // Run only once on mount

  // Update form data if user data changes externally (e.g., after successful update)
  useEffect(() => {
    if (user && !isEditing) { // Only update if not currently editing
      // Use full_name from the user object, provide empty string fallback if null/undefined
      setFormData({ name: user.full_name || '', email: user.email });
    }
  }, [user, isEditing]);

  const handleEditToggle = () => {
    if (isEditing) {
      // If cancelling edit, reset form to current user data
       if (user) setFormData({ name: user.full_name || '', email: user.email });
    }
    setIsEditing(!isEditing);
    setErrors({}); // Clear errors when toggling edit mode
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    if (errors[e.target.id]) {
      setErrors({ ...errors, [e.target.id]: null });
    }
  };

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.name) tempErrors.name = "Name cannot be empty.";
    // Basic email validation (consider a more robust library if needed)
    if (!formData.email) {
      tempErrors.email = "Email cannot be empty.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Email is invalid.";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // Handle Profile Update Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});
    try {
      // Send `full_name` to match backend expectation (adjust if backend expects `name`)
      const payload = { full_name: formData.name, email: formData.email };
      console.log('Updating profile with:', payload);

      // Use PUT or PATCH based on your backend API design
      const response = await axiosInstance.put('/users/me', payload);

      // Update local user state and localStorage with the response from backend
      setUser(response.data);
      localStorage.setItem('currentUser', JSON.stringify(response.data));
      // If using Zustand/Context, update the store here instead
      // useAuthStore.getState().setUser(response.data);

      toast.success('Profile updated successfully!');
      setIsEditing(false); // Exit editing mode

    } catch (error) {
      console.error("Profile update failed:", error);
      let errorMsg = 'Failed to update profile. Please try again.';
      if (error.response?.data?.detail) {
           errorMsg = error.response.data.detail;
      }
      setErrors({ form: errorMsg });
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    // Clear any other auth-related data
    navigate('/login');
  };

  // --- Render Logic --- //

  if (isLoading && !user) {
    // Show loading indicator only on initial load
    return <div className="text-center mt-10">Loading profile...</div>;
  }

  if (initialLoadError) {
      return <div className="text-center mt-10 text-red-500 dark:text-red-400">{initialLoadError}</div>;
  }

  if (!user) {
     // Should ideally be redirected by interceptor or auth guard, but as a fallback:
     return (
        <div className="text-center mt-10">
            <p>Please log in to view your profile.</p>
            <Button onClick={() => navigate('/login')} className="mt-4">Go to Login</Button>
        </div>
     );
  }

  // --- Main Profile Display --- //
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Your Profile</h1>

      <Card className="mb-6">
        <form onSubmit={handleSubmit} noValidate>
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Account Details</h2>

          {errors.form && <p className="mb-4 text-sm text-red-600 dark:text-red-400">{errors.form}</p>}

          <div className="space-y-4">
            <InputField
              id="name"
              label="Full Name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              disabled={!isEditing || isLoading}
              required
            />
            <InputField
              id="email"
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              disabled={!isEditing || isLoading}
              required
            />
            {user.joined_at && ( // Check if joined_at exists (adjust field name if needed)
                <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Joined On</label>
                <p className="text-sm text-gray-600 dark:text-gray-400">{new Date(user.joined_at).toLocaleDateString()}</p>
                </div>
            )}
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            {isEditing ? (
              <>
                <Button type="button" variant="secondary" onClick={handleEditToggle} disabled={isLoading}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </>
            ) : (
              <Button type="button" variant="primary" onClick={handleEditToggle} disabled={isLoading}>
                Edit Profile
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Logout Section */}
      <Card>
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Log Out</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Are you sure you want to log out of your account?
          </p>
          <Button
            variant="danger"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? 'Logging Out...' : 'Log Out'}
          </Button>
      </Card>
    </div>
  );
};

export default ProfilePage; 