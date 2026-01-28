import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Text, Card, Switch, Button, useTheme, TextInput, Dialog, Portal, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StorageService } from '../services/storage';
import { NotificationService } from '../services/notifications';
import { AppSettings } from '../types';
import { useChallenge } from '../context/ChallengeContext';
import { RootStackParamList } from '../navigation/types';

export const SettingsScreen: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>({
    notificationEnabled: true,
    notificationTime: '07:00',
    pinEnabled: false,
  });
  const [pinDialog, setPinDialog] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [endDialog, setEndDialog] = useState(false);
  const { challenge, endChallenge } = useChallenge();
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const loadSettings = useCallback(async () => {
    const saved = await StorageService.getSettings();
    setSettings(saved);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [loadSettings])
  );

  const updateSettings = async (updates: Partial<AppSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await StorageService.saveSettings(newSettings);

    if (updates.notificationEnabled !== undefined || updates.notificationTime !== undefined) {
      if (newSettings.notificationEnabled) {
        const granted = await NotificationService.requestPermissions();
        if (granted) {
          const { hour, minute } = NotificationService.parseTime(newSettings.notificationTime);
          await NotificationService.scheduleDailyReminder(hour, minute);
        }
      } else {
        await NotificationService.cancelAllNotifications();
      }
    }
  };

  const handleSetPin = async () => {
    if (newPin.length === 4) {
      await StorageService.savePinCode(newPin);
      await updateSettings({ pinEnabled: true });
      setPinDialog(false);
      setNewPin('');
    }
  };

  const handleDisablePin = async () => {
    await StorageService.deletePinCode();
    await updateSettings({ pinEnabled: false });
  };

  const handleEndChallenge = async () => {
    await endChallenge(false);
    setEndDialog(false);
    navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
  };

  const handleNewChallenge = () => {
    navigation.navigate('Onboarding');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>Settings</Text>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>Notifications</Text>
            <View style={styles.row}>
              <View style={styles.rowText}>
                <Text variant="bodyLarge">Daily Reminder</Text>
                <Text variant="bodySmall" style={{ color: '#666' }}>Get notified to complete tasks</Text>
              </View>
              <Switch value={settings.notificationEnabled} onValueChange={v => updateSettings({ notificationEnabled: v })} />
            </View>
            {settings.notificationEnabled && (
              <TextInput
                mode="outlined"
                label="Reminder Time"
                value={settings.notificationTime}
                onChangeText={v => updateSettings({ notificationTime: v })}
                placeholder="07:00"
                style={{ marginTop: 12 }}
              />
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>Gallery Security</Text>
            <View style={styles.row}>
              <View style={styles.rowText}>
                <Text variant="bodyLarge">PIN Lock</Text>
                <Text variant="bodySmall" style={{ color: '#666' }}>Protect your progress photos</Text>
              </View>
              <Switch
                value={settings.pinEnabled}
                onValueChange={v => {
                  if (v) setPinDialog(true);
                  else handleDisablePin();
                }}
              />
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>Challenge</Text>
            {challenge ? (
              <>
                <Text variant="bodyMedium" style={{ marginBottom: 12 }}>
                  Current: {challenge.config.mode === 'hard' ? '75 Hard' : 'Custom'} - Day {challenge.currentDay}
                </Text>
                <Button mode="outlined" onPress={() => setEndDialog(true)} textColor={theme.colors.error}>
                  End Challenge
                </Button>
              </>
            ) : (
              <Button mode="contained" onPress={handleNewChallenge}>
                Start New Challenge
              </Button>
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <Portal>
        <Dialog visible={pinDialog} onDismiss={() => setPinDialog(false)}>
          <Dialog.Title>Set PIN</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="4-digit PIN"
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setPinDialog(false)}>Cancel</Button>
            <Button onPress={handleSetPin} disabled={newPin.length !== 4}>Set PIN</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={endDialog} onDismiss={() => setEndDialog(false)}>
          <Dialog.Title>End Challenge?</Dialog.Title>
          <Dialog.Content>
            <Text>This will save your progress to history and end the current challenge. Are you sure?</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEndDialog(false)}>Cancel</Button>
            <Button onPress={handleEndChallenge} textColor={theme.colors.error}>End</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  title: { fontWeight: 'bold', marginBottom: 16 },
  card: { marginBottom: 16 },
  sectionTitle: { marginBottom: 12, fontWeight: 'bold' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowText: { flex: 1 },
});