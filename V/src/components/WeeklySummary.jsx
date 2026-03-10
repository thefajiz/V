import React from 'react';
import Card from './Card';
import Button from './Button';
import { CheckCircleIcon, ChatBubbleBottomCenterTextIcon, LightBulbIcon } from '@heroicons/react/24/outline';

const WeeklySummary = ({ summary, onAddFeedback }) => {
  const { date, tasksCompleted, moodTrend, insights, goalsForNextWeek } = summary;

  const formatDate = (dateInput) => {
    if (!dateInput) return 'Invalid Date';
    try {
      const dateObj = new Date(dateInput + 'T00:00:00');
      if (isNaN(dateObj.getTime())) {
        return 'Invalid Date';
      }
      return dateObj.toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric'
      });
    } catch (e) {
        console.error("Date formatting error:", e);
        return 'Invalid Date';
    }
  };

  return (
    <Card className="mb-6">
      <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
        {summary.title || `Week Summary (${formatDate(date)})`}
      </h3>

      <div className="space-y-4">
        {/* Tasks Completed */}
        <div className="flex items-start space-x-3">
          <CheckCircleIcon className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-gray-700 dark:text-gray-300">Tasks Completed</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              You completed <span className="font-semibold">{Number(tasksCompleted) || 0}</span> planned tasks this week.
            </p>
          </div>
        </div>

        {/* Mood Trend (Example) */}
        {moodTrend && (
          <div className="flex items-start space-x-3">
            <LightBulbIcon className="h-6 w-6 text-yellow-500 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-gray-700 dark:text-gray-300">Mood Trend</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{moodTrend}</p>
            </div>
          </div>
        )}

        {/* Key Insights */}
        {insights && (
          <div className="flex items-start space-x-3">
            <ChatBubbleBottomCenterTextIcon className="h-6 w-6 text-blue-500 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-gray-700 dark:text-gray-300">Key Insights / Reflections</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                  {insights}
              </p>
            </div>
          </div>
        )}

         {/* Goals for Next Week */}
        {goalsForNextWeek && goalsForNextWeek.length > 0 && (
          <div className="flex items-start space-x-3">
            {/* Add an appropriate icon */}
            <div className="pl-9">
              <h4 className="font-medium text-gray-700 dark:text-gray-300">Goals for Next Week</h4>
              <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400">
                {goalsForNextWeek.map((goal, index) => (
                  <li key={index}>{goal}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

      </div>

      {/* Optional: Button to add feedback/reflection for the week */}
      {onAddFeedback && (
         <div className="mt-6 text-right">
            <Button variant="secondary" onClick={onAddFeedback}>
              Add Weekly Reflection
            </Button>
         </div>
      )}

    </Card>
  );
};

export default WeeklySummary; 