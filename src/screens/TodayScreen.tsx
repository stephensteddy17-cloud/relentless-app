import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Image, Platform } from 'react-native';
import { Text, Card, Checkbox, Button, useTheme, Snackbar, Dialog, Portal } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useChallenge } from '../context/ChallengeContext';
import { ProgressCircle } from '../components/ProgressCircle';
import { COLORS } from '../theme';

export const TodayScreen: React.FC = () => {
  const { challenge, toggleTask, addPhoto, getProgress, restartChallenge, refreshChallenge } = useChallenge();
  const [snackbar, setSnackbar] = useState({ visible: false, message: '' });
  const [restartDialog, setRestartDialog] = useState(false);
  const theme = useTheme();

  useFocusEffect(
    useCallback(() => {
      refreshChallenge();
    }, [refreshChallenge])
  );

  const progress = getProgress();
  const today = new Date().toISOString().split('T')[0];
  const todayProgress = challenge?.days.find(d => d.date === today);

  const handleToggle = async (taskId: string) => {
    try {
      const result = await toggleTask(taskId);
      if (result.dayCompleted) {
        setSnackbar({ visible: true, message: '🎉 Day completed! Keep crushing it!' });
      }
    } catch (error) {
      console.error('Toggle error:', error);
    }
  };

  const handlePhoto = async () => {
    if (Platform.OS === 'web') {
      setSnackbar({ visible: true, message: 'Camera not available on web. Use the mobile app!' });
      return;
    }
    
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [3, 4],
      });
      if (!result.canceled && result.assets[0]) {
        await addPhoto(result.assets[0].uri);
        setSnackbar({ visible: true, message: 'Photo saved!' });
      }
    } catch (error) {
      console.error('Photo error:', error);
      setSnackbar({ visible: true, message: 'Failed to take photo' });
    }
  };

  const handleRestart = async () => {
    await restartChallenge();
    setRestartDialog(false);
    setSnackbar({ visible: true, message: 'Challenge restarted. You got this! 💪' });
  };

  if (!challenge) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.emptyContainer}>
          <Text variant="headlineSmall">No active challenge</Text>
          <Text variant="bodyMedium" style={{ color: '#666', marginTop: 8 }}>Start a new challenge from Settings</Text>
        </View>
      </SafeAreaView>
    );
  }

  const checkIfMissedYesterday = () => {
    if (challenge.config.mode !== 'hard' || challenge.days.length < 2) return false;
    const yesterday = challenge.days[challenge.days.length - 2];
    return yesterday && !yesterday.completed;
  };

  const missedYesterday = checkIfMissedYesterday();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text variant="headlineMedium" style={{ fontWeight: 'bold' }}>Day {progress.currentDay}</Text>
            <Text variant="bodyMedium" style={{ color: '#666' }}>
              {challenge.config.mode === 'hard' ? '75 Hard' : 'Custom'} Challenge
            </Text>
          </View>
          <ProgressCircle percentage={progress.percentage} size={80} strokeWidth={8} />
        </View>

        {missedYesterday && challenge.config.mode === 'hard' && (
          <Card style={[styles.warningCard, { backgroundColor: theme.colors.errorContainer }]}>
            <Card.Content>
              <Text variant="titleMedium" style={{ color: theme.colors.error }}>⚠️ Yesterday Incomplete</Text>
              <Text variant="bodyMedium" style={{ marginTop: 4 }}>In 75 Hard mode, you must restart when missing a day.</Text>
              <Button mode="contained" onPress={() => setRestartDialog(true)} style={{ marginTop: 12 }} buttonColor={theme.colors.error}>
                Restart Challenge
              </Button>
            </Card.Content>
          </Card>
        )}

        <View style={styles.stats}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: theme.colors.primary }}>{progress.streak}</Text>
              <Text variant="labelSmall">🔥 Streak</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="headlineSmall" style={{ fontWeight: 'bold', color: theme.colors.primary }}>{progress.currentDay}/{progress.totalDays}</Text>
              <Text variant="labelSmall">📅 Progress</Text>
            </Card.Content>
          </Card>
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>Today's Tasks</Text>

        {todayProgress?.tasks.map(task => (
          <Card key={task.id} style={styles.taskCard} onPress={() => handleToggle(task.id)}>
            <Card.Content style={styles.taskContent}>
              <Checkbox 
                status={task.completed ? 'checked' : 'unchecked'} 
                onPress={() => handleToggle(task.id)} 
              />
              <View style={styles.taskText}>
                <Text variant="bodyLarge" style={[task.completed && styles.completedText]}>{task.title}</Text>
                {task.description && <Text variant="bodySmall" style={{ color: '#666' }}>{task.description}</Text>}
              </View>
            </Card.Content>
          </Card>
        ))}

        {Platform.OS !== 'web' && (
          <Button mode="outlined" icon="camera" onPress={handlePhoto} style={styles.photoButton}>
            Take Progress Photo
          </Button>
        )}

        {todayProgress?.photoUri && (
          <Image source={{ uri: todayProgress.photoUri }} style={styles.photoPreview} />
        )}
      </ScrollView>

      <Snackbar visible={snackbar.visible} onDismiss={() => setSnackbar({ ...snackbar, visible: false })} duration={2000}>
        {snackbar.message}
      </Snackbar>

      <Portal>
        <Dialog visible={restartDialog} onDismiss={() => setRestartDialog(false)}>
          <Dialog.Title>Restart Challenge?</Dialog.Title>
          <Dialog.Content>
            <Text>Don't give up! Every champion was once a contender who refused to quit. Let's start fresh!</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setRestartDialog(false)}>Cancel</Button>
            <Button onPress={handleRestart}>Restart</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  warningCard: { marginBottom: 16 },
  stats: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: { flex: 1 },
  statContent: { alignItems: 'center' },
  sectionTitle: { marginBottom: 12, fontWeight: 'bold' },
  taskCard: { marginBottom: 8 },
  taskContent: { flexDirection: 'row', alignItems: 'center' },
  taskText: { flex: 1, marginLeft: 8 },
  completedText: { textDecorationLine: 'line-through', color: '#999' },
  photoButton: { marginTop: 16 },
  photoPreview: { width: '100%', height: 200, borderRadius: 8, marginTop: 16 },
});