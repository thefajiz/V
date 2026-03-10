import { create } from 'zustand';
import axiosInstance from '../utils/axiosInstance'; // Assuming axios instance path
import toast from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';

// Helper to format messages fetched from backend
const formatMessages = (messagesData = []) => {
    const dataArray = Array.isArray(messagesData) ? messagesData : [];
    return dataArray.map(msg => ({
        id: msg.message_id || msg._id || Date.now() + Math.random(), // Ensure unique ID
        text: msg.content,
        isUser: msg.role === 'user',
        timestamp: msg.timestamp ? new Date(msg.timestamp).getTime() : Date.now()
    })).sort((a, b) => a.timestamp - b.timestamp); // Sort by timestamp ascending
};

const useChatStore = create((set, get) => ({
  // --- State ---
  messages: [], // Messages for the currently selected chat
  currentChatId: null, // ID (UUID string) of the selected session, null for new chat
  isLoadingMessages: false,
  messageLoadError: null,

  chatHistory: [], // List of session summaries for the sidebar
  isLoadingHistory: true,
  historyLoadError: null, // Separate error for history list loading

  isSendingMessage: false, // Tracks if a message is currently being sent

  // Keep user info separate or fetch via dedicated user store if needed
  // currentUserId: null,
  // userFirstName: null,

  // --- Actions ---

  // Action to load the list of chat sessions for the sidebar
  loadChatHistory: async (userId) => {
    if (!userId) {
      console.error("Cannot load chat history: No user ID provided");
      return;
    }

    set({ isLoadingHistory: true, historyLoadError: null });

    try {
        console.log(" Zustand: Fetching chat sessions from /api/history/sessions...");
        const response = await axiosInstance.get('/api/history/sessions');
        console.log(" Zustand: Received sessions response:", response.data);
        const sessionsArray = response.data?.sessions ?? [];
        console.log(` Zustand: Found ${sessionsArray.length} sessions`);
        const sortedSessions = sessionsArray.sort((a, b) =>
            new Date(b.last_updated) - new Date(a.last_updated)
        );
        const historyWithTitles = sortedSessions.map(s => ({
            ...s,
            title: s.first_message_content
                   ? s.first_message_content.substring(0, 40) + (s.first_message_content.length > 40 ? '...' : '')
                   : `Chat from ${new Date(s.last_updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
        }));
        console.log(" Zustand: Setting chatHistory and isLoadingHistory to false");
        set({ chatHistory: historyWithTitles, isLoadingHistory: false });
    } catch (error) {
        console.error(" Zustand: Error fetching chat sessions:", error);
        let errorMsg = error.response?.data?.detail || 'Could not load chat history list.';
        if (error.response?.status === 401) {
            errorMsg = "Session expired. Please log in again.";
            localStorage.removeItem('authToken');
            localStorage.removeItem('currentUser');
            window.location.href = '/login';
        }
        toast.error(errorMsg);
        console.log(" Zustand: Setting isLoadingHistory to false due to error");
        set({ isLoadingHistory: false, historyLoadError: errorMsg });
    }
  },

  // Action to select a chat and load its messages
  selectChat: async (sessionId) => {
    if (sessionId === get().currentChatId) {
        console.log(" Zustand: Chat already selected:", sessionId);
        return; // Don't reload if already selected
    }
    console.log(" Zustand: Selecting chat session:", sessionId);
    set({
        currentChatId: sessionId,
        messages: [], // Clear previous messages
        isLoadingMessages: true,
        messageLoadError: null
    });

    if (!sessionId) {
        // Handling case where null is passed (e.g., new chat button)
        // This is now handled by createNewChat action
        console.warn(" Zustand: selectChat called with null sessionId. Use createNewChat instead.");
        set({ isLoadingMessages: false });
        // Optionally show a welcome message here or rely on createNewChat
        return;
    }

    try {
        console.log(` Zustand: Fetching messages for session ${sessionId}...`);
        const response = await axiosInstance.get(`/api/history/messages/${sessionId}`);
        console.log(` Zustand: Messages Response for ${sessionId}:`, response.data);
        const messagesArray = response.data?.history ?? [];
        const formattedMessages = formatMessages(messagesArray);
        set({ messages: formattedMessages, isLoadingMessages: false });
        console.log(` Zustand: Loaded ${formattedMessages.length} messages.`);
    } catch (error) {
        console.error(` Zustand: Error fetching messages for session ${sessionId}:`, error);
        const errorMsg = error.response?.data?.detail || 'Could not load messages for this chat.';
        toast.error(errorMsg);
        set({ messages: [], isLoadingMessages: false, messageLoadError: errorMsg });
    }
  },

  // Action to handle creating a new chat
  createNewChat: (welcomeMessageGenerator) => {
      console.log(" Zustand: Creating new chat");
      const welcomeMsg = welcomeMessageGenerator ? welcomeMessageGenerator() : { id: 'welcome-default', text: 'How can I help you today?', isUser: false, timestamp: Date.now() };
      set({
          currentChatId: null,
          messages: [welcomeMsg], // Start with only a welcome message
          isLoadingMessages: false,
          messageLoadError: null,
          // Optionally clear history selection highlight immediately
      });
  },

  // Action to send a message and handle the response
  sendMessage: async (messageText, userId) => {
     if (!messageText || get().isSendingMessage) return;
     
     // Always decode the token to get the correct user_id (MongoDB ObjectId)
     let realUserId = userId;
     try {
       const token = localStorage.getItem('authToken');
       if (token) {
         const decoded = jwtDecode(token);
         if (decoded.user_id) {
           realUserId = decoded.user_id;
         }
       }
     } catch (e) {
       console.error('Could not decode token for user_id:', e);
     }

     if (!realUserId) {
         console.error("sendMessage: userId is missing");
         toast.error("Cannot send message: User not identified");
         return;
     }

    set({ isSendingMessage: true });
    const currentSessionId = get().currentChatId;
    const wasNewChat = !currentSessionId;

    // Optimistic UI update for user message
    const userMessage = {
        id: Date.now(),
        text: messageText,
        isUser: true,
        timestamp: Date.now()
    };
    set(state => ({ messages: [...state.messages, userMessage] }));

    try {
        const payload = {
            message: messageText,
            user_id: realUserId, // Always use the ObjectId from the token
            ...(currentSessionId && { session_id: currentSessionId })
        };
        
        console.log('Sending message with payload:', payload);
        const response = await axiosInstance.post('/api/chat', payload, {
            timeout: 30000
        });
        console.log('Chat Response:', response.data);

        const newSessionId = response.data?.session_id;
        const replyText = response.data?.reply;  // Updated to match backend response
        const messageId = response.data?.message_id;
        const replyTimestamp = response.data?.timestamp;

        if (replyText) {
            const botMessage = {
                id: messageId || Date.now() + 1,
                text: replyText,
                isUser: false,
                timestamp: replyTimestamp ? new Date(replyTimestamp).getTime() : Date.now() + 1
            };
            set(state => ({ messages: [...state.messages, botMessage] }));
        } else {
            console.error("Invalid response structure from backend (missing reply):", response.data);
            const errorMsg = { 
                id: 'error-' + Date.now(), 
                text: "Sorry, I received an unexpected response.", 
                isUser: false, 
                timestamp: Date.now() + 1 
            };
            set(state => ({ messages: [...state.messages, errorMsg] }));
        }

        if (wasNewChat && newSessionId) {
            console.log(`New chat session started: ${newSessionId}`);
            set({ currentChatId: newSessionId });
            
            const newHistoryEntry = {
                session_id: newSessionId,
                title: messageText.substring(0, 40) + (messageText.length > 40 ? '...' : ''),
                first_message_content: messageText,
                last_updated: replyTimestamp || new Date().toISOString()
            };
            set(state => ({ chatHistory: [newHistoryEntry, ...state.chatHistory] }));
        } else if (!wasNewChat && currentSessionId) {
            set(state => ({
                chatHistory: state.chatHistory.map(session =>
                    session.session_id === currentSessionId
                    ? { ...session, last_updated: replyTimestamp || new Date().toISOString() }
                    : session
                ).sort((a, b) => new Date(b.last_updated) - new Date(a.last_updated))
            }));
        }

    } catch (error) {
        console.error("Error sending message:", error);
        const errorMsg = error.response?.data?.detail || 'Failed to send message.';
        toast.error(errorMsg);
        
        // Remove optimistic update on error
        set(state => ({ 
            messages: state.messages.filter(m => m.id !== userMessage.id),
            isSendingMessage: false 
        }));
    } finally {
        set({ isSendingMessage: false });
    }
  },

  // Add more actions as needed (e.g., clearChat, deleteSession)
}));

export default useChatStore; 