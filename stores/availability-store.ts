import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AvailabilityStatus = 'online' | 'busy' | 'offline';

interface AvailabilitySession {
  startTime: Date;
  endTime?: Date;
  status: AvailabilityStatus;
  duration?: number; // in minutes
}

interface AvailabilityState {
  status: AvailabilityStatus;
  currentSession: AvailabilitySession | null;
  sessions: AvailabilitySession[];
  totalOnlineTime: number; // in minutes
  isLoading: boolean;
  
  // Actions
  setStatus: (status: AvailabilityStatus) => Promise<void>;
  startSession: () => void;
  endSession: () => void;
  loadAvailability: () => Promise<void>;
  getTodayOnlineTime: () => number;
}

const AVAILABILITY_STORAGE_KEY = '@ntumai_availability_status';
const SESSIONS_STORAGE_KEY = '@ntumai_availability_sessions';

export const useAvailabilityStore = create<AvailabilityState>((set, get) => ({
  status: 'offline',
  currentSession: null,
  sessions: [],
  totalOnlineTime: 0,
  isLoading: false,

  setStatus: async (status: AvailabilityStatus) => {
    const { currentSession } = get();
    
    set({ isLoading: true });
    
    try {
      await AsyncStorage.setItem(AVAILABILITY_STORAGE_KEY, status);
      set({ status });

      // Start a new session if going online
      if (status === 'online' && !currentSession) {
        get().startSession();
      }
      
      // End the current session if going offline
      if (status === 'offline' && currentSession) {
        get().endSession();
      }
    } catch (error) {
      console.error('Failed to set availability status:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  startSession: () => {
    const newSession: AvailabilitySession = {
      startTime: new Date(),
      status: 'online',
    };
    
    set({ currentSession: newSession });
  },

  endSession: () => {
    const { currentSession, sessions } = get();
    
    if (!currentSession) return;

    const endTime = new Date();
    const duration = Math.floor(
      (endTime.getTime() - currentSession.startTime.getTime()) / 60000
    );

    const completedSession: AvailabilitySession = {
      ...currentSession,
      endTime,
      duration,
    };

    const newSessions = [completedSession, ...sessions].slice(0, 50); // Keep last 50 sessions
    
    set({
      currentSession: null,
      sessions: newSessions,
      totalOnlineTime: get().totalOnlineTime + duration,
    });

    // Persist sessions
    AsyncStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(newSessions)).catch(
      console.error
    );
  },

  loadAvailability: async () => {
    set({ isLoading: true });
    
    try {
      const [storedStatus, storedSessions] = await Promise.all([
        AsyncStorage.getItem(AVAILABILITY_STORAGE_KEY),
        AsyncStorage.getItem(SESSIONS_STORAGE_KEY),
      ]);

      const status = (storedStatus as AvailabilityStatus) || 'offline';
      const sessions: AvailabilitySession[] = storedSessions
        ? JSON.parse(storedSessions, (key, value) => {
            if (key === 'startTime' || key === 'endTime') {
              return value ? new Date(value) : undefined;
            }
            return value;
          })
        : [];

      const totalOnlineTime = sessions.reduce(
        (sum, session) => sum + (session.duration || 0),
        0
      );

      set({ status, sessions, totalOnlineTime });
    } catch (error) {
      console.error('Failed to load availability:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  getTodayOnlineTime: () => {
    const { sessions } = get();
    const today = new Date().toDateString();
    
    return sessions
      .filter((session) => new Date(session.startTime).toDateString() === today)
      .reduce((sum, session) => sum + (session.duration || 0), 0);
  },
}));
