import '../global.css';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import Toast from 'react-native-toast-message';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootNavigator } from '@/navigation/RootNavigator';
import { AppTheme } from '@/theme/navigation';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { BadgeProvider } from '@/contexts/BadgeContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const { isLoading } = useAuth();

  useEffect(() => {
    // Only hide the splash screen once Firebase auth state is resolved.
    // This prevents a flash of the wrong screen (auth vs app) on startup.
    if (!isLoading) {
      SplashScreen.hideAsync();
    }
  }, [isLoading]);

  // While Firebase resolves the auth state, show a centered spinner.
  // This covers the brief moment between app start and onAuthStateChanged firing.
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={AppTheme('light')}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AuthProvider>
          <BadgeProvider>
            <AppContent />
            <StatusBar style="auto" />
            <Toast />
          </BadgeProvider>
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
