import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { Challenge, ChallengeHistory, AppSettings, DayProgress } from '../types';

const KEYS = {
  CURRENT_CHALLENGE: 'current_challenge',
  CHALLENGE_HISTORY: 'challenge_history',
  APP_SETTINGS: 'app_settings',
  PHOTOS: 'photos',
  PIN_CODE: 'pin_code',
  ONBOARDING_COMPLETE: 'onboarding_complete',
};

export const StorageService = {
  async saveChallenge(challenge: Challenge): Promise<void> {
    await AsyncStorage.setItem(KEYS.CURRENT_CHALLENGE, JSON.stringify(challenge));
  },

  async getChallenge(): Promise<Challenge | null> {
    const data = await AsyncStorage.getItem(KEYS.CURRENT_CHALLENGE);
    return data ? JSON.parse(data) : null;
  },

  async clearChallenge(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.CURRENT_CHALLENGE);
  },

  async saveHistory(history: ChallengeHistory[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.CHALLENGE_HISTORY, JSON.stringify(history));
  },

  async getHistory(): Promise<ChallengeHistory[]> {
    const data = await AsyncStorage.getItem(KEYS.CHALLENGE_HISTORY);
    return data ? JSON.parse(data) : [];
  },

  async addToHistory(entry: ChallengeHistory): Promise<void> {
    const history = await this.getHistory();
    history.unshift(entry);
    await this.saveHistory(history);
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    await AsyncStorage.setItem(KEYS.APP_SETTINGS, JSON.stringify(settings));
  },

  async getSettings(): Promise<AppSettings> {
    const data = await AsyncStorage.getItem(KEYS.APP_SETTINGS);
    return data ? JSON.parse(data) : {
      notificationEnabled: true,
      notificationTime: '07:00',
      pinEnabled: false,
    };
  },

  async savePinCode(pin: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(KEYS.PIN_CODE, pin);
    } else {
      await SecureStore.setItemAsync(KEYS.PIN_CODE, pin);
    }
  },

  async getPinCode(): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(KEYS.PIN_CODE);
    }
    return await SecureStore.getItemAsync(KEYS.PIN_CODE);
  },

  async deletePinCode(): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(KEYS.PIN_CODE);
    } else {
      await SecureStore.deleteItemAsync(KEYS.PIN_CODE);
    }
  },

  async savePhotos(photos: { date: string; uri: string }[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.PHOTOS, JSON.stringify(photos));
  },

  async getPhotos(): Promise<{ date: string; uri: string }[]> {
    const data = await AsyncStorage.getItem(KEYS.PHOTOS);
    return data ? JSON.parse(data) : [];
  },

  async addPhoto(photo: { date: string; uri: string }): Promise<void> {
    const photos = await this.getPhotos();
    photos.push(photo);
    await this.savePhotos(photos);
  },

  async setOnboardingComplete(complete: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, JSON.stringify(complete));
  },

  async isOnboardingComplete(): Promise<boolean> {
    const data = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
    return data ? JSON.parse(data) : false;
  },
};