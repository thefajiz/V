import React, { useState, useEffect } from 'react';
import InputField from './InputField';
import Button from './Button';
import { PlusIcon, PencilSquareIcon } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

const ActivityPlanner = ({ onSubmit, initialData = null }) => {
  const [taskName, setTaskName] = useState('');
  const [taskTime, setTaskTime] = useState(''); // Example: Store as HH:MM string
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTaskName(initialData.name || '');
      setTaskTime(initialData.time || '');
      setIsEditing(true);
    } else {
        setTaskName('');
        setTaskTime('');
        setIsEditing(false);
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!taskName || !taskTime) {
      toast.error('Please enter both task name and time.');
      return;
    }

    const taskData = {
      id: isEditing ? initialData.id : Date.now(), // Keep existing ID if editing
      name: taskName,
      time: taskTime,
      completed: isEditing ? initialData.completed : false, // Preserve completion status if editing
    };

    onSubmit(taskData);
    toast.success(isEditing ? 'Task updated successfully!' : 'Task added successfully!');

    // Reset form only if not editing (or based on desired behavior)
    if (!isEditing) {
        setTaskName('');
        setTaskTime('');
    }
    // Optionally, call a function to clear the initialData/close the edit form

  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow mb-6">
      <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-gray-200">
        {isEditing ? 'Edit Task' : 'Add New Task'}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <InputField
          id="taskName"
          label="Task Name"
          placeholder="E.g., Morning Walk"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          required
          className="mb-0 md:col-span-1"
        />
        <InputField
          id="taskTime"
          label="Time"
          type="time" // Use time input type
          value={taskTime}
          onChange={(e) => setTaskTime(e.target.value)}
          required
          className="mb-0 md:col-span-1"
        />
        <Button type="submit" variant="primary" className="w-full md:w-auto md:col-span-1">
          {isEditing ? (
            <><PencilSquareIcon className="h-5 w-5 mr-1" /> Update Task</>
          ) : (
            <><PlusIcon className="h-5 w-5 mr-1" /> Add Task</>
          )}
        </Button>
      </div>
    </form>
  );
};

export default ActivityPlanner; 