import React from 'react';
import Card from '../components/Card';
import DarkModeToggle from '../components/DarkModeToggle';

const SettingsPage = () => {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Settings</h1>

      {/* Theme Settings */}
      <Card className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Appearance</h2>
        <div className="flex items-center justify-between">
          <span className="text-gray-700 dark:text-gray-300">Theme</span>
          <DarkModeToggle />
        </div>
      </Card>

      {/* Contact Us Section */}
      <Card>
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Contact Us</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
          Have questions or need support? Reach out to:
        </p>
        <div className="text-sm text-gray-800 dark:text-gray-200">
          <p><span className="font-medium">Name:</span> V</p>
          <p><span className="font-medium">Email:</span> V@R1.com</p>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage; 