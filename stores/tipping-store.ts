// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TipPreset = 10 | 15 | 20 | 'custom';

export interface TipHistory {
  id: string;
  orderId: string;
  taskerName: string;
  amount: number;
  percentage: number;
  orderTotal: number;
  date: Date;
}

export interface TipPreferences {
  defaultPreset: TipPreset;
  customAmount: number;
  alwaysTip: boolean;
  favoriteTaskers: string[]; // tasker IDs
}

interface TippingState {
  tipHistory: TipHistory[];
  preferences: TipPreferences;
  selectedTip: { preset: TipPreset; amount: number } | null;
  isLoading: boolean;
  error: string | null;
}

interface TippingActions {
  loadTipHistory: () => Promise<void>;
  addTip: (orderId: string, taskerName: string, amount: number, orderTotal: number) => Promise<void>;
  setSelectedTip: (preset: TipPreset, amount: number) => void;
  clearSelectedTip: () => void;
  updatePreferences: (preferences: Partial<TipPreferences>) => Promise<void>;
  getTotalTipsGiven: () => number;
  getAverageTipPercentage: () => number;
  addFavoriteTasker: (taskerId: string) => Promise<void>;
  removeFavoriteTasker: (taskerId: string) => Promise<void>;
}

const STORAGE_KEY_TIP_HISTORY = 'ntumai_tip_history';
const STORAGE_KEY_TIP_PREFERENCES = 'ntumai_tip_preferences';

const DEFAULT_PREFERENCES: TipPreferences = {
  defaultPreset: 15,
  customAmount: 0,
  alwaysTip: false,
  favoriteTaskers: [],
};

const MOCK_TIP_HISTORY: TipHistory[] = [
  {
    id: 'tip-1',
    orderId: 'ORD-101',
    taskerName: 'Peter Banda',
    amount: 15,
    percentage: 15,
    orderTotal: 100,
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'tip-2',
    orderId: 'ORD-098',
    taskerName: 'Mary Phiri',
    amount: 10,
    percentage: 10,
    orderTotal: 100,
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'tip-3',
    orderId: 'ORD-095',
    taskerName: 'John Mwale',
    amount: 20,
    percentage: 20,
    orderTotal: 100,
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'tip-4',
    orderId: 'ORD-092',
    taskerName: 'Sarah Tembo',
    amount: 12,
    percentage: 15,
    orderTotal: 80,
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'tip-5',
    orderId: 'ORD-089',
    taskerName: 'Peter Banda',
    amount: 15,
    percentage: 15,
    orderTotal: 100,
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
];

export const useTippingStore = create<TippingState & TippingActions>((set, get) => ({
  tipHistory: [],
  preferences: DEFAULT_PREFERENCES,
  selectedTip: null,
  isLoading: false,
  error: null,

  loadTipHistory: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const storedHistory = await AsyncStorage.getItem(STORAGE_KEY_TIP_HISTORY);
      const tipHistory = storedHistory
        ? JSON.parse(storedHistory).map((tip: any) => ({
            ...tip,
            date: new Date(tip.date),
          }))
        : MOCK_TIP_HISTORY;

      const storedPreferences = await AsyncStorage.getItem(STORAGE_KEY_TIP_PREFERENCES);
      const preferences = storedPreferences
        ? JSON.parse(storedPreferences)
        : DEFAULT_PREFERENCES;

      set({ tipHistory, preferences, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load tip history', isLoading: false });
    }
  },

  addTip: async (orderId, taskerName, amount, orderTotal) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const newTip: TipHistory = {
        id: `tip-${Date.now()}`,
        orderId,
        taskerName,
        amount,
        percentage: (amount / orderTotal) * 100,
        orderTotal,
        date: new Date(),
      };

      set(state => {
        const updatedHistory = [newTip, ...state.tipHistory];
        AsyncStorage.setItem(STORAGE_KEY_TIP_HISTORY, JSON.stringify(updatedHistory));
        return { tipHistory: updatedHistory, isLoading: false, selectedTip: null };
      });
    } catch (error) {
      set({ error: 'Failed to add tip', isLoading: false });
      throw error;
    }
  },

  setSelectedTip: (preset, amount) => {
    set({ selectedTip: { preset, amount } });
  },

  clearSelectedTip: () => {
    set({ selectedTip: null });
  },

  updatePreferences: async (newPreferences) => {
    try {
      set(state => {
        const updatedPreferences = { ...state.preferences, ...newPreferences };
        AsyncStorage.setItem(STORAGE_KEY_TIP_PREFERENCES, JSON.stringify(updatedPreferences));
        return { preferences: updatedPreferences };
      });
    } catch (error) {
      console.error('Failed to update tip preferences:', error);
    }
  },

  getTotalTipsGiven: () => {
    return get().tipHistory.reduce((sum, tip) => sum + tip.amount, 0);
  },

  getAverageTipPercentage: () => {
    const { tipHistory } = get();
    if (tipHistory.length === 0) return 0;
    const totalPercentage = tipHistory.reduce((sum, tip) => sum + tip.percentage, 0);
    return totalPercentage / tipHistory.length;
  },

  addFavoriteTasker: async (taskerId) => {
    try {
      set(state => {
        const updatedFavorites = [...state.preferences.favoriteTaskers, taskerId];
        const updatedPreferences = { ...state.preferences, favoriteTaskers: updatedFavorites };
        AsyncStorage.setItem(STORAGE_KEY_TIP_PREFERENCES, JSON.stringify(updatedPreferences));
        return { preferences: updatedPreferences };
      });
    } catch (error) {
      console.error('Failed to add favorite tasker:', error);
    }
  },

  removeFavoriteTasker: async (taskerId) => {
    try {
      set(state => {
        const updatedFavorites = state.preferences.favoriteTaskers.filter(id => id !== taskerId);
        const updatedPreferences = { ...state.preferences, favoriteTaskers: updatedFavorites };
        AsyncStorage.setItem(STORAGE_KEY_TIP_PREFERENCES, JSON.stringify(updatedPreferences));
        return { preferences: updatedPreferences };
      });
    } catch (error) {
      console.error('Failed to remove favorite tasker:', error);
    }
  },
}));
