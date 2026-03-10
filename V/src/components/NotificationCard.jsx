import React from 'react';
import { BellAlertIcon, XMarkIcon } from '@heroicons/react/24/outline'; // Or solid, depending on preference

const NotificationCard = ({ notification, onDismiss }) => {
  const { id, title, message, timestamp, read } = notification;

  const cardClasses = `p-4 rounded-lg shadow-md mb-3 flex items-start space-x-3 ${read ? 'bg-gray-100 dark:bg-gray-700' : 'bg-white dark:bg-gray-800'}`;
  const textClasses = read ? 'text-gray-600 dark:text-gray-400' : 'text-gray-800 dark:text-gray-200';

  return (
    <div className={cardClasses}>
      <BellAlertIcon className={`h-6 w-6 mt-1 flex-shrink-0 ${read ? 'text-gray-400 dark:text-gray-500' : 'text-phthalo-green dark:text-phthalo-green-light'}`} />
      <div className="flex-grow">
        <h3 className={`font-semibold ${textClasses}`}>{title}</h3>
        <p className={`text-sm ${textClasses}`}>{message}</p>
        {timestamp && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {new Date(timestamp).toLocaleString()} {/* Format as needed */}
          </p>
        )}
      </div>
      {onDismiss && (
        <button
          onClick={() => onDismiss(id)}
          className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400"
          aria-label="Dismiss notification"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};

export default NotificationCard; 