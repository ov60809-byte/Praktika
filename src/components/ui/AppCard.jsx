import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useApp } from '../../../store/AppContext';

export default function AppCard({ children, onPress, style }) {
  const { theme } = useApp();

  const cardStyle = [
    styles.card,
    { backgroundColor: theme.card },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
});
