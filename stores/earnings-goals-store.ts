import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type GoalPeriod = 'daily' | 'weekly' | 'monthly';
export type GoalStatus = 'active' | 'achieved' | 'missed' | 'cancelled';

export interface EarningsGoal {
  id: string;
  period: GoalPeriod;
  targetAmount: number;
  currentAmount: number;
  startDate: Date;
  endDate: Date;
  status: GoalStatus;
  createdAt: Date;
}

interface EarningsGoalsState {
  goals: EarningsGoal[];
  isLoading: boolean;
  
  // Actions
  createGoal: (period: GoalPeriod, targetAmount: number) => Promise<void>;
  updateGoalProgress: (id: string, amount: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  getActiveGoals: () => EarningsGoal[];
  getGoalProgress: (id: string) => number;
  loadGoals: () => Promise<void>;
  checkGoalAchievement: (id: string) => void;
}

const GOALS_STORAGE_KEY = '@ntumai_earnings_goals';

function calculateEndDate(period: GoalPeriod, startDate: Date): Date {
  const endDate = new Date(startDate);
  
  switch (period) {
    case 'daily':
      endDate.setDate(endDate.getDate() + 1);
      break;
    case 'weekly':
      endDate.setDate(endDate.getDate() + 7);
      break;
    case 'monthly':
      endDate.setMonth(endDate.getMonth() + 1);
      break;
  }
  
  return endDate;
}

export const useEarningsGoalsStore = create<EarningsGoalsState>((set, get) => ({
  goals: [],
  isLoading: false,

  createGoal: async (period, targetAmount) => {
    const startDate = new Date();
    const endDate = calculateEndDate(period, startDate);

    const newGoal: EarningsGoal = {
      id: `goal_${Date.now()}`,
      period,
      targetAmount,
      currentAmount: 0,
      startDate,
      endDate,
      status: 'active',
      createdAt: new Date(),
    };

    const goals = [...get().goals, newGoal];
    set({ goals });

    try {
      await AsyncStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
    } catch (error) {
      console.error('Failed to save goal:', error);
    }
  },

  updateGoalProgress: async (id, amount) => {
    const goals = get().goals.map((goal) => {
      if (goal.id === id) {
        const newAmount = goal.currentAmount + amount;
        return {
          ...goal,
          currentAmount: newAmount,
        };
      }
      return goal;
    });

    set({ goals });

    try {
      await AsyncStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
      get().checkGoalAchievement(id);
    } catch (error) {
      console.error('Failed to update goal progress:', error);
    }
  },

  deleteGoal: async (id) => {
    const goals = get().goals.filter((goal) => goal.id !== id);
    set({ goals });

    try {
      await AsyncStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
    } catch (error) {
      console.error('Failed to delete goal:', error);
    }
  },

  getActiveGoals: () => {
    return get().goals.filter((goal) => goal.status === 'active');
  },

  getGoalProgress: (id) => {
    const goal = get().goals.find((g) => g.id === id);
    if (!goal) return 0;
    
    return Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  },

  loadGoals: async () => {
    set({ isLoading: true });

    try {
      const goalsData = await AsyncStorage.getItem(GOALS_STORAGE_KEY);
      
      if (goalsData) {
        const goals: EarningsGoal[] = JSON.parse(goalsData, (key, value) => {
          if (key === 'startDate' || key === 'endDate' || key === 'createdAt') {
            return new Date(value);
          }
          return value;
        });

        // Check for expired goals
        const now = new Date();
        const updatedGoals = goals.map((goal) => {
          if (goal.status === 'active' && new Date(goal.endDate) < now) {
            return {
              ...goal,
              status: goal.currentAmount >= goal.targetAmount ? 'achieved' : 'missed',
            } as EarningsGoal;
          }
          return goal;
        });

        set({ goals: updatedGoals });
        
        if (updatedGoals !== goals) {
          await AsyncStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(updatedGoals));
        }
      }
    } catch (error) {
      console.error('Failed to load goals:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  checkGoalAchievement: (id) => {
    const goal = get().goals.find((g) => g.id === id);
    
    if (!goal || goal.status !== 'active') return;

    if (goal.currentAmount >= goal.targetAmount) {
      const goals = get().goals.map((g) =>
        g.id === id ? { ...g, status: 'achieved' as GoalStatus } : g
      );
      
      set({ goals });
      
      AsyncStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals)).catch(
        console.error
      );
      
      // TODO: Trigger notification
      console.log(`🎉 Goal achieved: ${goal.period} goal of K${goal.targetAmount}`);
    }
  },
}));
