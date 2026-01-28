import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Challenge, ChallengeConfig, ChallengeHistory, Task, DayProgress, ChallengeMode, DEFAULT_RELENTLESS_TASKS } from '../types';
import { StorageService } from '../services/storage';

interface ChallengeContextType {
  challenge: Challenge | null;
  loading: boolean;
  startChallenge: (config: ChallengeConfig) => Promise<void>;
  toggleTask: (taskId: string) => Promise<{ dayCompleted: boolean; challengeFailed: boolean }>;
  addPhoto: (uri: string) => Promise<void>;
  addMentorTask: (title: string, description?: string) => Promise<void>;
  restartChallenge: () => Promise<void>;
  endChallenge: (completed: boolean) => Promise<void>;
  getProgress: () => { currentDay: number; totalDays: number; streak: number; percentage: number };
  getStruggles: () => { missedTasks: { taskTitle: string; count: number }[]; incompleteDays: number };
  refreshChallenge: () => Promise<void>;
}

const ChallengeContext = createContext<ChallengeContextType | undefined>(undefined);

export const ChallengeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);

  const loadChallenge = useCallback(async () => {
    const saved = await StorageService.getChallenge();
    if (saved && saved.active) {
      const today = new Date().toISOString().split('T')[0];
      const lastDay = saved.days[saved.days.length - 1];
      
      if (lastDay && lastDay.date !== today) {
        // Check if yesterday was completed (for relentless mode)
        if (saved.config.mode === 'relentless' && !lastDay.completed && saved.currentDay > 1) {
          setChallenge(saved);
        } else {
          const newDay: DayProgress = {
            date: today,
            tasks: saved.config.tasks.map(t => ({ ...t, completed: false })),
            completed: false,
          };
          const updatedChallenge = {
            ...saved,
            currentDay: saved.currentDay + 1,
            days: [...saved.days, newDay],
          };
          await StorageService.saveChallenge(updatedChallenge);
          setChallenge(updatedChallenge);
        }
      } else {
        setChallenge(saved);
      }
    } else {
      setChallenge(saved);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  const startChallenge = async (config: ChallengeConfig) => {
    const today = new Date().toISOString().split('T')[0];
    const newChallenge: Challenge = {
      id: Date.now().toString(),
      config,
      startDate: today,
      currentDay: 1,
      days: [{
        date: today,
        tasks: config.tasks.map(t => ({ ...t, completed: false })),
        completed: false,
      }],
      active: true,
    };
    await StorageService.saveChallenge(newChallenge);
    setChallenge(newChallenge);
  };

  const toggleTask = async (taskId: string): Promise<{ dayCompleted: boolean; challengeFailed: boolean }> => {
    if (!challenge) return { dayCompleted: false, challengeFailed: false };

    const today = new Date().toISOString().split('T')[0];
    const updatedDays = challenge.days.map(day => {
      if (day.date === today) {
        const updatedTasks = day.tasks.map(task =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        );
        const allCompleted = updatedTasks.every(t => t.completed);
        return { ...day, tasks: updatedTasks, completed: allCompleted };
      }
      return day;
    });

    const todayProgress = updatedDays.find(d => d.date === today);
    const updatedChallenge = { ...challenge, days: updatedDays };
    
    await StorageService.saveChallenge(updatedChallenge);
    setChallenge(updatedChallenge);

    return {
      dayCompleted: todayProgress?.completed || false,
      challengeFailed: false,
    };
  };

  const addMentorTask = async (title: string, description?: string) => {
    if (!challenge) return;

    const today = new Date().toISOString().split('T')[0];
    const newTask: Task = {
      id: `mentor_${Date.now()}`,
      title,
      description,
      completed: false,
      fromMentor: true,
    };

    const updatedDays = challenge.days.map(day => {
      if (day.date === today) {
        return { ...day, tasks: [...day.tasks, newTask] };
      }
      return day;
    });

    const updatedChallenge = { ...challenge, days: updatedDays };
    await StorageService.saveChallenge(updatedChallenge);
    setChallenge(updatedChallenge);
  };

  const addPhoto = async (uri: string) => {
    const today = new Date().toISOString().split('T')[0];
    await StorageService.addPhoto({ date: today, uri });
    
    if (challenge) {
      const updatedDays = challenge.days.map(day =>
        day.date === today ? { ...day, photoUri: uri } : day
      );
      const updatedChallenge = { ...challenge, days: updatedDays };
      await StorageService.saveChallenge(updatedChallenge);
      setChallenge(updatedChallenge);
    }
  };

  const restartChallenge = async () => {
    if (!challenge) return;
    
    const historyEntry: ChallengeHistory = {
      id: challenge.id,
      mode: challenge.config.mode,
      startDate: challenge.startDate,
      endDate: new Date().toISOString().split('T')[0],
      totalDays: challenge.config.totalDays,
      completedDays: challenge.days.filter(d => d.completed).length,
      completedSuccessfully: false,
    };
    await StorageService.addToHistory(historyEntry);
    await startChallenge(challenge.config);
  };

  const endChallenge = async (completed: boolean) => {
    if (!challenge) return;
    
    const historyEntry: ChallengeHistory = {
      id: challenge.id,
      mode: challenge.config.mode,
      startDate: challenge.startDate,
      endDate: new Date().toISOString().split('T')[0],
      totalDays: challenge.config.totalDays,
      completedDays: challenge.days.filter(d => d.completed).length,
      completedSuccessfully: completed,
    };
    await StorageService.addToHistory(historyEntry);
    await StorageService.clearChallenge();
    setChallenge(null);
  };

  const getProgress = () => {
    if (!challenge) return { currentDay: 0, totalDays: 75, streak: 0, percentage: 0 };
    
    const completedDays = challenge.days.filter(d => d.completed).length;
    let streak = 0;
    for (let i = challenge.days.length - 1; i >= 0; i--) {
      if (challenge.days[i].completed) streak++;
      else break;
    }
    
    return {
      currentDay: challenge.currentDay,
      totalDays: challenge.config.totalDays,
      streak,
      percentage: Math.round((completedDays / challenge.config.totalDays) * 100),
    };
  };

  const getStruggles = () => {
    if (!challenge) return { missedTasks: [], incompleteDays: 0 };

    const taskMissCount: Record<string, { title: string; count: number }> = {};
    let incompleteDays = 0;

    challenge.days.forEach(day => {
      if (!day.completed) incompleteDays++;
      day.tasks.forEach(task => {
        if (!task.completed && !task.fromMentor) {
          if (!taskMissCount[task.id]) {
            taskMissCount[task.id] = { title: task.title, count: 0 };
          }
          taskMissCount[task.id].count++;
        }
      });
    });

    const missedTasks = Object.values(taskMissCount)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    return { missedTasks, incompleteDays };
  };

  const refreshChallenge = async () => {
    await loadChallenge();
  };

  return (
    <ChallengeContext.Provider value={{
      challenge,
      loading,
      startChallenge,
      toggleTask,
      addPhoto,
      addMentorTask,
      restartChallenge,
      endChallenge,
      getProgress,
      getStruggles,
      refreshChallenge,
    }}>
      {children}
    </ChallengeContext.Provider>
  );
};

export const useChallenge = () => {
  const context = useContext(ChallengeContext);
  if (!context) throw new Error('useChallenge must be used within ChallengeProvider');
  return context;
};
