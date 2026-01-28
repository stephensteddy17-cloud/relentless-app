import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    return finalStatus === 'granted';
  },

  async scheduleDailyReminder(hour: number, minute: number): Promise<string | null> {
    if (Platform.OS === 'web') return null;
    
    await this.cancelAllNotifications();
    
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: '💪 75 Day Challenge',
        body: "Time to crush today's tasks! You've got this!",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    
    return identifier;
  },

  async cancelAllNotifications(): Promise<void> {
    if (Platform.OS === 'web') return;
    await Notifications.cancelAllScheduledNotificationsAsync();
  },

  parseTime(timeString: string): { hour: number; minute: number } {
    const [hour, minute] = timeString.split(':').map(Number);
    return { hour, minute };
  },
};