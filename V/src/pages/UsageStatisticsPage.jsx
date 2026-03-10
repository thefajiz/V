import React, { useState, useEffect } from 'react';
// Removed: import UsageChart from '../components/UsageChart'; // Assuming this was a custom chart component
// Removed: import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';
// --- Added: Import Recharts components ---
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// --- Added: Placeholder Data --- Start
const placeholderPieData = [
  { name: 'Chatting', value: 45 },
  { name: 'Exercises', value: 25 },
  { name: 'Reviews', value: 15 },
  { name: 'Resources', value: 10 },
  { name: 'Profile/Settings', value: 5 },
];

const placeholderBarData = [
    { name: 'Mindful Breathing', usage: 12 },
    { name: 'Gratitude Journal', usage: 8 },
    { name: 'PMR', usage: 5 },
    { name: 'Daily Plan', usage: 15 },
    { name: 'Weekly Review', usage: 4 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']; // Colors for pie chart
// --- Placeholder Data --- End

const UsageStatisticsPage = () => {
  // Use placeholder data directly
  const [pieData, setPieData] = useState(placeholderPieData);
  const [barData, setBarData] = useState(placeholderBarData);
  const [isLoading, setIsLoading] = useState(false); // Set initial loading to false
  const [error, setError] = useState(null);

  // --- Commented out API Fetching --- Start
  /*
  useEffect(() => {
    const fetchUsageData = async () => {
      setIsLoading(true);
      setError(null);
      let loadedChatData = false;
      let loadedFeatureData = false;
      try {
        console.log("Fetching usage statistics...");
        const [chatResponse, featureResponse] = await Promise.all([
            axiosInstance.get('/stats/chat-usage'),
            axiosInstance.get('/stats/feature-usage')
        ]);
        // Assuming pie data comes from one endpoint and bar data from another
        // This needs to be adapted based on actual API structure if re-enabled
        setPieData(chatResponse.data); // Example assignment
        loadedChatData = true;
        setBarData(featureResponse.data); // Example assignment
        loadedFeatureData = true;

      } catch (err) {
        console.error("Error fetching usage statistics:", err);
        setError('Failed to load usage statistics.');
        if (!loadedChatData) toast.error('Could not load chat statistics.');
        if (!loadedFeatureData) toast.error('Could not load feature statistics.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsageData();
  }, []);
  */
  // --- Commented out API Fetching --- End

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Usage Statistics</h1>

      {isLoading && <p className="text-center text-gray-500 dark:text-gray-400">Loading statistics...</p>}
      {error && <p className="text-center text-red-500 dark:text-red-400">{error}</p>}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart Section */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-center text-gray-900 dark:text-white">Feature Usage Distribution (%)</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-10">No distribution data available.</p>
            )}
          </div>

          {/* Bar Chart Section */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-center text-gray-900 dark:text-white">Specific Feature/Exercise Usage</h2>
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="usage" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-10">No specific usage data available.</p>
            )}
          </div>
        </div>
      )}
      {!isLoading && !error && pieData.length === 0 && barData.length === 0 && (
        <p className="text-center text-gray-500 dark:text-gray-400">No usage data available yet.</p>
      )}
    </div>
  );
};

export default UsageStatisticsPage; 