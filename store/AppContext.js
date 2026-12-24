import React from 'react';
import { useUserStore, useTheme } from './useUserStore';
import { useNotesStore } from './useNotesStore';

export const AppProvider = ({ children }) => {
  return <>{children}</>;
};

export const useApp = () => {
  const user = useUserStore((s) => s.user);
  const isDark = useUserStore((s) => s.isDark);
  const reminders = useUserStore((s) => s.reminders);
  const loginUser = useUserStore((s) => s.loginUser);
  const updateUserName = useUserStore((s) => s.updateUserName);
  const logoutUser = useUserStore((s) => s.logoutUser);
  const toggleTheme = useUserStore((s) => s.toggleTheme);
  const setReminders = useUserStore((s) => s.setReminders);

  const notes = useNotesStore((s) => s.notes);
  const isOffline = useNotesStore((s) => s.isOffline);
  const isLoadingNotes = useNotesStore((s) => s.isLoadingNotes);
  const setIsOffline = useNotesStore((s) => s.setIsOffline);
  const fetchNotes = useNotesStore((s) => s.fetchNotes);
  const retryConnection = useNotesStore((s) => s.retryConnection);
  const addNote = useNotesStore((s) => s.addNote);
  const updateNote = useNotesStore((s) => s.updateNote);
  const deleteNote = useNotesStore((s) => s.deleteNote);
  const resetMockNotes = useNotesStore((s) => s.resetMockNotes);

  const theme = useTheme();

  return {
    user,
    notes,
    theme,
    isDark,
    reminders,
    isOffline,
    isLoadingNotes,
    setReminders,
    setIsOffline,
    fetchNotes,
    retryConnection,
    addNote,
    updateNote,
    deleteNote,
    resetMockNotes,
    loginUser,
    updateUserName,
    logoutUser,
    toggleTheme,
  };
};

