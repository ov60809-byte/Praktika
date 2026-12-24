import React, { useState, useMemo, useEffect } from 'react';
import { useTheme } from '../store/useUserStore';
import { useNotesStore } from '../store/useNotesStore';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import { EMOTIONS } from '../constants/theme';

const MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTH_WORDS = {
  январ: 1,
  феврал: 2,
  март: 3,
  апрел: 4,
  ма: 5,
  июн: 6,
  июл: 7,
  август: 8,
  сентябр: 9,
  октябр: 10,
  ноябр: 11,
  декабр: 12,
};

// Всеядный разбор даты ("17.12.2026", "17/12/26", "17 декабря 2026" и т.д.)
const parseDateParts = (dateStr) => {
  if (!dateStr) return { month: 12, year: 2026 };
  const clean = dateStr.trim().toLowerCase();

  // 1. Если написан месяц словом ("17 декабря 2026")
  let foundMonth = null;
  for (const [key, val] of Object.entries(MONTH_WORDS)) {
    if (clean.includes(key)) {
      foundMonth = val;
      break;
    }
  }
  if (foundMonth) {
    const yearMatch = clean.match(/\b(20\d{2})\b/);
    return {
      month: foundMonth,
      year: yearMatch ? parseInt(yearMatch[1], 10) : 2026,
    };
  }

  // 2. Если дата через точку, слэш или дефис ("17.12.2026", "17/12/2026", "17.12.26")
  const parts = clean.split(/[.\-\/]/).filter(Boolean);
  if (parts.length >= 2) {
    const m = parseInt(parts[1], 10);
    let y = parts.length >= 3 ? parseInt(parts[2], 10) : 2026;
    if (!isNaN(y) && y < 100) y += 2000; // если ввели "26" вместо "2026"
    return {
      month: !isNaN(m) && m >= 1 && m <= 12 ? m : 12,
      year: !isNaN(y) ? y : 2026,
    };
  }

  return { month: 12, year: 2026 };
};

