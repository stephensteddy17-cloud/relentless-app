import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme, Card } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { useChallenge } from '../context/ChallengeContext';

export const CalendarScreen: React.FC = () => {
  const { challenge, refreshChallenge, getProgress } = useChallenge();
  const theme = useTheme();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      refreshChallenge();
    }, [refreshChallenge])
  );

  const today = new Date().toISOString().split('T')[0];
  const progress = getProgress();

  const getMarkedDates = () => {
    const marked: Record<string, any> = {};
    
    if (!challenge) return marked;

    challenge.days.forEach(day => {
      const isToday = day.date === today;
      marked[day.date] = {
        selected: true,
        selectedColor: isToday
          ? theme.colors.primary
          : day.completed
            ? '#4CAF50'
            : '#F44336',
      };
    });

    return marked;
  };

  const selectedDayData = selectedDate ? challenge?.days.find(d => d.date === selectedDate) : null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineMedium" style={styles.title}>Calendar</Text>

      <Calendar
        markedDates={getMarkedDates()}
        onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
        theme={{
          backgroundColor: theme.colors.background,
          calendarBackground: theme.colors.background,
          textSectionTitleColor: theme.colors.onBackground,
          selectedDayBackgroundColor: theme.colors.primary,
          selectedDayTextColor: '#ffffff',
          todayTextColor: theme.colors.primary,
          dayTextColor: theme.colors.onBackground,
          arrowColor: theme.colors.primary,
          monthTextColor: theme.colors.onBackground,
        }}
        style={styles.calendar}
      />

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.colors.primary }]} />
          <Text variant="bodySmall">Today</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
          <Text variant="bodySmall">Completed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
          <Text variant="bodySmall">Missed</Text>
        </View>
      </View>

      {selectedDayData && (
        <Card style={styles.detailCard}>
          <Card.Content>
            <Text variant="titleMedium">{selectedDate}</Text>
            <Text variant="bodyMedium" style={{ color: selectedDayData.completed ? '#4CAF50' : '#F44336', marginTop: 4 }}>
              {selectedDayData.completed ? '✅ Day Completed' : '❌ Day Incomplete'}
            </Text>
            <Text variant="bodySmall" style={{ marginTop: 8 }}>
              Tasks: {selectedDayData.tasks.filter(t => t.completed).length}/{selectedDayData.tasks.length} completed
            </Text>
          </Card.Content>
        </Card>
      )}

      <Card style={styles.summaryCard}>
        <Card.Content>
          <Text variant="titleMedium">Challenge Summary</Text>
          <Text variant="bodyMedium" style={{ marginTop: 8 }}>
            Day {progress.currentDay} of {progress.totalDays} • {progress.percentage}% complete
          </Text>
        </Card.Content>
      </Card>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontWeight: 'bold', marginBottom: 16 },
  calendar: { borderRadius: 8, elevation: 2 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  detailCard: { marginTop: 16 },
  summaryCard: { marginTop: 16 },
});