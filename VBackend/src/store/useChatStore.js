import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import axiosInstance from '../utils/axiosInstance';
import useAuthStore from './authStore';
import jwt_decode from 'jwt-decode';

const useChatStore = create(
  persist(
    (set, get) => ({
      // State
      currentSessionId: null,
      messages: [],
      history: [],
      isLoading: false,
      error: null,

      // Actions
      startNewChat: async () => {
        try {
          set({ isLoading: true, error: null });
          const token = localStorage.getItem('token');
          if (!token) {
            throw new Error('No authentication token found');
          }
          const decodedToken = jwt_decode(token);
          const user_id = decodedToken.user_id;
          
          const response = await axiosInstance.post('/chat', 
            { message: 'Hello', session_id: null, user_id }
          );
          
          if (response.data && response.data.session_id) {
            const newSessionId = response.data.session_id;
            console.log('Zustand: New chat session started:', newSessionId);
            set({ 
              currentSessionId: newSessionId,
              messages: [],
              history: [...get().history, { session_id: newSessionId, last_updated: new Date() }]
            });
          } else {
            throw new Error('Invalid response structure from backend (missing session_id)');
          }
        } catch (error) {
          console.error('Zustand: Error starting new chat:', error);
          set({ error: error.message });
        } finally {
          set({ isLoading: false });
        }
      },

      sendMessage: async (message) => {
        try {
          set({ isLoading: true, error: null });
          const token = localStorage.getItem('token');
          if (!token) {
            throw new Error('No authentication token found');
          }
          const decodedToken = jwt_decode(token);
          const user_id = decodedToken.user_id;
          
          console.log('Sending message with payload:', { message, user_id });
          const response = await axiosInstance.post('/chat', 
            { 
              message,
              session_id: get().currentSessionId,
              user_id
            }
          );
          
          if (response.data && typeof response.data.message === 'string') {
            const newMessage = {
              role: 'assistant',
              content: response.data.message
            };
            set(state => ({
              messages: [...state.messages, { role: 'user', content: message }, newMessage]
            }));
          } else {
            throw new Error('Invalid response structure from backend (missing "message" field)');
          }
        } catch (error) {
          console.error('Zustand: Error sending message:', error, error.response?.data);
          set({ error: error.message });
        } finally {
          set({ isLoading: false });
        }
      },

      loadHistory: async () => {
        try {
          set({ isLoading: true, error: null });
          const response = await axiosInstance.get('/history/sessions');
          
          if (Array.isArray(response.data)) {
            console.log('Zustand: Updated history state:', response.data);
            set({ history: response.data });
          } else {
            throw new Error('Invalid response structure from backend (history not an array)');
          }
        } catch (error) {
          console.error('Zustand: Error loading history:', error);
          set({ error: error.message });
        } finally {
          set({ isLoading: false });
        }
      },

      loadSessionMessages: async (sessionId) => {
        try {
          set({ isLoading: true, error: null });
          const response = await axiosInstance.get(`/history/messages/${sessionId}`);
          
          if (response.data && Array.isArray(response.data.history)) {
            set({ 
              currentSessionId: sessionId,
              messages: response.data.history
            });
          } else {
            throw new Error('Invalid response structure from backend (messages not an array)');
          }
        } catch (error) {
          console.error('Zustand: Error loading session messages:', error);
          set({ error: error.message });
        } finally {
          set({ isLoading: false });
        }
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'chat-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentSessionId: state.currentSessionId,
        history: state.history
      })
    }
  )
);

export default useChatStore; 