import React, { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
} from '@expo-google-fonts/montserrat';
import {
  Raleway_400Regular,
  Raleway_500Medium,
  Raleway_600SemiBold,
  Raleway_700Bold,
} from '@expo-google-fonts/raleway';

import { AuthProvider, useAuth } from '../context/AuthContext';
import { DrawerProvider } from '../context/DrawerContext';
import { DisplayNameModal } from '../components/DisplayNameModal';
import { SidebarDrawer } from '../components/SidebarDrawer';
import { getAuthToken } from '../services/api';

SplashScreen.preventAutoHideAsync();

function RootNavigationContent() {
  const { isAuthenticated, onboardingStep, setOnboardingStep, loading } = useAuth();

  // Check for existing auth token on mount & persist dashboard route without screen flashing
  useEffect(() => {
    const token = getAuthToken();
    if (token || isAuthenticated) {
      if (onboardingStep !== 'dashboard') {
        setOnboardingStep('dashboard');
      }
    }
  }, [isAuthenticated]);

  // Requirement 1: Use direct hex values (#07241C, #FFBA00) to prevent any ReferenceError crashes
  if (loading) {
    return (
      <View style={styles.loadingBootContainer}>
        <ActivityIndicator size="large" color="#FFBA00" />
      </View>
    );
  }

  return (
    <View style={styles.rootContainer}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#07241C' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="explanation" options={{ headerShown: false }} />
        <Stack.Screen name="quiz" options={{ headerShown: false }} />
        <Stack.Screen name="explore" options={{ headerShown: false }} />
      </Stack>
      <DisplayNameModal />
      <SidebarDrawer />
    </View>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const [fontsLoaded] = useFonts({
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
    Raleway_400Regular,
    Raleway_500Medium,
    Raleway_600SemiBold,
    Raleway_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AuthProvider>
      <DrawerProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <RootNavigationContent />
        </ThemeProvider>
      </DrawerProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#07241C',
  },
  loadingBootContainer: {
    flex: 1,
    backgroundColor: '#07241C',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
