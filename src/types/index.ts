export type ChallengeMode = 'relentless' | 'lite';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  fromMentor?: boolean; // Task added by AI Mentor
}

export interface DayProgress {
  date: string; // YYYY-MM-DD
  tasks: Task[];
  completed: boolean;
  photoUri?: string;
}

export interface ChallengeConfig {
  mode: ChallengeMode;
  totalDays: number;
  tasks: Omit<Task, 'completed'>[];
  allowContinueOnMiss: boolean;
}

export interface Challenge {
  id: string;
  config: ChallengeConfig;
  startDate: string;
  currentDay: number;
  days: DayProgress[];
  active: boolean;
  endDate?: string;
  completedSuccessfully?: boolean;
}

export interface ChallengeHistory {
  id: string;
  mode: ChallengeMode;
  startDate: string;
  endDate: string;
  totalDays: number;
  completedDays: number;
  completedSuccessfully: boolean;
}

export interface AppSettings {
  notificationEnabled: boolean;
  notificationTime: string; // HH:MM
  pinEnabled: boolean;
  pinCode?: string;
}

// User profile for mentor personalization
export interface UserProfile {
  goals: string[];
  commonTopics: string[];
  moodEntries: { date: string; mood: string; note?: string }[];
  mentorInsights: string[]; // Key insights the mentor has learned
}

export const DEFAULT_RELENTLESS_TASKS: Omit<Task, 'completed'>[] = [
  { id: '1', title: 'Workout 1 (45 min, outdoor)', description: 'First workout of the day, must be outdoors' },
  { id: '2', title: 'Workout 2 (45 min)', description: 'Second workout of the day' },
  { id: '3', title: 'Drink 4 litres of water', description: 'Stay hydrated throughout the day' },
  { id: '4', title: 'Follow strict diet', description: 'No alcohol, no cheat meals' },
  { id: '5', title: 'Photo one meal', description: 'Take a photo of one meal you eat today' },
  { id: '6', title: 'Read 10 pages', description: 'Non-fiction or self-improvement book' },
  { id: '7', title: 'Take progress photo', description: 'Daily progress photo' },
];

export const DEFAULT_LITE_TASKS: Omit<Task, 'completed'>[] = [
  { id: '1', title: 'Exercise', description: 'Any form of exercise' },
  { id: '2', title: 'Drink water', description: 'Stay hydrated' },
  { id: '3', title: 'Healthy eating', description: 'Follow your nutrition plan' },
];
