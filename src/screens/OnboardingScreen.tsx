import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, RadioButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { ChallengeMode, DEFAULT_RELENTLESS_TASKS, ChallengeConfig } from '../types';
import { useChallenge } from '../context/ChallengeContext';
import { StorageService } from '../services/storage';
import { COLORS } from '../theme';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;
};

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [mode, setMode] = useState<ChallengeMode>('relentless');
  const { startChallenge } = useChallenge();

  const handleStart = async () => {
    if (mode === 'lite') {
      navigation.navigate('CustomEditor');
    } else {
      const config: ChallengeConfig = {
        mode: 'relentless',
        totalDays: 75,
        tasks: DEFAULT_RELENTLESS_TASKS,
        allowContinueOnMiss: false,
      };
      await startChallenge(config);
      await StorageService.setOnboardingComplete(true);
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="displaySmall" style={styles.title}>
          Relentless
        </Text>
        <Text variant="titleMedium" style={styles.tagline}>
          Growth & Grit
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Structure for your habits, support for your life.
        </Text>

        <Text variant="titleMedium" style={styles.sectionTitle}>Choose your path</Text>

        <Card 
          style={[styles.card, mode === 'relentless' && styles.cardSelected]} 
          onPress={() => setMode('relentless')}
        >
          <Card.Content>
            <View style={styles.cardHeader}>
              <RadioButton 
                value="relentless" 
                status={mode === 'relentless' ? 'checked' : 'unchecked'} 
                onPress={() => setMode('relentless')} 
                color={COLORS.burntOrange}
              />
              <Text variant="titleLarge" style={styles.modeTitle}>🔥 Relentless Mode</Text>
            </View>
            <Text variant="bodyMedium" style={styles.cardDesc}>
              Strict, structured, 75-day challenge inspired by the original "75 Hard."
            </Text>
            <View style={styles.taskList}>
              <Text variant="bodySmall" style={styles.taskItem}>• 2x 45-min workouts (one outdoor)</Text>
              <Text variant="bodySmall" style={styles.taskItem}>• Drink 4 litres of water</Text>
              <Text variant="bodySmall" style={styles.taskItem}>• Strict diet + photo one meal</Text>
              <Text variant="bodySmall" style={styles.taskItem}>• Read 10 pages</Text>
              <Text variant="bodySmall" style={styles.taskItem}>• Take daily progress photo</Text>
            </View>
            <Text variant="labelSmall" style={styles.warning}>
              ⚠️ Miss a core task → restart at Day 1
            </Text>
          </Card.Content>
        </Card>

        <Card 
          style={[styles.card, mode === 'lite' && styles.cardSelected]} 
          onPress={() => setMode('lite')}
        >
          <Card.Content>
            <View style={styles.cardHeader}>
              <RadioButton 
                value="lite" 
                status={mode === 'lite' ? 'checked' : 'unchecked'} 
                onPress={() => setMode('lite')} 
                color={COLORS.burntOrange}
              />
              <Text variant="titleLarge" style={styles.modeTitle}>🌟 Relentless Lite</Text>
            </View>
            <Text variant="bodyMedium" style={styles.cardDesc}>
              Customizable challenges for real life. Same grit, more flexibility.
            </Text>
            <View style={styles.taskList}>
              <Text variant="bodySmall" style={styles.taskItem}>• Add/remove/modify tasks</Text>
              <Text variant="bodySmall" style={styles.taskItem}>• Set custom challenge length</Text>
              <Text variant="bodySmall" style={styles.taskItem}>• Choose: restart or continue on miss</Text>
              <Text variant="bodySmall" style={styles.taskItem}>• Adapt to your season of life</Text>
            </View>
          </Card.Content>
        </Card>

        <Text variant="bodySmall" style={styles.helpText}>
          Pick Relentless Mode for full-intensity discipline, or Relentless Lite to adapt the rules to your season of life.
        </Text>

        <Button 
          mode="contained" 
          onPress={handleStart} 
          style={styles.button} 
          contentStyle={styles.buttonContent}
          buttonColor={COLORS.burntOrange}
        >
          {mode === 'lite' ? 'Customize Challenge' : 'Start Relentless Mode'}
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  content: { padding: 24 },
  title: { textAlign: 'center', marginTop: 24, fontWeight: 'bold', color: COLORS.burntOrange },
  tagline: { textAlign: 'center', color: COLORS.darkGrey, fontWeight: '600', marginTop: 4 },
  subtitle: { textAlign: 'center', marginTop: 8, marginBottom: 32, color: '#666' },
  sectionTitle: { marginBottom: 16, fontWeight: '600' },
  card: { marginBottom: 16, borderWidth: 2, borderColor: 'transparent', backgroundColor: '#fff' },
  cardSelected: { borderColor: COLORS.burntOrange },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  modeTitle: { fontWeight: 'bold' },
  cardDesc: { color: '#666', marginBottom: 12, marginLeft: 40 },
  taskList: { marginLeft: 40, marginBottom: 8 },
  taskItem: { color: '#555', marginBottom: 2 },
  warning: { color: COLORS.burntOrange, marginLeft: 40, fontWeight: '600' },
  helpText: { textAlign: 'center', color: '#888', marginVertical: 16, paddingHorizontal: 8 },
  button: { marginTop: 8 },
  buttonContent: { paddingVertical: 8 },
});
