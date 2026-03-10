import React, { useState, useEffect } from 'react';
import ExerciseCard from '../components/ExerciseCard';
// Removed: import axiosInstance from '../utils/axiosInstance';
import toast from 'react-hot-toast';

// --- Added: Placeholder Data --- Start
const placeholderExercises = [
  {
    id: 'ex1',
    title: 'Mindful Breathing',
    description: 'A short exercise to center yourself by focusing on your breath.',
    duration: '5 minutes',
    category: 'Mindfulness',
    // Add other fields expected by ExerciseCard if any (e.g., image, steps)
  },
  {
    id: 'ex2',
    title: 'Gratitude Journaling',
    description: 'Take a few moments to write down things you are thankful for.',
    duration: '10 minutes',
    category: 'Reflection',
  },
  {
    id: 'ex3',
    title: 'Progressive Muscle Relaxation (PMR)',
    description: 'Systematically tense and relax muscle groups to relieve physical tension.',
    duration: '15 minutes',
    category: 'Relaxation',
  },
  {
    id: 'ex4',
    title: 'Mindful Walking',
    description: 'Pay full attention to the sensation of walking and your surroundings.',
    duration: '20 minutes',
    category: 'Mindfulness',
  },
];
// --- Placeholder Data --- End

const WellnessExercisesPage = () => {
  // Use placeholder data
  const [exercises, setExercises] = useState(placeholderExercises);
  const [isLoading, setIsLoading] = useState(false); // Set initial loading to false
  const [error, setError] = useState(null);
  // const [filterCategory, setFilterCategory] = useState('All');

  // --- Commented out API Fetching --- Start
  /*
  useEffect(() => {
    const fetchExercises = async () => {
      setIsLoading(true);
      setError(null);
      try {
        console.log("Fetching exercises from /exercises...");
        const response = await axiosInstance.get('/exercises');
        console.log("Exercises API Response Data:", response.data);
        const exercisesData = Array.isArray(response.data) ? response.data : [];
        console.log("Setting exercises state with:", exercisesData);
        setExercises(exercisesData);
      } catch (err) {
        console.error("Error fetching exercises:", err);
        const errorMsg = err.response?.data?.detail || 'Failed to load exercises.';
        setError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExercises();
  }, []);
  */
  // --- Commented out API Fetching --- End

  // const filteredExercises = exercises.filter(ex => filterCategory === 'All' || ex.category === filterCategory);

  // --- JSX Rendering --- //
  const renderContent = () => {
    if (isLoading) {
        return <p className="text-center text-gray-500 dark:text-gray-400">Loading exercises...</p>;
    }
    if (error) {
        return <p className="text-center text-red-500 dark:text-red-400">{error}</p>;
    }
    // Use the state directly since it contains placeholder data
    const validExercises = exercises.filter(ex => ex && ex.id);

    if (validExercises.length === 0) {
        return <p className="text-center text-gray-500 dark:text-gray-400">No exercises found.</p>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Make sure ExerciseCard component can handle the placeholder structure */}
          {validExercises.map((exercise) => {
              // console.log("Rendering ExerciseCard with:", exercise);
              return <ExerciseCard key={exercise.id} exercise={exercise} />;
          })}
        </div>
    );
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Wellness Exercises</h1>
      <p className="mb-8 text-gray-600 dark:text-gray-400">
        Explore these exercises designed to support your mental and physical well-being.
      </p>

       {/* Optional: Add Filters/Sorting UI here */}
       {/* <div className="mb-6"> Filter UI </div> */}

      {renderContent()}
    </div>
  );
};

export default WellnessExercisesPage; 