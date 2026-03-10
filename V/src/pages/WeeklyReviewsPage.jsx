import React, { useState, useEffect } from 'react';
import WeeklySummary from '../components/WeeklySummary';
import Button from '../components/Button';
import toast from 'react-hot-toast';

// --- Added: Placeholder Data --- Start
const placeholderSummaries = [
  { id: 'rev3', date: '2024-04-21', title: 'Week of Apr 15th', insights: 'Felt more energetic. Consistently used breathing exercises.', moodTrend: 'Positive', tasksCompleted: 5 },
  { id: 'rev2', date: '2024-04-14', title: 'Week of Apr 8th', insights: 'Stressful week due to deadlines. Missed a few daily plans.', moodTrend: 'Slightly Negative', tasksCompleted: 2 },
  { id: 'rev1', date: '2024-04-07', title: 'Week of Apr 1st', insights: 'Started journaling daily. Noticed improved sleep quality.', moodTrend: 'Neutral', tasksCompleted: 7 },
];
// --- Placeholder Data --- End

const WeeklyReviewsPage = () => {
  const [summaries, setSummaries] = useState(placeholderSummaries);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAddReflection = () => {
    console.log("Add new weekly reflection (Placeholder)");
    toast('Functionality to add new review not implemented yet.');
  };

  const renderContent = () => {
    if (isLoading) {
      return <p className="text-center text-gray-500 dark:text-gray-400">Loading reviews...</p>;
    }
    if (error) {
      return <p className="text-center text-red-500 dark:text-red-400">{error}</p>;
    }
    if (summaries.length === 0) {
      return <p className="text-center text-gray-500 dark:text-gray-400">No weekly reviews available yet.</p>;
    }
    return (
      <div className="space-y-6">
        {summaries.map((summary) => (
          <WeeklySummary key={summary.id} summary={summary} />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto">
       <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Weekly Reviews</h1>
            {/* Optional button to manually add/trigger a review */}
            {/* <Button variant="primary" onClick={handleAddReflection}>Add New Review</Button> */}
       </div>
        <p className="mb-8 text-gray-600 dark:text-gray-400">
            Review your progress, insights, and trends from previous weeks.
        </p>
      {renderContent()}

      {/* Optional: Add Pagination if list becomes long */}
    </div>
  );
};

export default WeeklyReviewsPage; 