import React from 'react';
import { PlusIcon } from '@heroicons/react/24/outline'; // Or your icon library
import { formatDistanceToNow } from 'date-fns'; // Example library for relative time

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
    <div className="w-64 flex-shrink-0 bg-gray-100 dark:bg-chat-background-dark p-4 flex flex-col border-r border-gray-200 dark:border-gray-700">
      <button
        onClick={onCreateNewChat}
        className="flex items-center justify-center w-full px-4 py-2 mb-4 text-sm font-medium rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-phthalo-green transition-colors"
      >
        <PlusIcon className="h-5 w-5 mr-2" />
        New Chat
      </button>

      {/* History List */}
      <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
        Chat History
      </h2>
      <div className="flex-grow overflow-y-auto -mr-4 pr-4 space-y-1">
        {isLoading ? (
           <p className="text-sm text-gray-500 dark:text-gray-400 px-3 py-2">Loading history...</p>
        ) : history.length > 0 ? (
          history.map((session) => {
             // IMPORTANT: Use session_id from the session object
             const sessionId = session.session_id;
             const isActive = sessionId === currentChatId;
             // Use first message content as title, fallback to formatted date
             const title = session.first_message_content
                           ? session.first_message_content.substring(0, 40) + (session.first_message_content.length > 40 ? '...' : '')
                           : `Chat from ${formatTimestamp(session.last_updated)}`;
             const formattedTime = formatTimestamp(session.last_updated);

             return (
                <button
                  key={sessionId} // Use the actual session ID as key
                  onClick={() => onSelectChat(sessionId)} // Pass correct session ID
                  className={`block w-full text-left px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-phthalo-green ${isActive
                     ? 'bg-phthalo-green-dark text-white dark:bg-phthalo-green-light dark:text-gray-900'
                     : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                   }`}
                  // Tooltip shows full title or formatted date
                  title={session.first_message_content || formattedTime}
                >
                  {/* Display Title */}
                  <span className="block text-sm font-medium truncate">
                      {title}
                  </span>
                  {/* Display Time underneath */}
                  <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                     {formattedTime}
                  </span>
                </button>
             );
          })
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400 px-3 py-2">No history yet.</p>
        )}
      </div>
    </div>
  );
};

export default ChatHistorySidebar; 