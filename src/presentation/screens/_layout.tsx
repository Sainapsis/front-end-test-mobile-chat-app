import React, { useEffect } from "react";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, usePathname, useSegments, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { useColorScheme } from "@/src/presentation/hooks/useColorScheme";
import {
  useIsLoggedIn,
  useAuthLoading,
} from "@/src/presentation/hooks/useAuth";
import { DrizzleStudioDevTool } from "@/src/config/database/DrizzleStudio";
import { AppProviders } from "@/src/presentation/providers";

SplashScreen.preventAutoHideAsync();

function useProtectedRoute(isLoggedIn: boolean, loading: boolean) {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return; // Don't redirect during loading

    const inAuthGroup = segments[0] === "login";

    if (!isLoggedIn && !inAuthGroup) {
      // Redirect to the login page if not logged in
      console.log("Redirecting to login");
      router.replace("/login");
    } else if (isLoggedIn && inAuthGroup) {
      // Redirect to the home page if logged in and trying to access login page
      console.log("Redirecting to home");
      router.replace("/(tabs)");
    }
  }, [isLoggedIn, segments, loading]);
}

function RootLayoutNav() {
  const isLoggedIn = useIsLoggedIn();
  const loading = useAuthLoading();

  useProtectedRoute(isLoggedIn, loading);

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="ChatRoom" options={{ headerShown: true }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      {__DEV__ && <DrizzleStudioDevTool />}
    </>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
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
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AppProviders>
        <RootLayoutNav />
        <StatusBar style="auto" />
      </AppProviders>
    </ThemeProvider>
  );
}
