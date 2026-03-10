import React from 'react';
import { PlusIcon } from '@heroicons/react/24/solid';
import { formatDistanceToNow } from 'date-fns'; // Using date-fns for formatting

// REMOVE Placeholder data
// const placeholderHistories = [...];

const ChatHistorySidebar = ({ history = [], isLoading, onSelectChat, onCreateNewChat, currentChatId }) => {

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    try {
      // Show relative time for recent chats, full date otherwise
      const date = new Date(timestamp);
      const now = new Date();
      const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      if (diffHours < 24) {
         return formatDistanceToNow(date, { addSuffix: true });
      } else {
         return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      }
    } catch (error) {
      console.error("Error formatting timestamp:", timestamp, error);
      return 'Invalid date';
    }
  };

  return (
    <div className="w-full flex-shrink-0 bg-gray-100 dark:bg-chat-background-dark p-2 flex flex-col border-r border-gray-200 dark:border-gray-800 rounded-l-xl h-full">
      {/* New Chat Button */}
      <button
        onClick={onCreateNewChat}
        className="flex items-center justify-center w-full px-2 py-2 mb-3 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-phthalo-green transition-colors"
      >
        <PlusIcon className="h-4 w-4 mr-1" />
        New Chat
      </button>

      {/* History List */}
      <h2 className="text-[0.7rem] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 pl-1">
        Chat History
      </h2>
      <div className="flex-grow overflow-y-auto -mr-2 pr-2 space-y-1">
        {isLoading ? (
           <p className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">Loading history...</p>
        ) : history.length > 0 ? (
          history.map((session) => {
             const isActive = session.session_id === currentChatId;
             const title = session.first_message_content 
                           ? session.first_message_content.substring(0, 40) + (session.first_message_content.length > 40 ? '...' : '') 
                           : `Chat from ${formatTimestamp(session.last_updated)}`;
             const formattedTime = formatTimestamp(session.last_updated);

             return (
                <button
                  key={session.session_id}
                  onClick={() => onSelectChat(session.session_id)}
                  className={`block w-full text-left px-2 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-phthalo-green text-xs transition-colors duration-150 ${isActive
                     ? 'bg-phthalo-green-dark text-white dark:bg-phthalo-green-light dark:text-gray-900'
                     : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                   }`}
                  title={session.first_message_content || formattedTime}
                >
                  <span className="block font-medium truncate">
                      {title}
                  </span>
                  <span className="block text-[0.65rem] text-gray-500 dark:text-gray-400 mt-0.5">
                     {formattedTime}
                  </span>
                </button>
             );
          })
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">No history yet.</p>
        )}
      </div>

      {/* Optional: Footer area in sidebar if needed */}
      {/* <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
        User Info / Settings shortcut?
      </div> */}
    </div>
  );
};

export default ChatHistorySidebar; 