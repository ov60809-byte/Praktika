import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './store/AppContext';
import AppNavigator from './navigation/AppNavigator';

const RootContent = () => {
  const { isDark } = useApp();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <RootContent />
    </AppProvider>
  );
}


