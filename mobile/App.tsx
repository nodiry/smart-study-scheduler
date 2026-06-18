import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { initLang } from './src/lib/i18n';
import { initAuth } from './src/api';
import AppNavigator from './src/navigation/AppNavigator';
import { Colors } from './src/constants/colors';
import type { User } from './src/types';

export default function App() {
  const [user,    setUser]    = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function boot() {
      await initLang();
      const u = await initAuth();
      setUser(u);
      setLoading(false);
    }
    boot();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={Colors.blue} size="large" />
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppNavigator initialUser={user} />
      </NavigationContainer>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
