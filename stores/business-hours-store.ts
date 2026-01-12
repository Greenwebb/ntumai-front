import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DayHours {
  day: number; // 0-6 (Sunday-Saturday)
  isOpen: boolean;
  openTime: string; // HH:MM format
  closeTime: string; // HH:MM format;
}

export interface Holiday {
  id: string;
  name: string;
  date: Date;
  isRecurring: boolean; // e.g., Christmas every year
}

interface BusinessHoursState {
  hours: DayHours[];
  holidays: Holiday[];
  autoOffline: boolean; // Automatically go offline outside business hours
  isLoading: boolean;
  
  // Actions
  updateDayHours: (day: number, hours: Partial<DayHours>) => Promise<void>;
  addHoliday: (holiday: Omit<Holiday, 'id'>) => Promise<void>;
  deleteHoliday: (id: string) => Promise<void>;
  setAutoOffline: (enabled: boolean) => Promise<void>;
  loadBusinessHours: () => Promise<void>;
  isCurrentlyOpen: () => boolean;
  getNextOpenTime: () => Date | null;
}

const BUSINESS_HOURS_STORAGE_KEY = '@ntumai_business_hours';
const HOLIDAYS_STORAGE_KEY = '@ntumai_holidays';
const AUTO_OFFLINE_STORAGE_KEY = '@ntumai_auto_offline';

const DEFAULT_HOURS: DayHours[] = [
  { day: 0, isOpen: false, openTime: '09:00', closeTime: '17:00' }, // Sunday
  { day: 1, isOpen: true, openTime: '08:00', closeTime: '20:00' }, // Monday
  { day: 2, isOpen: true, openTime: '08:00', closeTime: '20:00' }, // Tuesday
  { day: 3, isOpen: true, openTime: '08:00', closeTime: '20:00' }, // Wednesday
  { day: 4, isOpen: true, openTime: '08:00', closeTime: '20:00' }, // Thursday
  { day: 5, isOpen: true, openTime: '08:00', closeTime: '22:00' }, // Friday
  { day: 6, isOpen: true, openTime: '09:00', closeTime: '22:00' }, // Saturday
];

export const useBusinessHoursStore = create<BusinessHoursState>((set, get) => ({
  hours: DEFAULT_HOURS,
  holidays: [],
  autoOffline: false,
  isLoading: false,

  updateDayHours: async (day, hoursUpdate) => {
    const hours = get().hours.map((h) =>
      h.day === day ? { ...h, ...hoursUpdate } : h
    );

    set({ hours });

    try {
      await AsyncStorage.setItem(BUSINESS_HOURS_STORAGE_KEY, JSON.stringify(hours));
    } catch (error) {
      console.error('Failed to save business hours:', error);
    }
  },

  addHoliday: async (holidayData) => {
    const newHoliday: Holiday = {
      ...holidayData,
      id: `holiday_${Date.now()}`,
      date: new Date(holidayData.date),
    };

    const holidays = [...get().holidays, newHoliday];
    set({ holidays });

    try {
      await AsyncStorage.setItem(HOLIDAYS_STORAGE_KEY, JSON.stringify(holidays));
    } catch (error) {
      console.error('Failed to save holiday:', error);
    }
  },

  deleteHoliday: async (id) => {
    const holidays = get().holidays.filter((h) => h.id !== id);
    set({ holidays });

    try {
      await AsyncStorage.setItem(HOLIDAYS_STORAGE_KEY, JSON.stringify(holidays));
    } catch (error) {
      console.error('Failed to delete holiday:', error);
    }
  },

  setAutoOffline: async (enabled) => {
    set({ autoOffline: enabled });

    try {
      await AsyncStorage.setItem(AUTO_OFFLINE_STORAGE_KEY, JSON.stringify(enabled));
    } catch (error) {
      console.error('Failed to save auto-offline setting:', error);
    }
  },

  loadBusinessHours: async () => {
    set({ isLoading: true });

    try {
      const [hoursData, holidaysData, autoOfflineData] = await Promise.all([
        AsyncStorage.getItem(BUSINESS_HOURS_STORAGE_KEY),
        AsyncStorage.getItem(HOLIDAYS_STORAGE_KEY),
        AsyncStorage.getItem(AUTO_OFFLINE_STORAGE_KEY),
      ]);

      const hours: DayHours[] = hoursData
        ? JSON.parse(hoursData)
        : DEFAULT_HOURS;

      const holidays: Holiday[] = holidaysData
        ? JSON.parse(holidaysData, (key, value) => {
            if (key === 'date') {
              return new Date(value);
            }
            return value;
          })
        : [];

      const autoOffline: boolean = autoOfflineData
        ? JSON.parse(autoOfflineData)
        : false;

      set({ hours, holidays, autoOffline });
    } catch (error) {
      console.error('Failed to load business hours:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  isCurrentlyOpen: () => {
    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Check if today is a holiday
    const todayStr = now.toDateString();
    const isHoliday = get().holidays.some((holiday) => {
      const holidayDate = new Date(holiday.date);
      return holidayDate.toDateString() === todayStr;
    });

    if (isHoliday) {
      return false;
    }

    // Check day hours
    const dayHours = get().hours.find((h) => h.day === currentDay);
    
    if (!dayHours || !dayHours.isOpen) {
      return false;
    }

    return currentTime >= dayHours.openTime && currentTime <= dayHours.closeTime;
  },

  getNextOpenTime: () => {
    const now = new Date();
    const currentDay = now.getDay();

    // Check remaining days in the week
    for (let i = 0; i < 7; i++) {
      const checkDay = (currentDay + i) % 7;
      const dayHours = get().hours.find((h) => h.day === checkDay);

      if (dayHours && dayHours.isOpen) {
        const nextOpen = new Date(now);
        nextOpen.setDate(now.getDate() + i);
        
        const [hours, minutes] = dayHours.openTime.split(':').map(Number);
        nextOpen.setHours(hours, minutes, 0, 0);

        if (nextOpen > now) {
          return nextOpen;
        }
      }
    }

    return null;
  },
}));
