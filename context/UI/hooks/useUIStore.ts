// Libs
import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import {ThemesStyles} from '@/constants/ThemesStyles';

// Enums and types
import {Themes} from '../enums/Themes';

type UIStore = {
  // Themes
  currentTheme: Themes;
  isDarkMode: boolean;
  currentThemeStyles: any; // MUST BE TYPED
  switchTheme: () => void;
  setTheme: (theme: Themes) => void;

  // Global Error
  globalError: string | null;
  setGlobalError: (error: string | null) => void;

  // Loading
  loading: boolean;
  setLoading: (v: boolean) => void;
};

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      // Theme
      currentTheme: Themes.LIGHT,
      currentThemeStyles: ThemesStyles[Themes.LIGHT],
      isDarkMode: false,
      switchTheme: () =>
        set((state) => ({
          currentTheme: state.currentTheme === Themes.LIGHT ? Themes.DARK : Themes.LIGHT,
          isDarkMode: state.currentTheme === Themes.DARK ? false : true,
          currentThemeStyles:
            state.currentTheme === Themes.LIGHT
              ? ThemesStyles[Themes.DARK]
              : ThemesStyles[Themes.LIGHT],
        })),
      setTheme: (theme: Themes) =>
        set({
          currentTheme: theme,
          currentThemeStyles: ThemesStyles[theme],
          isDarkMode: theme === Themes.DARK,
        }),

      // Error
      globalError: null,
      setGlobalError: (error: string | null) => set({globalError: error}),

      // Loading
      loading: false,
      setLoading: (loading: boolean) => set({loading}),
    }),
    {
      name: 'ui-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentTheme: state.currentTheme,
        currentThemeStyles: state.currentThemeStyles,
        isDarkMode: state.isDarkMode,
      }),
    },
  ),
);
