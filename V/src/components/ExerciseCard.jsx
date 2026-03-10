import React from 'react';
import Card from './Card';
import { HeartIcon } from '@heroicons/react/24/outline'; // Example icon

const ExerciseCard = ({ exercise }) => {
  const { id, name, description, category, duration, imageUrl } = exercise;

  return (
    <Card className="flex flex-col h-full"> {/* Ensure cards have consistent height */}
      {imageUrl && (
        <img src={imageUrl} alt={name} className="w-full h-48 object-cover rounded-t-lg mb-4" />
      )}
      <div className="flex-grow flex flex-col p-1">
         <div className="flex justify-between items-center mb-2">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{name}</h3>
            {category && (
                <span className="text-xs font-medium bg-phthalo-green-light text-phthalo-green-dark dark:bg-phthalo-green-dark dark:text-phthalo-green-light px-2 py-0.5 rounded-full">
                    {category}
                </span>
            )}
         </div>
        <p className="text-gray-700 dark:text-gray-300 text-sm mb-3 flex-grow">{description}</p>
        <div className="flex justify-between items-center mt-auto pt-2 border-t border-gray-200 dark:border-gray-700">
            {duration && (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                    Duration: {duration}
                </span>
            )}
            {/* Add other info or actions like a 'Start' button or favourite toggle */}
            {/* <button className="text-gray-400 hover:text-red-500">
                <HeartIcon className="h-5 w-5" />
            </button> */}
        </div>
      </div>
    </Card>
  );
};

export default ExerciseCard; 