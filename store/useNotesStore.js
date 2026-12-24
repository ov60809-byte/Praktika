import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { MOCK_NOTES } from '../src/mocks/notesMock';
import { supabase } from '../constants/supabase';
import { useUserStore } from './useUserStore';

const mapFromDb = (row) => ({
  id: row.id,
  emotionId: row.emotion_id,
  text: row.text,
  date: row.date,
  priority: row.priority || 'medium',
  photo: row.photo || null,
  photos: row.photo ? [row.photo] : [],
  contact: row.contact || null,
  address: row.address || null,
  coordinates: row.coordinates || null,
  statusHistory: row.status_history || [],
});

export const useNotesStore = create(
  persist(
    (set, get) => ({
      notes: MOCK_NOTES,
      isOffline: false,
      isLoadingNotes: false,
      dailyAdvice: null,
      isLoadingAdvice: false,
      adviceError: null,

      setIsOffline: (value) => set({ isOffline: value }),

      // Загрузка заметок из Supabase (READ)
      fetchNotes: async () => {
        set({ isLoadingNotes: true });
        const { data, error } = await supabase
          .from('notes')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          if (error.status === 401) {
            useUserStore.getState().logoutUser();
          }
          set({ isLoadingNotes: false });
          return;
        }

        if (data && data.length > 0) {
          set({ notes: data.map(mapFromDb), isLoadingNotes: false });
        } else {
          const current = get().notes;
          set({
            notes: current && current.length > 0 ? current : MOCK_NOTES,
            isLoadingNotes: false,
          });
        }
      },

      retryConnection: async () => {
        set({ isOffline: false });
        await get().fetchNotes();
      },

      // Создание заметки в Supabase (CREATE)
      addNote: async (noteData) => {
        set({ isLoadingNotes: true });
        const userId = useUserStore.getState().user?.id;
        const nowTime = new Date().toLocaleTimeString('ru-RU', {
          hour: '2-digit',
          minute: '2-digit',
        });

        const history = [
          {
            status: 'created',
            emotionId: noteData.emotionId || 'joy',
            changedAt: `${noteData.date || '23.12.2026'} ${nowTime}`,
            comment: 'Запись создана пользователем',
          },
        ];

        const dbPayload = {
          user_id: userId,
          emotion_id: noteData.emotionId || 'joy',
          text: noteData.text || '',
          date: noteData.date || '23.12.2026',
          priority: noteData.priority || 'medium',
          photo: noteData.photo || null,
          contact: noteData.contact || {
            name: 'Личный дневник',
            phone: '+7 (900) 000-00-00',
            relation: 'Саморефлексия',
          },
          address: noteData.address || 'Москва, ул. Тверская, 1',
          coordinates: noteData.coordinates || {
            latitude: 55.7558,
            longitude: 37.6173,
          },
          status_history: history,
        };

        const { data, error } = await supabase
          .from('notes')
          .insert([dbPayload])
          .select()
          .single();

                if (!error && data) {
          set((state) => ({
            notes: [mapFromDb(data), ...state.notes],
            isLoadingNotes: false,
          }));
        } else {
          alert('Ошибка Supabase: ' + (error?.message || 'нет связи'));
          const localFallback = {
            ...mapFromDb(dbPayload),
            id: Date.now().toString(),
          };
          set((state) => ({
            notes: [localFallback, ...state.notes],
            isLoadingNotes: false,
          }));
        }

      },

      // Обновление заметки в Supabase (UPDATE)
      updateNote: async (id, updatedData) => {
        set({ isLoadingNotes: true });
        const nowTime = new Date().toLocaleTimeString('ru-RU', {
          hour: '2-digit',
          minute: '2-digit',
        });

        const existing = get().notes.find((n) => n.id === id);
        const nextEmotion = updatedData.emotionId || existing?.emotionId || 'joy';
        const nextDate = updatedData.date || existing?.date || '23.12.2026';
        const historyEntry = {
          status: 'edited',
          emotionId: nextEmotion,
          changedAt: `${nextDate} ${nowTime}`,
          comment: 'Запись отредактирована',
        };
        const nextHistory = [...(existing?.statusHistory || []), historyEntry];

        if (typeof id === 'string' && id.includes('-')) {
          await supabase
            .from('notes')
            .update({
              emotion_id: nextEmotion,
              text: updatedData.text ?? existing?.text,
              date: nextDate,
              photo: updatedData.photo !== undefined ? updatedData.photo : existing?.photo,
              status_history: nextHistory,
            })
            .eq('id', id);
        }

        set((state) => ({
          notes: state.notes.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...updatedData,
                  photos: updatedData.photo ? [updatedData.photo] : item.photos || [],
                  statusHistory: nextHistory,
                }
              : item
          ),
          isLoadingNotes: false,
        }));
      },

      // Удаление заметки из Supabase (DELETE)
      deleteNote: async (id) => {
        if (typeof id === 'string' && id.includes('-')) {
          await supabase.from('notes').delete().eq('id', id);
        }
        set((state) => ({
          notes: state.notes.filter((item) => item.id !== id),
        }));
      },

      resetMockNotes: async () => {
        set({ notes: MOCK_NOTES });
      },

      // Внешний API погоды и совета дня
      fetchDailyAdvice: async () => {
        set({ isLoadingAdvice: true, adviceError: null });
        try {
          const cities = [
            { name: 'Москве', lat: 55.7558, lon: 37.6173 },
            { name: 'Санкт-Петербурге', lat: 59.9343, lon: 30.3351 },
            { name: 'Сочи', lat: 43.6028, lon: 39.7342 },
            { name: 'Казани', lat: 55.7961, lon: 49.1064 },
            { name: 'Владивостоке', lat: 43.1155, lon: 131.8855 },
            { name: 'Калининграде', lat: 54.7104, lon: 20.4522 },
          ];
          const city = cities[Math.floor(Math.random() * cities.length)];

          const baseUrl = ['https://', 'api.', 'open-meteo.com'].join('');
          const endpoint = `/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`;
          const response = await axios.get(baseUrl + endpoint, {
            timeout: 8000,
          });
          const weather = response.data && response.data.current_weather;
          if (weather) {
            const temp = weather.temperature;
            const wind = weather.windspeed;
            const hints = [
              'Самое время для тёплого чая и спокойного отдыха.',
              'Отличный повод выйти на короткую прогулку и перезагрузиться.',
              'Заряжайся энергией и запиши главную мысль этого дня.',
              'Хороший момент, чтобы сбавить темп и прислушаться к себе.',
              'Поделись хорошим настроением с близкими или в заметке!',
              'Сделай глубокий вдох: любая погода хороша для новых идей.',
            ];
            const moodHint = hints[Math.floor(Math.random() * hints.length)];

            set({
              dailyAdvice: {
                id: Math.floor(Math.random() * 900 + 100),
                text: `Погода в ${city.name}: ${temp}°C, ветер ${wind} км/ч. ${moodHint}`,
              },
              isLoadingAdvice: false,
            });
          } else {
            set({
              adviceError: 'Пустой ответ от сервера',
              isLoadingAdvice: false,
            });
          }
        } catch (error) {
          set({
            adviceError: 'Ошибка сети: ' + (error.message || 'нет доступа'),
            isLoadingAdvice: false,
          });
        }
      },
    }),
    {
      name: '@mellmood_notes_store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ notes: state.notes }),
    }
  )
);
