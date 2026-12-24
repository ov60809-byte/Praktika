import React, { useState } from 'react';
import { useUserStore, useTheme } from '../store/useUserStore';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  Switch,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';

export default function SettingsScreen() {
 const { theme, isDark } = useTheme();
const { user, toggleTheme, reminders, setReminders, updateUserName, logoutUser } = useUserStore();

  // Модалка смены ника
  const [nameModalVisible, setNameModalVisible] = useState(false);
  const [newName, setNewName] = useState(user?.name || 'Котость');

  // Инфо-модалка ("О приложении" / "Поддержка")
  const [infoModal, setInfoModal] = useState({
    visible: false,
    title: '',
    text: '',
  });

  const handleSaveName = async () => {
    await updateUserName(newName);
    setNameModalVisible(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Настройки</Text>

        {/* Карточка профиля со сменой никнейма */}
        <TouchableOpacity
          style={[styles.profileCard, { backgroundColor: theme.card }]}
          onPress={() => {
            setNewName(user?.name || 'Котость');
            setNameModalVisible(true);
          }}
        >
          <Image
            source={require('../assets/images/avatar.jpeg')}
            style={styles.avatar}
          />
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={[styles.userName, { color: theme.text }]}>
                {user?.name || 'Котость'}
              </Text>
              <Ionicons name="pencil" size={16} color={theme.primary} />
            </View>
            <Text style={[styles.userEmail, { color: theme.textSecondary }]}>
              {user?.email || 'kotost@mellmood.ru'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Меню настроек */}
        <View style={[styles.menuCard, { backgroundColor: theme.card }]}>
          {/* Напоминания */}
          <View style={[styles.menuRow, { borderBottomColor: theme.border }]}>
            <View style={styles.menuLeft}>
              <Ionicons
                name="notifications-outline"
                size={22}
                color={theme.primary}
              />
              <Text style={[styles.menuText, { color: theme.text }]}>
                Напоминания
              </Text>
            </View>
            <Switch
              value={reminders}
              onValueChange={setReminders}
              trackColor={{ false: '#CBD5E1', true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Оформление (Темная / Светлая тема) */}
          <TouchableOpacity
            style={[styles.menuRow, { borderBottomColor: theme.border }]}
            onPress={toggleTheme}
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name={isDark ? 'moon-outline' : 'sunny-outline'}
                size={22}
                color={theme.primary}
              />
              <Text style={[styles.menuText, { color: theme.text }]}>
                Оформление
              </Text>
            </View>
            <Text style={[styles.menuValue, { color: theme.textSecondary }]}>
              {isDark ? 'Темная тема' : 'Светлая тема'}
            </Text>
          </TouchableOpacity>

          {/* О приложении */}
          <TouchableOpacity
            style={[styles.menuRow, { borderBottomColor: theme.border }]}
            onPress={() =>
              setInfoModal({
                visible: true,
                title: 'О приложении',
                text: 'MellMood v1.0 — личный дневник настроения и ментального здоровья. Отслеживайте эмоции, сохраняйте заметки с фото и анализируйте свое состояние за месяц и год.',
              })
            }
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name="information-circle-outline"
                size={22}
                color={theme.primary}
              />
              <Text style={[styles.menuText, { color: theme.text }]}>
                О приложении
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.textMuted}
            />
          </TouchableOpacity>

          {/* Поддержка */}
          <TouchableOpacity
            style={[styles.menuRow, { borderBottomWidth: 0 }]}
            onPress={() =>
              setInfoModal({
                visible: true,
                title: 'Поддержка',
                text: 'Возникли вопросы или предложения? Напишите нам на почту: support@mellmood.ru',
              })
            }
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name="help-buoy-outline"
                size={22}
                color={theme.primary}
              />
              <Text style={[styles.menuText, { color: theme.text }]}>
                Поддержка
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Кнопка Выход (Danger) */}
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: theme.dangerBg }]}
          onPress={logoutUser}
        >
          <Ionicons name="log-out-outline" size={20} color={theme.dangerText} />
          <Text style={[styles.logoutText, { color: theme.dangerText }]}>
            Выход
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Модальное окно смены ника */}
      <Modal visible={nameModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Изменить никнейм
            </Text>
            <TextInput
              style={[
                styles.nameInput,
                {
                  backgroundColor: theme.background,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              value={newName}
              onChangeText={setNewName}
              placeholder="Введите новое имя"
              placeholderTextColor={theme.textMuted}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: theme.border }]}
                onPress={() => setNameModalVisible(false)}
              >
                <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>
                  Отмена
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: theme.primary }]}
                onPress={handleSaveName}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>
                  Сохранить
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Инфо-окно для Поддержки и О приложении */}
      <Modal visible={infoModal.visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {infoModal.title}
            </Text>
            <Text style={[styles.modalText, { color: theme.textSecondary }]}>
              {infoModal.text}
            </Text>
            <TouchableOpacity
              style={[styles.okBtn, { backgroundColor: theme.primary }]}
              onPress={() => setInfoModal({ ...infoModal, visible: false })}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Понятно</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  headerTitle: { fontSize: 28, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    gap: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  userName: { fontSize: 18, fontWeight: '700' },
  userEmail: { fontSize: 14 },
  menuCard: {
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    borderBottomWidth: 1,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuText: { fontSize: 15, fontWeight: '500' },
  menuValue: { fontSize: 14 },
  logoutBtn: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 16, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  modalText: { fontSize: 15, lineHeight: 22, marginBottom: 20 },
  nameInput: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  okBtn: {
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});


