import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Text, Card, useTheme, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { StorageService } from '../services/storage';
import { ChallengeHistory } from '../types';

export const HistoryScreen: React.FC = () => {
  const [history, setHistory] = useState<ChallengeHistory[]>([]);
  const theme = useTheme();

  useFocusEffect(
    useCallback(() => {
      StorageService.getHistory().then(setHistory);
    }, [])
  );

  const renderItem = ({ item }: { item: ChallengeHistory }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>
            {item.mode === 'hard' ? '🔥 75 Hard' : '🌟 Custom'}
          </Text>
          <Chip
            mode="flat"
            style={{ backgroundColor: item.completedSuccessfully ? '#E8F5E9' : '#FFEBEE' }}
            textStyle={{ color: item.completedSuccessfully ? '#4CAF50' : '#F44336' }}
          >
            {item.completedSuccessfully ? 'Completed' : 'Incomplete'}
          </Chip>
        </View>
        <Text variant="bodyMedium" style={styles.dates}>
          {item.startDate} → {item.endDate}
        </Text>
        <View style={styles.stats}>
          <Text variant="bodySmall">📅 {item.completedDays}/{item.totalDays} days completed</Text>
          <Text variant="bodySmall">📊 {Math.round((item.completedDays / item.totalDays) * 100)}% success rate</Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineMedium" style={styles.title}>Challenge History</Text>

      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge" style={{ color: '#666' }}>No history yet</Text>
          <Text variant="bodyMedium" style={{ color: '#999', marginTop: 4 }}>Complete or restart challenges to see history</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontWeight: 'bold', padding: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dates: { color: '#666', marginTop: 8 },
  stats: { marginTop: 12, gap: 4 },
});