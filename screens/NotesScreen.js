import React, { useState, useMemo } from 'react';
import { useTheme } from '../store/useUserStore';
import { useNotesStore } from '../store/useNotesStore';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import { EMOTIONS } from '../constants/theme';
import AppCard from '../src/components/ui/AppCard';
import StatusBadge from '../src/components/ui/StatusBadge';
import AppBottomSheet from '../src/components/ui/AppBottomSheet';
import AppInput from '../src/components/ui/AppInput';
import AppButton from '../src/components/ui/AppButton';

export default function NotesScreen({route, navigation }) {
  const { theme } = useTheme();
const { notes, isOffline, setIsOffline, isLoadingNotes, retryConnection } = useNotesStore();
const sharedAdvice = route?.params?.sharedAdvice || null;


  const [searchQuery, setSearchQuery] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);

  const [filterEmotion, setFilterEmotion] = useState('all');
  const [filterDate, setFilterDate] = useState('');

  const filteredNotes = useMemo(() => {
    return notes.filter((item) => {
      const matchesSearch = item.text
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesEmotion =
        filterEmotion === 'all' || item.emotionId === filterEmotion;
      const matchesDate =
        !filterDate.trim() || item.date.includes(filterDate.trim());
      return matchesSearch && matchesEmotion && matchesDate;
    });
  }, [notes, searchQuery, filterEmotion, filterDate]);

  const resetFilters = () => {
    setFilterEmotion('all');
    setFilterDate('');
    setFilterVisible(false);
  };

  if (isOffline) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.centerBox}>
          <Ionicons name="cloud-offline-outline" size={64} color={theme.textMuted} />
          <Text style={[styles.stateTitle, { color: theme.text }]}>
            Нет соединения
          </Text>
          <Text style={[styles.stateDesc, { color: theme.textSecondary }]}>
            Проверьте подключение к интернету и попробуйте снова
          </Text>
          <AppButton
            title="Попробовать снова"
            variant="primary"
            onPress={retryConnection}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isLoadingNotes) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.paddingBox}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Заметки</Text>
          {[1, 2, 3, 4].map((key) => (
            <AppCard key={key} style={styles.skeletonCard}>
              <View
                style={[styles.skeletonCircle, { backgroundColor: theme.skeleton }]}
              />
              <View style={{ flex: 1, gap: 8 }}>
                <View
                  style={[
                    styles.skeletonLine,
                    { width: '40%', backgroundColor: theme.skeleton },
                  ]}
                />
                <View
                  style={[
                    styles.skeletonLine,
                    { width: '85%', backgroundColor: theme.skeleton },
                  ]}
                />
              </View>
            </AppCard>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Заметки</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: theme.card }]}
            onPress={() => setIsOffline(true)}
          >
            <Ionicons name="wifi-outline" size={20} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: theme.card }]}
            onPress={() => setFilterVisible(true)}
          >
            <Ionicons name="options-outline" size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>
      </View>
      {sharedAdvice && (
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 12,
            padding: 12,
            borderRadius: 12,
            backgroundColor: theme.primaryLight,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.primary }}>
              Получено с Главной (API #{sharedAdvice.id}):
            </Text>
            <Text style={{ fontSize: 13, color: theme.text, marginTop: 2 }}>
              {sharedAdvice.text}
            </Text>
          </View>
          <TouchableOpacity onPress={() => navigation.setParams({ sharedAdvice: undefined })}>
            <Ionicons name="close-circle" size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>
      )}
      {notes.length > 0 && (
        <View style={styles.searchContainer}>
          <AppInput
            placeholder="Поиск по заметкам..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            icon={<Ionicons name="search-outline" size={18} color={theme.textMuted} />}
          />
        </View>
      )}

      {notes.length === 0 ? (
        <View style={styles.centerBox}>
          <Ionicons name="document-text-outline" size={64} color={theme.textMuted} />
          <Text style={[styles.stateTitle, { color: theme.text }]}>
            Здесь пока пусто
          </Text>
          <Text style={[styles.stateDesc, { color: theme.textSecondary }]}>
            Добавьте свою первую заметку о настроении за день
          </Text>
          <AppButton
            title="Создать заметку"
            variant="primary"
            onPress={() => navigation.navigate('Главная')}
          />
        </View>
      ) : filteredNotes.length === 0 ? (
        <View style={styles.centerBox}>
          <Text style={[styles.stateTitle, { color: theme.text }]}>
            Ничего не найдено
          </Text>
          <AppButton
            title="Сбросить фильтры"
            variant="secondary"
            onPress={resetFilters}
          />
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const emotion =
              EMOTIONS.find((e) => e.id === item.emotionId) || EMOTIONS[0];
            return (
              <AppCard
                style={styles.noteCard}
                onPress={() => navigation.navigate('NoteDetail', { noteId: item.id })}
              >
                <Image source={emotion.image} style={styles.cardAvatar} />
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <StatusBadge status={item.emotionId} />
                    <Text style={[styles.cardDate, { color: theme.textMuted }]}>
                      {item.date}
                    </Text>
                  </View>
                  <Text
                    style={[styles.cardText, { color: theme.text }]}
                    numberOfLines={2}
                  >
                    {item.text}
                  </Text>
                </View>
              </AppCard>
            );
          }}
        />
      )}

      <AppBottomSheet
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        title="Фильтры"
      >
        <Text style={[styles.filterLabel, { color: theme.textSecondary }]}>
          Эмоция
        </Text>
        <View style={styles.chipsWrap}>
          <TouchableOpacity
            style={[
              styles.chip,
              {
                backgroundColor:
                  filterEmotion === 'all' ? theme.primary : theme.background,
              },
            ]}
            onPress={() => setFilterEmotion('all')}
          >
            <Text
              style={{
                color: filterEmotion === 'all' ? '#FFF' : theme.text,
                fontWeight: '600',
              }}
            >
              Все
            </Text>
          </TouchableOpacity>

          {EMOTIONS.map((em) => (
            <TouchableOpacity
              key={em.id}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    filterEmotion === em.id
                      ? theme.primary
                      : theme.background,
                },
              ]}
              onPress={() => setFilterEmotion(em.id)}
            >
              <Text
                style={{
                  color: filterEmotion === em.id ? '#FFF' : theme.text,
                  fontWeight: '600',
                }}
              >
                {em.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <AppInput
          label="Дата (или месяц/год)"
          placeholder="Например: 12.2026 или 16.12.2026"
          value={filterDate}
          onChangeText={setFilterDate}
        />

        <View style={styles.sheetButtons}>
          <AppButton
            title="Сбросить"
            variant="outline"
            style={{ flex: 1 }}
            onPress={resetFilters}
          />
          <AppButton
            title="Применить"
            variant="primary"
            style={{ flex: 1 }}
            onPress={() => setFilterVisible(false)}
          />
        </View>
      </AppBottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  paddingBox: { padding: 16 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    marginBottom: 12,
  },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: { paddingHorizontal: 16 },
  listContent: { padding: 16, paddingTop: 4, gap: 12 },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardAvatar: { width: 48, height: 48, borderRadius: 24 },
  cardBody: { flex: 1 },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardDate: { fontSize: 12 },
  cardText: { fontSize: 15, lineHeight: 20 },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  stateTitle: { fontSize: 20, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  stateDesc: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  skeletonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  skeletonCircle: { width: 48, height: 48, borderRadius: 24 },
  skeletonLine: { height: 14, borderRadius: 8 },
  filterLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  sheetButtons: { flexDirection: 'row', gap: 12, marginTop: 8 },
});



