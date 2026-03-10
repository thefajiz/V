import React, { useState, useEffect } from 'react';
import ActivityPlanner from '../components/ActivityPlanner';
import Button from '../components/Button';
import Card from '../components/Card';
import { CheckCircleIcon, PencilSquareIcon, TrashIcon, CalendarDaysIcon } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import axiosInstance from '../utils/axiosInstance'; // Import

// --- Remove Placeholder Data --- Start
// const placeholderTasks = [...];
// --- Remove Placeholder Data --- End

const DailyPlanPage = () => {
  const [tasks, setTasks] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null); // Only for actual fetch errors
  const [editingTask, setEditingTask] = useState(null);
  const [currentDate] = useState(new Date());

  const fetchDailyPlan = async () => {
    setIsLoading(true);
    setError(null); // Clear previous errors
    let fetchError = null; // Temporary error holder

    try {
      console.log("Fetching daily plan data...");
      const [tasksResponse, exercisesResponse] = await Promise.allSettled([
        axiosInstance.get('/daily-plan/tasks'),
        axiosInstance.get('/daily-plan/exercises')
      ]);

      // Process Tasks Response
      if (tasksResponse.status === 'fulfilled') {
        console.log("Tasks Response:", tasksResponse.value.data); // Log response
        // Ensure tasksResponse.value.data is an array before sorting/setting
        const tasksData = Array.isArray(tasksResponse.value.data) ? tasksResponse.value.data : [];
        setTasks(tasksData.sort((a, b) => a.time.localeCompare(b.time)));
      } else {
        console.error("Error fetching tasks:", tasksResponse.reason);
        toast.error('Could not load tasks.');
        fetchError = 'Failed to load tasks.'; // Record the error
      }

      // Process Exercises Response
      if (exercisesResponse.status === 'fulfilled') {
         console.log("Exercises Response:", exercisesResponse.value.data); // Log response
        // Ensure exercisesResponse.value.data is an array before setting
        const exercisesData = Array.isArray(exercisesResponse.value.data) ? exercisesResponse.value.data : [];
        setExercises(exercisesData);
      } else {
        console.error("Error fetching exercises:", exercisesResponse.reason);
        toast.error('Could not load suggested exercises.');
        // Append to existing error or set if it's the first one
        fetchError = fetchError ? fetchError + ' Also failed to load exercises.' : 'Failed to load exercises.';
      }

      // Set the main error state only if there was an actual fetch error
      if (fetchError) {
          setError(fetchError);
      }

    } catch (err) {
        // Catch errors from Promise.allSettled itself (unlikely but possible)
        console.error("Unexpected error during fetchDailyPlan:", err);
        setError('An unexpected error occurred while loading the daily plan.');
        toast.error('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyPlan();
  }, []);

  // Add a new task
  const handleAddTask = async (newTaskData) => {
     try {
      console.log('Adding task:', newTaskData);
      const response = await axiosInstance.post('/daily-plan/tasks', newTaskData);
      setTasks(prev => [...prev, response.data].sort((a, b) => a.time.localeCompare(b.time)));
      // toast is handled in ActivityPlanner
    } catch (error) {
        console.error("Error adding task:", error);
        toast.error(error.response?.data?.detail || 'Failed to add task.');
    }
  };

  // Update an existing task
  const handleUpdateTask = async (updatedTaskData) => {
    try {
        console.log('Updating task:', updatedTaskData);
        const response = await axiosInstance.put(`/daily-plan/tasks/${updatedTaskData.id}`, updatedTaskData);
        setTasks(prev => prev.map(task => task.id === updatedTaskData.id ? response.data : task)
                            .sort((a, b) => a.time.localeCompare(b.time)));
        setEditingTask(null); // Close edit form
        // toast is handled in ActivityPlanner
    } catch (error) {
         console.error("Error updating task:", error);
         toast.error(error.response?.data?.detail || 'Failed to update task.');
    }
  };

  // Delete a task
  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
          console.log('Deleting task:', taskId);
          await axiosInstance.delete(`/daily-plan/tasks/${taskId}`);
          setTasks(prev => prev.filter(task => task.id !== taskId));
          toast.success('Task deleted successfully!');
      } catch (error) {
          console.error("Error deleting task:", error);
          toast.error(error.response?.data?.detail || 'Failed to delete task.');
      }
    }
  };

  // Toggle task completion status
  const handleToggleComplete = async (taskId) => {
    const originalTasks = [...tasks];
    // Optimistic UI update
    setTasks(prev => prev.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      ));

      try {
          console.log('Toggling complete:', taskId);
          await axiosInstance.patch(`/daily-plan/tasks/${taskId}/toggle`);
          // toast.success('Task status updated!');
      } catch (error) {
            console.error("Error toggling task complete:", error);
            toast.error(error.response?.data?.detail || 'Failed to update task status.');
            setTasks(originalTasks); // Revert UI on error
      }
  };

  // --- Rest of component (handleEditClick, plannerSubmitHandler, JSX) remains mostly the same --- //

  const handleEditClick = (task) => {
    setEditingTask(task);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const plannerSubmitHandler = (taskData) => {
      if (editingTask) {
          handleUpdateTask(taskData);
      } else {
          handleAddTask(taskData);
      }
  };

  // Helper function to render the content area
  const renderContent = () => {
    if (isLoading) {
      return <p className="text-center text-gray-500 dark:text-gray-400">Loading daily plan...</p>;
    }
    // Display error only if a fetch actually failed
    if (error && tasks.length === 0 && exercises.length === 0) {
      return <p className="text-center text-red-500 dark:text-red-400 mt-6">{error}</p>;
    }
    // If not loading and no error, display tasks and exercises (even if empty)
    return (
      <div className="space-y-6 mt-6">
        {/* Tasks List - Show message if empty */} 
        <Card>
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Today's Tasks</h2>
          {tasks.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">
              {error && error.includes('tasks') ? 'Error loading tasks.' : 'No tasks planned for today. Add some using the form above!'}
            </p>
          ) : (
            <ul className="space-y-3">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-md shadow-sm"
                >
                  <div className="flex items-center space-x-3 flex-grow">
                    <button onClick={() => handleToggleComplete(task.id)} aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}>
                      <CheckCircleIcon className={`h-6 w-6 cursor-pointer ${task.completed ? 'text-green-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`} />
                    </button>
                    <div>
                      <span className={`font-medium ${task.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                        {task.name}
                      </span>
                      <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">({task.time})</span>
                    </div>
                  </div>
                  <div className="flex space-x-2 flex-shrink-0 ml-4">
                    <Button variant="secondary" size="sm" onClick={() => handleEditClick(task)} className="!p-1.5">
                      <PencilSquareIcon className="h-4 w-4" />
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDeleteTask(task.id)} className="!p-1.5">
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Suggested Exercises List - Only show card if exercises exist */} 
        <Card>
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Suggested Exercises</h2>
          {exercises.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">
              {error && error.includes('exercises') ? 'Error loading suggested exercises.' : 'No exercises suggested for today.'}
            </p>
          ) : (
            <ul className="space-y-2">
              {exercises.map((exercise) => (
                <li key={exercise.id} className="text-gray-700 dark:text-gray-300">
                  {exercise.name || 'Unnamed Exercise'}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center mb-6">
        <CalendarDaysIcon className="h-8 w-8 mr-3 text-phthalo-green dark:text-phthalo-green-light" />
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Daily Plan</h1>
            <p className="text-gray-600 dark:text-gray-400">
                {currentDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
        </div>
      </div>

      <ActivityPlanner onSubmit={plannerSubmitHandler} initialData={editingTask} />

      {renderContent()}
    </div>
  );
};

export default DailyPlanPage; 