import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const getStatusConfig = (status) => {
  switch (status) {
    case 'joy':
      return { label: 'Радость', bg: '#FEF9C3', text: '#854D0E' };
    case 'calm':
      return { label: 'Спокойствие', bg: '#DCFCE7', text: '#166534' };
    case 'neutral':
      return { label: 'Нейтрально', bg: '#DBEAFE', text: '#1E40AF' };
    case 'sad':
      return { label: 'Грусть', bg: '#E0F2FE', text: '#075985' };
    case 'anxiety':
      return { label: 'Тревога', bg: '#FFEDD5', text: '#9A3412' };
    case 'anger':
      return { label: 'Злость', bg: '#FEE2E2', text: '#991B1B' };
    default:
      return { label: status || 'Запись', bg: '#F3E8FF', text: '#6B21A8' };
  }
};

export default function StatusBadge({ status }) {
  const config = getStatusConfig(status);

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.text }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
