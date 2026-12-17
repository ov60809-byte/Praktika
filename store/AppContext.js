import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LIGHT = {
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

const DARK = {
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

const AppContext = createContext({
  user: null,
  notes: [],
  theme: LIGHT,
  isDark: false,
  reminders: true,
  isOffline: false,
  isLoadingNotes: false,
});

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [isDark, setIsDark] = useState(false);
  const [reminders, setReminders] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);

  const theme = isDark ? DARK : LIGHT;

  useEffect(() => {
    const loadData = async () => {
      try {
        const savedNotes = await AsyncStorage.getItem('@mellmood_notes');
        const savedUser = await AsyncStorage.getItem('@mellmood_user');
        const savedTheme = await AsyncStorage.getItem('@mellmood_theme');

        if (savedNotes) setNotes(JSON.parse(savedNotes));
        if (savedUser) setUser(JSON.parse(savedUser));
        if (savedTheme) setIsDark(JSON.parse(savedTheme));
      } catch (e) {
        console.log('Ошибка загрузки данных:', e);
      }
    };
    loadData();
  }, []);

  const saveNotesToStorage = async (updatedNotes) => {
    setNotes(updatedNotes);
    try {
      await AsyncStorage.setItem('@mellmood_notes', JSON.stringify(updatedNotes));
    } catch (e) {
      console.log('Ошибка сохранения заметок:', e);
    }
  };

  const addNote = async (noteData) => {
    const newNote = {
      id: Date.now().toString(),
      emotionId: noteData.emotionId,
      text: noteData.text,
      date: noteData.date,
      photo: noteData.photo || null,
    };
    const updated = [newNote, ...notes];
    await saveNotesToStorage(updated);
  };

  const updateNote = async (id, updatedData) => {
    const updated = notes.map((item) =>
      item.id === id ? { ...item, ...updatedData } : item
    );
    await saveNotesToStorage(updated);
  };

  const deleteNote = async (id) => {
    const updated = notes.filter((item) => item.id !== id);
    await saveNotesToStorage(updated);
  };

  const loginUser = async (email, name = 'Котость') => {
    const userData = { email, name };
    setUser(userData);
    await AsyncStorage.setItem('@mellmood_user', JSON.stringify(userData));
  };

  const updateUserName = async (newName) => {
    if (!newName.trim()) return;
    const updatedUser = { ...user, name: newName.trim() };
    setUser(updatedUser);
    await AsyncStorage.setItem('@mellmood_user', JSON.stringify(updatedUser));
  };

  const logoutUser = async () => {
    setUser(null);
    await AsyncStorage.removeItem('@mellmood_user');
  };

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem('@mellmood_theme', JSON.stringify(next));
  };

  const retryConnection = () => {
    setIsOffline(false);
    setIsLoadingNotes(true);
    setTimeout(() => {
      setIsLoadingNotes(false);
    }, 1500);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        notes,
        theme,
        isDark,
        reminders,
        setReminders,
        isOffline,
        setIsOffline,
        isLoadingNotes,
        retryConnection,
        addNote,
        updateNote,
        deleteNote,
        loginUser,
        updateUserName,
        logoutUser,
        toggleTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx || !ctx.theme) {
    return {
      user: null,
      notes: [],
      theme: LIGHT,
      isDark: false,
      reminders: true,
      isOffline: false,
      isLoadingNotes: false,
      setReminders: () => {},
      setIsOffline: () => {},
      retryConnection: () => {},
      addNote: async () => {},
      updateNote: async () => {},
      deleteNote: async () => {},
      loginUser: async () => {},
      updateUserName: async () => {},
      logoutUser: async () => {},
      toggleTheme: async () => {},
    };
  }
  return ctx;
};

