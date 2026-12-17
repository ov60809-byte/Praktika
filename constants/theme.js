export const LIGHT_THEME = {
  background: '#FEF8FF',
  card: '#FFFFFF',
  text: '#1E293B',
  textSecondary: '#64748B',
  textMuted: '#BABABA',
  primary: '#A778D3',
  primaryLight: '#F3E8FF',
  dangerBg: '#FDDDDD',
  dangerText: '#D83535',
  skeleton: '#D9D9D9',
  border: '#E2E8F0',
  inputBg: '#FFFFFF',
  tabBar: '#FFFFFF',
};

export const DARK_THEME = {
  background: '#0F172A',
  card: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  primary: '#A778D3',
  primaryLight: '#2E1065',
  dangerBg: '#450A0A',
  dangerText: '#F87171',
  skeleton: '#334155',
  border: '#334155',
  inputBg: '#1E293B',
  tabBar: '#1E293B',
};

export const EMOTIONS = [
  {
    id: 'joy',
    label: 'Радость',
    score: 5,
    color: '#FACC15', // Желтый
    badgeBg: '#FEF9C3',
    badgeText: '#854D0E',
    image: require('C:/Users/Oper10/Desktop/Praktika-main/assets/images/joy.jpg'),
  },
  {
    id: 'calm',
    label: 'Спокойствие',
    score: 4,
    color: '#22C55E', // Зеленый
    badgeBg: '#DCFCE7',
    badgeText: '#166534',
    image: require('C:/Users/Oper10/Desktop/Praktika-main/assets/images/calm.jpg'),
  },
  {
    id: 'neutral',
    label: 'Нейтрально',
    score: 3,
    color: '#3B82F6', // Голубой/Синий
    badgeBg: '#DBEAFE',
    badgeText: '#1E40AF',
    image: require('C:/Users/Oper10/Desktop/Praktika-main/assets/images/neutral.jpg'),
  },
  {
    id: 'sad',
    label: 'Грусть',
    score: 2,
    color: '#60A5FA', // Светло-голубой
    badgeBg: '#E0F2FE',
    badgeText: '#075985',
    image: require('C:/Users/Oper10/Desktop/Praktika-main/assets/images/sad.jpg'),
  },
  {
    id: 'anxiety',
    label: 'Тревога',
    score: 1.5,
    color: '#F97316', // Оранжевый
    badgeBg: '#FFEDD5',
    badgeText: '#9A3412',
    image: require('C:/Users/Oper10/Desktop/Praktika-main/assets/images/anxiety.jpg'),
  },
  {
    id: 'anger',
    label: 'Злость',
    score: 1,
    color: '#EF4444', // Красный
    badgeBg: '#FEE2E2',
    badgeText: '#991B1B',
    image: require('C:/Users/Oper10/Desktop/Praktika-main/assets/images/anger.jpg'),
  },
];
export const COLORS = LIGHT_THEME;
