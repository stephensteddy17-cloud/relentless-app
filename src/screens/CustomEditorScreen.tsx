import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, TextInput, Card, IconButton, useTheme, Switch } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { ChallengeConfig, DEFAULT_LITE_TASKS, Task } from '../types';
import { COLORS } from '../theme';
import { useChallenge } from '../context/ChallengeContext';
import { StorageService } from '../services/storage';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CustomEditor'>;
};

export const CustomEditorScreen: React.FC<Props> = ({ navigation }) => {
  const [tasks, setTasks] = useState<Omit<Task, 'completed'>[]>(DEFAULT_LITE_TASKS);
  const [totalDays, setTotalDays] = useState('75');
  const [allowContinue, setAllowContinue] = useState(true);
  const [newTask, setNewTask] = useState('');
  const { startChallenge } = useChallenge();
  const theme = useTheme();

  const addTask = () => {
    if (newTask.trim()) {
      setTasks([...tasks, { id: Date.now().toString(), title: newTask.trim() }]);
      setNewTask('');
    }
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleStart = async () => {
    if (tasks.length === 0) return;
    const config: ChallengeConfig = {
      mode: 'lite',
      totalDays: parseInt(totalDays) || 75,
      tasks,
      allowContinueOnMiss: allowContinue,
    };
    await startChallenge(config);
    await StorageService.setOnboardingComplete(true);
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="headlineMedium" style={[styles.title, { color: COLORS.burntOrange }]}>Relentless Lite</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>Same grit, more flexibility</Text>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.label}>Challenge Length</Text>
            <TextInput
              mode="outlined"
              value={totalDays}
              onChangeText={setTotalDays}
              keyboardType="number-pad"
              right={<TextInput.Affix text="days" />}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.switchRow}>
              <View style={styles.switchText}>
                <Text variant="titleMedium">Allow Continue on Miss</Text>
                <Text variant="bodySmall" style={{ color: '#666' }}>Keep going even if you miss a day</Text>
              </View>
              <Switch value={allowContinue} onValueChange={setAllowContinue} />
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.label}>Daily Tasks</Text>
            {tasks.map(task => (
              <View key={task.id} style={styles.taskRow}>
                <Text variant="bodyMedium" style={styles.taskTitle}>{task.title}</Text>
                <IconButton icon="close" size={20} onPress={() => removeTask(task.id)} />
              </View>
            ))}
            <View style={styles.addRow}>
              <TextInput
                mode="outlined"
                placeholder="Add new task"
                value={newTask}
                onChangeText={setNewTask}
                style={styles.addInput}
                onSubmitEditing={addTask}
              />
              <IconButton icon="plus" mode="contained" onPress={addTask} disabled={!newTask.trim()} />
            </View>
          </Card.Content>
        </Card>

        <Button mode="contained" onPress={handleStart} style={styles.button} disabled={tasks.length === 0} buttonColor={COLORS.burntOrange}>
          Start Relentless Lite
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24 },
  title: { marginBottom: 4, fontWeight: 'bold' },
  subtitle: { marginBottom: 24, color: '#666' },
  card: { marginBottom: 16 },
  label: { marginBottom: 12 },
  input: { marginBottom: 8 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchText: { flex: 1 },
  taskRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  taskTitle: { flex: 1 },
  addRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  addInput: { flex: 1, marginRight: 8 },
  button: { marginTop: 24 },
});