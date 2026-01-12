// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

export type PendingActionType = 'create_order' | 'update_order' | 'send_message' | 'submit_rating' | 'add_favorite';

export interface PendingAction {
  id: string;
  type: PendingActionType;
  data: any;
  timestamp: Date;
  retries: number;
  status: 'pending' | 'syncing' | 'failed' | 'completed';
  error?: string;
}

export interface CachedData {
  orders: any[];
  products: any[];
  vendors: any[];
  lastSync: Date;
}

interface OfflineState {
  isOnline: boolean;
  pendingActions: PendingAction[];
  cachedData: CachedData | null;
  isSyncing: boolean;
  syncProgress: number;
  lastSyncAttempt: Date | null;
}

interface OfflineActions {
  initialize: () => Promise<void>;
  addPendingAction: (type: PendingActionType, data: any) => Promise<void>;
  syncPendingActions: () => Promise<void>;
  clearPendingAction: (id: string) => Promise<void>;
  cacheData: (key: keyof CachedData, data: any) => Promise<void>;
  getCachedData: (key: keyof CachedData) => any;
  clearCache: () => Promise<void>;
}

const STORAGE_KEY_PENDING = 'ntumai_pending_actions';
const STORAGE_KEY_CACHE = 'ntumai_cached_data';
const MAX_RETRIES = 3;

export const useOfflineStore = create<OfflineState & OfflineActions>((set, get) => ({
  isOnline: true,
  pendingActions: [],
  cachedData: null,
  isSyncing: false,
  syncProgress: 0,
  lastSyncAttempt: null,

  initialize: async () => {
    // Load pending actions from storage
    const storedPending = await AsyncStorage.getItem(STORAGE_KEY_PENDING);
    const pendingActions = storedPending
      ? JSON.parse(storedPending).map((action: any) => ({
          ...action,
          timestamp: new Date(action.timestamp),
        }))
      : [];

    // Load cached data from storage
    const storedCache = await AsyncStorage.getItem(STORAGE_KEY_CACHE);
    const cachedData = storedCache
      ? {
          ...JSON.parse(storedCache),
          lastSync: new Date(JSON.parse(storedCache).lastSync),
        }
      : null;

    set({ pendingActions, cachedData });

    // Listen to network status changes
    const unsubscribe = NetInfo.addEventListener(state => {
      const wasOffline = !get().isOnline;
      const isNowOnline = state.isConnected ?? false;

      set({ isOnline: isNowOnline });

      // Auto-sync when coming back online
      if (wasOffline && isNowOnline && get().pendingActions.length > 0) {
        get().syncPendingActions();
      }
    });

    // Get initial network status
    const netInfo = await NetInfo.fetch();
    set({ isOnline: netInfo.isConnected ?? false });

    return unsubscribe;
  },

  addPendingAction: async (type, data) => {
    const newAction: PendingAction = {
      id: `action-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      timestamp: new Date(),
      retries: 0,
      status: 'pending',
    };

    set(state => {
      const updatedActions = [...state.pendingActions, newAction];
      AsyncStorage.setItem(STORAGE_KEY_PENDING, JSON.stringify(updatedActions));
      return { pendingActions: updatedActions };
    });

    // Try to sync immediately if online
    if (get().isOnline) {
      get().syncPendingActions();
    }
  },

  syncPendingActions: async () => {
    const { pendingActions, isOnline, isSyncing } = get();

    if (!isOnline || isSyncing || pendingActions.length === 0) return;

    set({ isSyncing: true, syncProgress: 0, lastSyncAttempt: new Date() });

    const actionsToSync = pendingActions.filter(
      action => action.status === 'pending' && action.retries < MAX_RETRIES
    );

    for (let i = 0; i < actionsToSync.length; i++) {
      const action = actionsToSync[i];

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));

        // Mark as completed
        set(state => {
          const updatedActions = state.pendingActions.map(a =>
            a.id === action.id ? { ...a, status: 'completed' as const } : a
          );
          AsyncStorage.setItem(STORAGE_KEY_PENDING, JSON.stringify(updatedActions));
          return {
            pendingActions: updatedActions,
            syncProgress: ((i + 1) / actionsToSync.length) * 100,
          };
        });

        // Remove completed action after a delay
        setTimeout(() => {
          get().clearPendingAction(action.id);
        }, 2000);
      } catch (error) {
        // Mark as failed and increment retries
        set(state => {
          const updatedActions = state.pendingActions.map(a =>
            a.id === action.id
              ? {
                  ...a,
                  status: 'failed' as const,
                  retries: a.retries + 1,
                  error: error.message,
                }
              : a
          );
          AsyncStorage.setItem(STORAGE_KEY_PENDING, JSON.stringify(updatedActions));
          return { pendingActions: updatedActions };
        });
      }
    }

    set({ isSyncing: false, syncProgress: 100 });

    // Reset progress after a delay
    setTimeout(() => {
      set({ syncProgress: 0 });
    }, 2000);
  },

  clearPendingAction: async (id) => {
    set(state => {
      const updatedActions = state.pendingActions.filter(action => action.id !== id);
      AsyncStorage.setItem(STORAGE_KEY_PENDING, JSON.stringify(updatedActions));
      return { pendingActions: updatedActions };
    });
  },

  cacheData: async (key, data) => {
    set(state => {
      const updatedCache = {
        ...state.cachedData,
        [key]: data,
        lastSync: new Date(),
      };
      AsyncStorage.setItem(STORAGE_KEY_CACHE, JSON.stringify(updatedCache));
      return { cachedData: updatedCache };
    });
  },

  getCachedData: (key) => {
    return get().cachedData?.[key] || [];
  },

  clearCache: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY_CACHE);
    set({ cachedData: null });
  },
}));
