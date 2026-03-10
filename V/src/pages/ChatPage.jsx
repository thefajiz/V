import React, { useState, useRef, useEffect, useCallback } from 'react';
import InputField from '../components/InputField';
import Button from '../components/Button';
import ChatBubble from '../components/ChatBubble';
import ChatHistorySidebar from '../components/ChatHistorySidebar';
import { PaperAirplaneIcon, ArrowDownIcon } from '@heroicons/react/24/solid';
import axiosInstance from '../utils/axiosInstance'; // <<< ENSURE THIS IMPORT EXISTS AND IS CORRECT
import useChatStore from '../stores/useChatStore'; // Import the store
import toast from 'react-hot-toast'; // Import toast for error handling if needed
import { AnimatedText, HoverEffect, MicroInteraction, LoadingSpinner, Fatoom3DAssistant } from '../components/animations';
import { jwtDecode } from 'jwt-decode';

const ChatPage = () => {
  // Get state and actions from the Zustand store
  const {
    messages,
    currentChatId,
    isLoadingMessages,
    messageLoadError,
    chatHistory,
    isLoadingHistory,
    historyLoadError,
    isSendingMessage,
    loadChatHistory,
    selectChat,
    createNewChat,
    sendMessage
  } = useChatStore(
    (state) => ({
        messages: state.messages,
        currentChatId: state.currentChatId,
        isLoadingMessages: state.isLoadingMessages,
        messageLoadError: state.messageLoadError,
        chatHistory: state.chatHistory,
        isLoadingHistory: state.isLoadingHistory,
        historyLoadError: state.historyLoadError,
        isSendingMessage: state.isSendingMessage,
        loadChatHistory: state.loadChatHistory,
        selectChat: state.selectChat,
        createNewChat: state.createNewChat,
        sendMessage: state.sendMessage
    })
  );

  // Local state for the input field
  const [userInput, setUserInput] = useState('');

  // Local state for user info (can be moved to a user store later)
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userFirstName, setUserFirstName] = useState(null);
  const [isUserInfoLoading, setIsUserInfoLoading] = useState(true); // Track user info loading separately
  const [userInfoError, setUserInfoError] = useState(null); // Track user info fetch error

  // Ref for scrolling
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null); // Ensure inputRef is defined

  // --- Welcome Messages (Used by createNewChat action) ---
  const welcomeMessages = [
    "[FatoomAvatar] Look who's here, the game-changer themselves! Ready to make today legendary? what's up ?",
    "[FatoomAvatar] Welcome, rockstar! The moment you arrived, the vibe just leveled up! what's up ?",
    "[FatoomAvatar] Hey there, unstoppable force! Great things happen when you're around. how is it going ?",
    "[FatoomAvatar] Boom! The room just got brighter because you walked in. Let's crush it! what's up ?",
    "[FatoomAvatar] Welcome, champion! Your energy is contagious, let's make magic happen! how is it going ?",
    "[FatoomAvatar] There you are, the missing piece to an epic day! So glad you're here. how is it going ?",
    "[FatoomAvatar] Alert: A total boss just entered! Ready to own today? what's up ?",
    "[FatoomAvatar] Step aside, world, here comes greatness! Thrilled to have you here. what's up ?",
    "[FatoomAvatar] Welcome, powerhouse! Your presence = instant motivation. Let's go! what's up ?",
    "[FatoomAvatar] The legend has arrived! Time to turn today into a masterpiece. what's up ?",
    "[FatoomAvatar] Welcome, superstar! Your presence alone lights up the room, so glad you're here. Get ready to shine! what's up ?",
    "[FatoomAvatar] Welcome, the moment you walked in the room just got brighter, what's up ?"
  ];

  // Function to generate a welcome message (passed to store action)
  const generateWelcomeMessage = useCallback(() => {
      const randomIndex = Math.floor(Math.random() * welcomeMessages.length);
      let randomGreeting = welcomeMessages[randomIndex];
      if (userFirstName) {
          randomGreeting = randomGreeting.replace(/^Hello|^Hi|^Hey|^Greetings|^Welcome/i, `Hello ${userFirstName},`);
      }
      return { id: 'welcome-' + Date.now(), text: randomGreeting, isUser: false, timestamp: Date.now() };
  }, [userFirstName]); // Dependency on userFirstName

  const [showFatoom, setShowFatoom] = useState(true);
  const [fatoomMessage, setFatoomMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const handleFatoomInteraction = () => {
    setFatoomMessage('How can I help you with the app? Click me for expert help!');
    setTimeout(() => setFatoomMessage(''), 3000);
  };

  // --- Initial Load: Fetch user info and load history via store ---
  useEffect(() => {
    let isMounted = true;
    const fetchUserInfo = async () => {
        console.log("Attempting to fetch user info...");
        setIsUserInfoLoading(true);
        setUserInfoError(null);
        
        try {
            // First check localStorage for quick access
            const storedUser = localStorage.getItem('currentUser');
            const storedUserId = localStorage.getItem('currentUserId');
            
            if (storedUser && storedUserId) {
                try {
                    const userData = JSON.parse(storedUser);
                    if (isMounted) {
                        setCurrentUserId(storedUserId);
                        setUserFirstName(userData.email?.split('@')[0] || null);
                        setIsUserInfoLoading(false);
                    }
                    return;
                } catch (e) {
                    console.error("Error parsing stored user data:", e);
                    // Continue to fetch from server if parsing fails
                }
            }

            const token = localStorage.getItem('authToken');
            if (!token) {
                throw new Error("No auth token found");
            }

            // Extract user info from token
            try {
                const decodedToken = jwtDecode(token);
                console.log('Decoded token:', decodedToken); // Debug log
                
                // Since the backend is using email as sub, we'll use that
                const userEmail = decodedToken.sub;
                
                if (!userEmail) {
                    throw new Error("No user email found in token");
                }

                const userData = {
                    id: userEmail, // Use email as ID since that's what backend expects
                    email: userEmail
                };
                
                // Store in localStorage
                localStorage.setItem('currentUserId', userEmail);
                localStorage.setItem('currentUser', JSON.stringify(userData));
                
                if (isMounted) {
                    setCurrentUserId(userEmail);
                    setUserFirstName(userEmail.split('@')[0]);
                    setUserInfoError(null);
                }
            } catch (err) {
                console.error("Error decoding token:", err);
                throw new Error("Failed to extract user information from token");
            }
        } catch (err) {
            console.error("Error in fetchUserInfo:", err);
            if (isMounted) {
                if (err.message === "No auth token found") {
                    window.location.href = '/login';
                } else {
                    setUserInfoError(err.message || "Failed to load user information");
                    setCurrentUserId(null);
                }
            }
        } finally {
            if (isMounted) {
                setIsUserInfoLoading(false);
            }
        }
    };

    fetchUserInfo();

    return () => {
        isMounted = false;
    };
  }, []);

  // --- Effect to Load Chat History (Depends on User ID) --- //
  useEffect(() => {
      if (currentUserId && !isUserInfoLoading) {
          console.log(`User ID available (${currentUserId}), loading chat history...`);
          loadChatHistory(currentUserId);
      } else if (!currentUserId && !isUserInfoLoading) {
          console.log("No user ID available, cannot load history");
          useChatStore.setState({ 
              isLoadingHistory: false, 
              historyLoadError: userInfoError || "User not identified" 
          });
      }
  }, [currentUserId, isUserInfoLoading, userInfoError, loadChatHistory]);

  // --- Scroll Effect (Keep as is) ---
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // --- Input Handlers (Keep as is) ---
  const handleInputChange = (e) => {
    setUserInput(e.target.value);
    setIsTyping(!!e.target.value);
  };
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessageWrapper();
    }
  };

   // --- Wrapper for Send Message Action ---
   const handleSendMessageWrapper = () => {
       const textToSend = userInput.trim();
       if (!textToSend) return;
       
       if (!currentUserId) {
           console.error("Cannot send: No currentUserId");
           toast.error("Please log in again to continue chatting");
           return;
       }
       
       sendMessage(textToSend, currentUserId);
       setUserInput('');
       setIsTyping(false);
       setTimeout(() => {
           if (chatContainerRef.current) {
               chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
           }
       }, 100);
   };

   // --- Wrapper for Create New Chat Action ---
   const handleCreateNewChatWrapper = () => {
       createNewChat(generateWelcomeMessage); // Pass the generator function
   };

  // --- Render Logic --- //
  // Determine overall loading state
  const isInitiallyLoading = isUserInfoLoading || (isLoadingHistory && !currentUserId);
  // Input disabled if loading anything user-related OR sending message
  const isInputDisabled = isInitiallyLoading || isLoadingMessages || isSendingMessage || !currentUserId;

  const renderChatContent = () => {
      // Prioritize initial user info loading/error
       if (isUserInfoLoading) {
           return <p className="text-center text-gray-500 dark:text-gray-400 p-4">Loading user info...</p>;
       }
       if (userInfoError && !currentUserId) {
           return <p className="text-center text-red-500 dark:text-red-400 p-4">Error: {userInfoError}</p>;
       }
       // Then history loading / error (only if user info succeeded)
       if (isLoadingHistory) {
          return <p className="text-center text-gray-500 dark:text-gray-400 p-4">Loading chat history...</p>;
       }
       if (historyLoadError) {
          return <p className="text-center text-red-500 dark:text-red-400 p-4">Error loading history: {historyLoadError}</p>;
       }
       // Then loading messages / error for a specific chat
       if (isLoadingMessages) {
          return <p className="text-center text-gray-500 dark:text-gray-400 p-4">Loading messages...</p>;
       }
       if (messageLoadError) {
           return <p className="text-center text-red-500 dark:text-red-400 p-4">Error loading messages: {messageLoadError}</p>;
       }

       // Display messages if available
       if (messages.length > 0) {
          return messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} isUser={msg.isUser} timestamp={msg.timestamp} />
          ));
       }

        // If history loaded, no chat is selected, and no messages are shown (means empty new chat state after welcome)
        if (currentChatId === null && messages.length === 0 && !isLoadingMessages && !messageLoadError) {
           if (chatHistory.length > 0) {
              return <p className="text-center text-gray-500 dark:text-gray-400 p-4">Select a chat from the history or start typing to begin a new one.</p>;
           }
           return <p className="text-center text-gray-500 dark:text-gray-400 p-4">Start a new conversation by typing below.</p>;
       }

       // Fallback for when a chat is selected but has no messages (and not loading/error)
       if (currentChatId && messages.length === 0 && !isLoadingMessages && !messageLoadError) {
          return <p className="text-center text-gray-500 dark:text-gray-400 p-4">No messages in this chat yet. Send the first one!</p>;
       }

      // Default fallback
      return <p className="text-center text-gray-500 dark:text-gray-400 p-4">Select a chat or start a new one.</p>;
  };

  // Auto-focus input on mount
  useEffect(() => { if (inputRef.current) inputRef.current.focus(); }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Show scroll-to-bottom button if not at bottom
  useEffect(() => {
    const handleScroll = () => {
      if (!chatContainerRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 60);
    };
    const ref = chatContainerRef.current;
    if (ref) ref.addEventListener('scroll', handleScroll);
    return () => { if (ref) ref.removeEventListener('scroll', handleScroll); };
  }, []);

  const handleScrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  return (
    <div className="flex h-screen bg-[#0F111A] text-gray-200 font-sans">
      {/* Sidebar (collapsible on small screens) */}
      <aside className="w-64 border-r border-gray-800 flex flex-col hidden md:flex">
        <button
          className="m-4 p-2 flex items-center justify-center space-x-2 rounded-md border border-gray-700 hover:bg-gray-800 transition-colors"
          onClick={handleCreateNewChatWrapper}
        >
          <span className="text-lg font-bold">+</span>
          <span>New Chat</span>
        </button>
        <div className="px-4 py-2 text-xs text-gray-500 font-semibold tracking-wider">
          CHAT HISTORY
        </div>
        {chatHistory.length === 0 ? (
          <div className="px-4 py-2 text-sm text-gray-500">No history yet.</div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {chatHistory.map((item, i) => (
              <div
                key={item.id || i}
                className="px-4 py-2 hover:bg-gray-800 cursor-pointer transition-colors truncate"
                onClick={() => selectChat(item.session_id)}
              >
                {item.title || `Chat ${i + 1}`}
              </div>
            ))}
          </div>
        )}
      </aside>
      {/* Main chat area */}
      <main className="flex-1 flex flex-col h-full min-h-0 relative">
        <div className="w-full max-w-2xl flex flex-col flex-1 h-full min-h-0 mx-0">
          <div className="p-4 border-b border-gray-800">
            <h1 className="text-xl font-semibold">{currentChatId ? 'Current Chat' : 'New Chat'}</h1>
          </div>
          {/* Messages area */}
          <div
            ref={chatContainerRef}
            className="flex-1 p-4 overflow-y-auto flex flex-col space-y-4 min-h-[70vh]"
            tabIndex={0}
            aria-label="Chat messages"
          >
            {messages.length === 0 ? (
              <div className="text-gray-500">Start a new conversation by typing below.</div>
            ) : (
              messages.map((msg) => (
                <ChatBubble key={msg.id} message={msg} isUser={msg.isUser} timestamp={msg.timestamp} />
              ))
            )}
            {/* Typing indicator */}
            {isTyping && (
              <div className="text-green-400 text-xs mt-2 ml-auto animate-pulse">Typing...</div>
            )}
          </div>
          {/* Scroll to bottom button */}
          {showScrollBtn && (
            <button
              className="absolute right-8 bottom-28 bg-gray-800 text-green-400 rounded-full p-2 shadow-lg z-20 hover:bg-green-900 transition-colors"
              onClick={handleScrollToBottom}
              aria-label="Scroll to bottom"
            >
              <ArrowDownIcon className="h-5 w-5" />
            </button>
          )}
        </div>
        {/* Fixed input bar */}
        <div className="fixed bottom-0 left-0 right-0 flex justify-center z-30 pointer-events-none">
          <div className="w-full max-w-md sm:max-w-sm p-4 border-t border-gray-800 bg-[#0F111A] shadow-lg pointer-events-auto">
            <form onSubmit={e => { e.preventDefault(); handleSendMessageWrapper(); }} className="flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 p-3 bg-gray-800 border border-gray-700 rounded-l-md focus:outline-none focus:ring-1 focus:ring-green-500 text-gray-200"
                autoFocus
                aria-label="Type your message"
              />
              <button
                type="submit"
                className={`p-3 rounded-r-md transition-colors ${
                  userInput.trim()
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gray-700 text-gray-400'
                }`}
                disabled={!userInput.trim()}
                aria-label="Send message"
              >
                <PaperAirplaneIcon className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </main>
      {/* Floating Fatoom Assistant */}
      <Fatoom3DAssistant
        floating={true}
        isVisible={showFatoom}
        onInteraction={handleFatoomInteraction}
        expertMode={true}
        size={192}
      />
    </div>
  );
};

export default ChatPage; 