export default function AnalyticsScreen() {
 const { theme } = useTheme();
const notes = useNotesStore((state) => state.notes);


  const [period, setPeriod] = useState('month'); // 'month' | 'year'
  const [selectedMonth, setSelectedMonth] = useState(12);
  const [selectedYear, setSelectedYear] = useState(2026);

  // Автоматически подстраиваем месяц/год под последнюю добавленную заметку
  useEffect(() => {
    if (notes && notes.length > 0) {
      const latest = parseDateParts(notes[0].date);
      setSelectedMonth(latest.month);
      setSelectedYear(latest.year);
    }
  }, [notes?.length]);

  const handlePrev = () => {
    if (period === 'month') {
      if (selectedMonth === 1) {
        setSelectedMonth(12);
        setSelectedYear((y) => y - 1);
      } else {
        setSelectedMonth((m) => m - 1);
      }
    } else {
      setSelectedYear((y) => y - 1);
    }
  };

  const handleNext = () => {
    if (period === 'month') {
      if (selectedMonth === 12) {
        setSelectedMonth(1);
        setSelectedYear((y) => y + 1);
      } else {
        setSelectedMonth((m) => m + 1);
      }
    } else {
      setSelectedYear((y) => y + 1);
    }
  };

  // Фильтрация заметок строго по выбранному месяцу ИЛИ году
  const filteredNotes = useMemo(() => {
    return (notes || []).filter((note) => {
      const { month, year } = parseDateParts(note.date);
      if (period === 'month') {
        return month === selectedMonth && year === selectedYear;
      }
      return year === selectedYear;
    });
  }, [notes, period, selectedMonth, selectedYear]);

  // Подсчет статистики эмоций для диаграммы
  const emotionStats = useMemo(() => {
    const total = filteredNotes.length;
    if (total === 0) return [];

    return EMOTIONS.map((em) => {
      const count = filteredNotes.filter((n) => n.emotionId === em.id).length;
      const percent = Math.round((count / total) * 100);
      return { ...em, count, percent };
    }).filter((item) => item.count > 0);
  }, [filteredNotes]);

  const periodTitle =
    period === 'month'
      ? `${MONTHS[selectedMonth - 1]} ${selectedYear}`
      : `${selectedYear} год`;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Аналитика</Text>

        {/* Переключатель режима: Месяц / Год */}
        <View style={[styles.segmentControl, { backgroundColor: theme.card }]}>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              period === 'month' && { backgroundColor: theme.primary },
            ]}
            onPress={() => setPeriod('month')}
          >
            <Text
              style={[
                styles.segmentText,
                { color: period === 'month' ? '#FFFFFF' : theme.textSecondary },
              ]}
            >
              Месяц
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              period === 'year' && { backgroundColor: theme.primary },
            ]}
            onPress={() => setPeriod('year')}
          >
            <Text
              style={[
                styles.segmentText,
                { color: period === 'year' ? '#FFFFFF' : theme.textSecondary },
              ]}
            >
              Год
            </Text>
          </TouchableOpacity>
        </View>

        {/* Переключатель конкретного месяца или года (< Декабрь 2026 >) */}
        <View style={[styles.navigatorBox, { backgroundColor: theme.card }]}>
          <TouchableOpacity onPress={handlePrev} style={styles.navArrow}>
            <Ionicons name="chevron-back" size={22} color={theme.primary} />
          </TouchableOpacity>

          <Text style={[styles.navTitle, { color: theme.text }]}>
            {periodTitle}
          </Text>

          <TouchableOpacity onPress={handleNext} style={styles.navArrow}>
            <Ionicons name="chevron-forward" size={22} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {filteredNotes.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
            <Ionicons name="stats-chart-outline" size={44} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              За {period === 'month' ? 'этот месяц' : 'этот год'} записей нет
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Добавь заметку за {periodTitle.toLowerCase()} или переключи период стрелочками сверху
            </Text>
          </View>
        ) : (
          <>
            {/* Блок 1: Динамика настроения */}
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                Динамика настроения ({periodTitle})
              </Text>

              <View style={styles.chartArea}>
                {[...filteredNotes]
                  .reverse()
                  .slice(-7)
                  .map((note) => {
                    const em =
                      EMOTIONS.find((e) => e.id === note.emotionId) || EMOTIONS[0];
                    const barHeight = (em.score / 5) * 110;
                    return (
                      <View key={note.id} style={styles.barColumn}>
                        <Image source={em.image} style={styles.miniEmotion} />
                        <View
                          style={[
                            styles.barFill,
                            { height: barHeight, backgroundColor: em.color },
                          ]}
                        />
                        <Text
                          style={[styles.barDate, { color: theme.textSecondary }]}
                          numberOfLines={1}
                        >
                          {note.date.slice(0, 5)}
                        </Text>
                      </View>
                    );
                  })}
              </View>
            </View>

            {/* Блок 2: Распределение эмоций */}
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                Распределение эмоций (всего: {filteredNotes.length})
              </Text>

              <View style={styles.stackedBar}>
                {emotionStats.map((stat) => (
                  <View
                    key={stat.id}
                    style={{
                      flex: stat.count,
                      backgroundColor: stat.color,
                      height: '100%',
                    }}
                  />
                ))}
              </View>

              <View style={styles.legendList}>
                {emotionStats.map((stat) => (
                  <View key={stat.id} style={styles.legendRow}>
                    <View style={styles.legendLeft}>
                      <View
                        style={[styles.colorDot, { backgroundColor: stat.color }]}
                      />
                      <Image source={stat.image} style={styles.legendImg} />
                      <Text style={[styles.legendLabel, { color: theme.text }]}>
                        {stat.label}
                      </Text>
                    </View>
                    <Text
                      style={[styles.legendPercent, { color: theme.textSecondary }]}
                    >
                      {stat.percent}% ({stat.count})
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  headerTitle: { fontSize: 28, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  segmentControl: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentText: { fontSize: 14, fontWeight: '700' },
  navigatorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  navArrow: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  chartArea: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 160,
    paddingTop: 12,
  },
  barColumn: { alignItems: 'center', width: 38 },
  miniEmotion: { width: 22, height: 22, borderRadius: 11, marginBottom: 6 },
  barFill: { width: 16, borderRadius: 8, minHeight: 12 },
  barDate: { fontSize: 11, marginTop: 6 },
  stackedBar: {
    flexDirection: 'row',
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  legendList: { gap: 12 },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  legendImg: { width: 24, height: 24, borderRadius: 12 },
  legendLabel: { fontSize: 15, fontWeight: '500' },
  legendPercent: { fontSize: 14, fontWeight: '700' },
});
