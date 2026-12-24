import React, { useState, useEffect, useMemo} from 'react';
import { useUserStore, useTheme } from '../store/useUserStore';
import { useNotesStore } from '../store/useNotesStore';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import { EMOTIONS } from '../constants/theme';

export default function HomeScreen({ route, navigation }) {
  const { theme } = useTheme();
  const user = useUserStore((state) => state.user);
   const {
    notes,
    addNote,
    updateNote,
    dailyAdvice,
    isLoadingAdvice,
    adviceError,
    fetchDailyAdvice,
  } = useNotesStore();

  const editNoteId = route?.params?.editNoteId || null;
  const editingNote = useMemo(
    () => (editNoteId ? notes.find((n) => n.id === editNoteId) : null),
    [editNoteId, notes]
  );

  const [selectedEmotion, setSelectedEmotion] = useState('joy');
  const [dateText, setDateText] = useState('23.12.2026');
  const [noteText, setNoteText] = useState('');
  const [photoUri, setPhotoUri] = useState(null);

  useEffect(() => {
    if (editingNote) {
      setSelectedEmotion(editingNote.emotionId || 'joy');
      setDateText(editingNote.date || '23.12.2026');
      setNoteText(editingNote.text || '');
      setPhotoUri(editingNote.photo || null);
    }
  }, [editingNote]);
useEffect(() => {
  if (!dailyAdvice) {
    fetchDailyAdvice();
  }
}, []);
  const handlePickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Доступ запрещен', 'Разрешите доступ к галерее для выбора фото');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const resetForm = () => {
    setSelectedEmotion('joy');
    setDateText('17.12.2026');
    setNoteText('');
    setPhotoUri(null);
   if (route?.params?.editNoteId) {
  navigation.setParams({ editNoteId: undefined });
}
  };

  const handleSave = async () => {
    if (!dateText.trim()) {
      Alert.alert('Ошибка', 'Укажите дату заметки');
      return;
    }

    const payload = {
      emotionId: selectedEmotion,
      date: dateText.trim(),
      text: noteText.trim() || 'Заметка без текста',
      photo: photoUri,
    };

    if (editingNote && editingNote.id) {
      // Обновляем существующую заметку
      await updateNote(editingNote.id, payload);
    } else {
      // Создаем новую заметку
      await addNote(payload);
    }

    resetForm();
    navigation.navigate('Заметки');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Шапка */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.greeting, { color: theme.text }]}>
              {editingNote ? 'Редактирование' : `Привет, ${user?.name || 'Котость'}!`}
            </Text>
            <Text style={[styles.question, { color: theme.textSecondary }]}>
              Как ты себя чувствуешь?
            </Text>
          </View>
          {editingNote && (
            <TouchableOpacity onPress={resetForm}>
              <Text style={{ color: theme.dangerText, fontWeight: '700' }}>
                Отмена
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Поле даты простым текстом */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            Дата (день.месяц.год)
          </Text>
          <View
            style={[
              styles.dateInputBox,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Ionicons name="calendar-outline" size={18} color={theme.primary} />
            <TextInput
              style={[styles.dateInput, { color: theme.text }]}
              value={dateText}
              onChangeText={setDateText}
              placeholder="Например: 17.12.2026"
              placeholderTextColor={theme.textMuted}
            />
          </View>
             {/* Карточка внешнего API (Advice Slip) */}
     <View style={[styles.adviceCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
       <View style={styles.adviceHeader}>
         <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
           <Ionicons name="sparkles" size={18} color={theme.primary} />
           <Text style={[styles.adviceTitle, { color: theme.text }]}>
             Совет дня {dailyAdvice ? '(API #' + dailyAdvice.id + ')' : ''}
           </Text>
         </View>
         <TouchableOpacity onPress={fetchDailyAdvice} disabled={isLoadingAdvice}>
           <Ionicons
             name="refresh"
             size={18}
             color={isLoadingAdvice ? theme.textMuted : theme.primary}
           />
         </TouchableOpacity>
       </View>

       {isLoadingAdvice ? (
         <Text style={[styles.adviceText, { color: theme.textSecondary }]}>
           Загрузка совета с сервера...
         </Text>
       ) : adviceError ? (
         <Text style={[styles.adviceText, { color: theme.dangerText }]}>
           {adviceError}
         </Text>
       ) : (
         <>
           <Text style={[styles.adviceText, { color: theme.textSecondary }]}>
             {dailyAdvice ? '«' + dailyAdvice.text + '»' : ''}
           </Text>

           <View style={styles.adviceActions}>
             <TouchableOpacity
               style={[styles.adviceBtn, { backgroundColor: theme.primaryLight }]}
               onPress={() => {
                 if (!dailyAdvice) return;
                 setNoteText((prev) =>
                   prev
                     ? prev + '\n\nСовет дня: ' + dailyAdvice.text
                     : 'Совет дня: ' + dailyAdvice.text
                 );
               }}
             >
               <Text style={[styles.adviceBtnText, { color: theme.primary }]}>
                 Вставить в заметку
               </Text>
             </TouchableOpacity>

             <TouchableOpacity
               style={[styles.adviceBtn, { backgroundColor: theme.primary }]}
               onPress={() => {
                 if (!dailyAdvice) return;
                 navigation.navigate('Заметки', {
                   sharedAdvice: dailyAdvice,
                 });
               }}
             >
               <Text style={[styles.adviceBtnText, { color: '#FFFFFF' }]}>
                 Передать в Заметки →
               </Text>
             </TouchableOpacity>
           </View>
         </>
       )}
     </View>
        {/* Сетка эмоций 3x2 */}
        <View style={styles.emotionsGrid}>
          {EMOTIONS.map((item) => {
            const isSelected = selectedEmotion === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                style={[
                  styles.emotionCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: isSelected ? theme.primary : 'transparent',
                    borderWidth: 2,
                  },
                ]}
                onPress={() => setSelectedEmotion(item.id)}
              >
                <Image source={item.image} style={styles.emotionImg} />
                <Text
                  style={[
                    styles.emotionLabel,
                    { color: isSelected ? theme.primary : theme.text },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        </View>
        {/* Блок "Заметка дня" + плюсик для фото */}
        <View style={[styles.noteBox, { backgroundColor: theme.card }]}>
          <View style={styles.noteBoxHeader}>
            <Text style={[styles.noteBoxTitle, { color: theme.text }]}>
              Заметка дня
            </Text>
            <TouchableOpacity
              style={[styles.plusBtn, { backgroundColor: theme.primaryLight }]}
              onPress={handlePickImage}
            >
              <Ionicons name="add" size={22} color={theme.primary} />
            </TouchableOpacity>
          </View>

          <TextInput
            style={[styles.textArea, { color: theme.text }]}
            placeholder="Напиши, как прошел твой день..."
            placeholderTextColor={theme.textMuted}
            multiline
            value={noteText}
            onChangeText={setNoteText}
          />

          {photoUri && (
            <View style={styles.photoPreviewContainer}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              <TouchableOpacity
                style={styles.removePhotoBtn}
                onPress={() => setPhotoUri(null)}
              >
                <Ionicons name="close-circle" size={24} color={theme.dangerText} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Кнопка Сохранить */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: theme.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveBtnText}>
            {editingNote ? 'Сохранить изменения' : 'Сохранить'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  greeting: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  question: { fontSize: 15 },
  section: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6, marginLeft: 4 },
  dateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  dateInput: { flex: 1, fontSize: 15,
  outlineStyle: 'none' },
  emotionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  emotionCard: {
    width: '30.5%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  emotionImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 6,
    resizeMode: 'cover',
  },
  emotionLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  noteBox: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  noteBoxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteBoxTitle: { fontSize: 16, fontWeight: '700' },
  plusBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
 textArea: {
  minHeight: 80,
  fontSize: 15,
  textAlignVertical: 'top',
  outlineStyle: 'none',
},
  photoPreviewContainer: {
    marginTop: 12,
    position: 'relative',
    alignSelf: 'flex-start',
  },
  photoPreview: {
    width: 112,
    height: 112,
    borderRadius: 16,
    resizeMode: 'cover',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  saveBtn: {
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },  adviceCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
  },
  adviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  adviceTitle: { fontSize: 14, fontWeight: '700' },
  adviceText: { fontSize: 14, fontStyle: 'italic', lineHeight: 20, marginBottom: 12 },
  adviceActions: { flexDirection: 'row', gap: 8 },
  adviceBtn: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  adviceBtnText: { fontSize: 12, fontWeight: '700' },

});


