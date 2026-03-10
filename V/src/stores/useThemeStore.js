import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useThemeStore = create(
  persist(
    (set) => ({
      isDarkMode: false, // Default theme
      initializeTheme: () => {
        const storedTheme = localStorage.getItem('theme'); // Use localStorage directly from persist middleware if needed
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        // Initial state derived from localStorage or system preference
        // The `persist` middleware handles loading from localStorage automatically,
        // but we might want to check system preference on first load if localStorage is empty.
        set((state) => ({
          isDarkMode: storedTheme ? storedTheme === 'dark' : (prefersDark ? true : state.isDarkMode)
        }));
      },
      toggleTheme: () => set((state) => {
        const newIsDarkMode = !state.isDarkMode;
        // The `persist` middleware will automatically save 'isDarkMode' to localStorage
        return { isDarkMode: newIsDarkMode };
      }),
    }),
    {
      name: 'theme-storage', // Name of the item in localStorage
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export default useThemeStore; 