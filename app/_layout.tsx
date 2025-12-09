// Libs
import 'react-native-reanimated';
import {useFonts} from 'expo-font';
import React, {useEffect} from 'react';
import * as SplashScreen from 'expo-splash-screen';
import {Stack, useSegments, useRouter} from 'expo-router';
import {DrizzleStudioDevTool} from '@/database/DrizzleStudio';
import {DarkTheme, DefaultTheme, ThemeProvider} from '@react-navigation/native';

// Hooks
import {AppServerProvider} from '@/context/server/AppServerProvider';
import {useUserStore} from '@/features/users/hooks/useUserStore';
import {useUIStore} from '@/context/UI/hooks/useUIStore';

// Components
import CustomStatusBar from '@/components/CustomStatusBar';
import {useUsersServer} from '@/features/users/hooks/useUsersServer';

SplashScreen.preventAutoHideAsync();

function useProtectedRoute(isLoggedIn: boolean, loading: boolean) {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return; // Don't redirect during loading

    const inAuthGroup = segments[0] === 'login';

    if (!isLoggedIn && !inAuthGroup) {
      // Redirect to the login page if not logged in
      router.replace('/login');
    } else if (isLoggedIn && inAuthGroup) {
      // Redirect to the home page if logged in and trying to access login page
      router.replace('/(tabs)');
    }
  }, [isLoggedIn, segments, loading]);
}

function RootLayoutNav() {
  const isLoggedIn = useUserStore((state) => state.isLoggedIn);
  const loading = useUserStore((state) => state.loading);

  // Call the hook unconditionally
  useProtectedRoute(isLoggedIn, loading);

  // Always called so the users array is loaded, but in real life this shouldn't work like this
  // instead it should either log the user and store its login data or access the login data from the localStorage.
  useUsersServer();

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{headerShown: false}} />
        <Stack.Screen name="login" options={{headerShown: false, gestureEnabled: false}} />
        <Stack.Screen name="ChatRoom" options={{headerShown: true}} />
        <Stack.Screen name="+not-found" />
      </Stack>
      {__DEV__ && <DrizzleStudioDevTool />}
    </>
  );
}

export default function RootLayout() {
  const isDarkMode = useUIStore((state) => state.isDarkMode);

  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={isDarkMode ? DarkTheme : DefaultTheme}>
      <AppServerProvider>
        <RootLayoutNav />
        <CustomStatusBar />
      </AppServerProvider>
    </ThemeProvider>
  );
}
