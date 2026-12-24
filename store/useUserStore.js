import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIGHT_THEME, DARK_THEME } from '../constants/theme';
import { supabase } from '../constants/supabase';

export const useUserStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isDark: false,
      reminders: true,
      isAuthLoading: false,
      authError: null,

      // Регистрация через Supabase Auth
      registerUser: async (email, password, name = 'Котость') => {
        set({ isAuthLoading: true, authError: null });
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name } },
        });

        if (error) {
          set({ authError: error.message, isAuthLoading: false });
          throw new Error(error.message);
        }

        const sbUser = data.user;
        set({
          user: {
            id: sbUser.id,
            email: sbUser.email,
            name: sbUser.user_metadata?.name || name,
          },
          token: data.session?.access_token || null,
          isAuthLoading: false,
        });
        return true;
      },

      // Вход через Supabase Auth
      loginUser: async (email, password) => {
        set({ isAuthLoading: true, authError: null });
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          const msg = 'Неверный email или пароль';
          set({ authError: msg, isAuthLoading: false });
          throw new Error(msg);
        }

        const sbUser = data.user;
        set({
          user: {
            id: sbUser.id,
            email: sbUser.email,
            name: sbUser.user_metadata?.name || 'Котость',
          },
          token: data.session?.access_token || null,
          isAuthLoading: false,
        });
        return true;
      },

      updateUserName: async (newName) => {
        const currentUser = get().user;
        if (!newName || !newName.trim() || !currentUser) return;
        await supabase.auth.updateUser({ data: { name: newName.trim() } });
        set({
          user: { ...currentUser, name: newName.trim() },
        });
      },

      logoutUser: async () => {
        await supabase.auth.signOut();
        set({ user: null, token: null, authError: null });
      },

      toggleTheme: async () => {
        set((state) => ({ isDark: !state.isDark }));
      },

      setReminders: (value) => {
        set({ reminders: value });
      },
    }),
    {
      name: '@mellmood_user_store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isDark: state.isDark,
        reminders: state.reminders,
      }),
    }
  )
);

export const useTheme = () => {
  const isDark = useUserStore((state) => state.isDark);
  return { theme: isDark ? DARK_THEME : LIGHT_THEME, isDark };
};

