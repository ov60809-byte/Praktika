import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../store/useUserStore';
import { useNotesStore } from '../store/useNotesStore';
import { EMOTIONS } from '../constants/theme';
import StatusBadge from '../src/components/ui/StatusBadge';

const PRIORITY_MAP = {
  low: { label: 'Низкий приоритет', bg: '#DCFCE7', text: '#166534' },
  medium: { label: 'Средний приоритет', bg: '#FEF9C3', text: '#854D0E' },
  high: { label: 'Высокий приоритет', bg: '#FEE2E2', text: '#991B1B' },
};

export default function NoteDetailScreen({ route, navigation }) {
  const { theme } = useTheme();
  const { notes, deleteNote } = useNotesStore();

  const noteId = route?.params?.noteId;
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const note = notes.find((n) => n.id === noteId);

  if (!note) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: theme.card }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: theme.textSecondary }}>Заметка не найдена</Text>
        </View>
      </SafeAreaView>
    );
  }

  const emotion = EMOTIONS.find((e) => e.id === note.emotionId) || EMOTIONS[0];
  const priorityInfo = PRIORITY_MAP[note.priority] || PRIORITY_MAP.medium;

   const handleEdit = () => {
    navigation.navigate('MainTabs', {
      screen: 'Главная',
      params: { editNoteId: note.id },
    });
  };


  const handleConfirmDelete = async () => {
    setDeleteModalVisible(false);
    await deleteNote(note.id);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Верхняя шапка */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: theme.card }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          Детали записи
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Основная карточка заметки */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={styles.emotionHeader}>
            <Image source={emotion.image} style={styles.emotionImg} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.badgesRow}>
                <StatusBadge status={note.emotionId} />
                <View style={[styles.priorityBadge, { backgroundColor: priorityInfo.bg }]}>
                  <Text style={[styles.priorityText, { color: priorityInfo.text }]}>
                    {priorityInfo.label}
                  </Text>
                </View>
              </View>
              <Text style={[styles.dateText, { color: theme.textSecondary }]}>
                {note.date}
              </Text>
            </View>
          </View>

          <Text style={[styles.noteText, { color: theme.text }]}>{note.text}</Text>

          {note.photo && (
            <Image source={{ uri: note.photo }} style={styles.attachedPhoto} />
          )}
        </View>

        {/* Вложенные сущности: Контакт, Адрес и Координаты */}
        {(note.contact || note.address || note.coordinates) && (
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Детали события
            </Text>

            {note.contact && (
              <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                <Ionicons name="person-outline" size={20} color={theme.primary} />
                <View style={styles.infoBody}>
                  <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                    Контакт ({note.contact.relation})
                  </Text>
                  <Text style={[styles.infoValue, { color: theme.text }]}>
                    {note.contact.name} • {note.contact.phone}
                  </Text>
                </View>
              </View>
            )}

            {note.address && (
              <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                <Ionicons name="location-outline" size={20} color={theme.primary} />
                <View style={styles.infoBody}>
                  <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                    Адрес места
                  </Text>
                  <Text style={[styles.infoValue, { color: theme.text }]}>
                    {note.address}
                  </Text>
                </View>
              </View>
            )}

            {note.coordinates && (
              <View style={[styles.infoRow, { borderBottomWidth: 0, paddingBottom: 0, marginBottom: 0 }]}>
                <Ionicons name="navigate-outline" size={20} color={theme.primary} />
                <View style={styles.infoBody}>
                  <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                    Географические координаты
                  </Text>
                  <Text style={[styles.infoValue, { color: theme.text }]}>
                    {note.coordinates.latitude.toFixed(4)}, {note.coordinates.longitude.toFixed(4)}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* История изменений статусов */}
        {note.statusHistory && note.statusHistory.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              История изменений статусов
            </Text>

            <View style={styles.historyList}>
              {note.statusHistory.map((item, index) => (
                <View key={index} style={styles.historyItem}>
                  <View style={styles.timelineCol}>
                    <View style={[styles.timelineDot, { backgroundColor: theme.primary }]} />
                    {index < note.statusHistory.length - 1 && (
                      <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />
                    )}
                  </View>

                  <View style={styles.historyContent}>
                    <View style={styles.historyTop}>
                      <StatusBadge status={item.emotionId} />
                      <Text style={[styles.historyTime, { color: theme.textMuted }]}>
                        {item.changedAt}
                      </Text>
                    </View>
                    <Text style={[styles.historyComment, { color: theme.textSecondary }]}>
                      {item.comment}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Кнопки действий */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.editBtn, { backgroundColor: theme.primary }]}
            onPress={handleEdit}
          >
            <Ionicons name="create-outline" size={20} color="#FFFFFF" />
            <Text style={styles.editBtnText}>Редактировать</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.deleteBtn, { backgroundColor: theme.dangerBg }]}
            onPress={() => setDeleteModalVisible(true)}
          >
            <Ionicons name="trash-outline" size={20} color={theme.dangerText} />
            <Text style={[styles.deleteBtnText, { color: theme.dangerText }]}>
              Удалить
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Окно подтверждения удаления */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <View style={[styles.trashCircle, { backgroundColor: theme.dangerBg }]}>
              <Ionicons name="trash-outline" size={28} color={theme.dangerText} />
            </View>

            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Удалить заметку?
            </Text>
            <Text style={[styles.modalDesc, { color: theme.textMuted }]}>
              Это действие нельзя отменить.
            </Text>

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.cancelModalBtn, { borderColor: theme.primary }]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '600' }}>
                  Отмена
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmDeleteBtn,
                  { backgroundColor: theme.dangerBg },
                ]}
                onPress={handleConfirmDelete}
              >
                <Text style={{ color: theme.dangerText, fontSize: 16, fontWeight: '600' }}>
                  Удалить
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  content: { padding: 16, paddingBottom: 32 },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  emotionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  emotionImg: { width: 56, height: 56, borderRadius: 28 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  priorityText: { fontSize: 12, fontWeight: '700' },
  dateText: { fontSize: 13 },
  noteText: { fontSize: 16, lineHeight: 24 },
  attachedPhoto: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    marginTop: 16,
    resizeMode: 'cover',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
  },
  infoBody: { flex: 1 },
  infoLabel: { fontSize: 12, marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '600' },
  historyList: { gap: 4 },
  historyItem: { flexDirection: 'row', gap: 12 },
  timelineCol: { alignItems: 'center', width: 16 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  timelineLine: { width: 2, flex: 1, marginVertical: 4 },
  historyContent: { flex: 1, paddingBottom: 14 },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  historyTime: { fontSize: 12 },
  historyComment: { fontSize: 13, lineHeight: 18 },
  actions: { gap: 12, marginTop: 4 },
  editBtn: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  editBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  deleteBtn: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  deleteBtnText: { fontSize: 16, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
  },
  trashCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  modalDesc: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelModalBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmDeleteBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
