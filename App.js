import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { useUserStore } from './store/useUserStore';
import AppNavigator from './navigation/AppNavigator';

export default function App() {
  const isDark = useUserStore((state) => state.isDark);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}

