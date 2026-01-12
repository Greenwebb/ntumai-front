import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Shift {
  id: string;
  date: Date;
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  isRecurring: boolean;
  recurringDays?: number[]; // 0-6 (Sunday-Saturday)
  estimatedEarnings: number;
  actualEarnings?: number;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  notes?: string;
}

interface ShiftTemplate {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  estimatedEarnings: number;
  days: number[];
}

interface ShiftSchedulingState {
  shifts: Shift[];
  templates: ShiftTemplate[];
  isLoading: boolean;
  
  // Actions
  addShift: (shift: Omit<Shift, 'id'>) => Promise<void>;
  updateShift: (id: string, updates: Partial<Shift>) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;
  getShiftsForDate: (date: Date) => Shift[];
  getUpcomingShifts: () => Shift[];
  addTemplate: (template: Omit<ShiftTemplate, 'id'>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  createShiftFromTemplate: (templateId: string, date: Date) => Promise<void>;
  loadShifts: () => Promise<void>;
  calculateWeeklyEarnings: () => number;
}

const SHIFTS_STORAGE_KEY = '@ntumai_shifts';
const TEMPLATES_STORAGE_KEY = '@ntumai_shift_templates';

const DEFAULT_TEMPLATES: ShiftTemplate[] = [
  {
    id: 'morning',
    name: 'Morning Shift',
    startTime: '07:00',
    endTime: '12:00',
    estimatedEarnings: 150,
    days: [1, 2, 3, 4, 5], // Monday-Friday
  },
  {
    id: 'afternoon',
    name: 'Afternoon Shift',
    startTime: '12:00',
    endTime: '17:00',
    estimatedEarnings: 180,
    days: [1, 2, 3, 4, 5],
  },
  {
    id: 'evening',
    name: 'Evening Shift',
    startTime: '17:00',
    endTime: '22:00',
    estimatedEarnings: 220,
    days: [5, 6], // Friday-Saturday
  },
];

export const useShiftSchedulingStore = create<ShiftSchedulingState>((set, get) => ({
  shifts: [],
  templates: DEFAULT_TEMPLATES,
  isLoading: false,

  addShift: async (shiftData) => {
    const newShift: Shift = {
      ...shiftData,
      id: `shift_${Date.now()}`,
      date: new Date(shiftData.date),
    };

    const shifts = [...get().shifts, newShift];
    set({ shifts });

    try {
      await AsyncStorage.setItem(SHIFTS_STORAGE_KEY, JSON.stringify(shifts));
    } catch (error) {
      console.error('Failed to save shift:', error);
    }
  },

  updateShift: async (id, updates) => {
    const shifts = get().shifts.map((shift) =>
      shift.id === id ? { ...shift, ...updates } : shift
    );

    set({ shifts });

    try {
      await AsyncStorage.setItem(SHIFTS_STORAGE_KEY, JSON.stringify(shifts));
    } catch (error) {
      console.error('Failed to update shift:', error);
    }
  },

  deleteShift: async (id) => {
    const shifts = get().shifts.filter((shift) => shift.id !== id);
    set({ shifts });

    try {
      await AsyncStorage.setItem(SHIFTS_STORAGE_KEY, JSON.stringify(shifts));
    } catch (error) {
      console.error('Failed to delete shift:', error);
    }
  },

  getShiftsForDate: (date) => {
    const dateStr = date.toDateString();
    return get().shifts.filter(
      (shift) => new Date(shift.date).toDateString() === dateStr
    );
  },

  getUpcomingShifts: () => {
    const now = new Date();
    return get()
      .shifts.filter((shift) => new Date(shift.date) >= now && shift.status === 'scheduled')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 10);
  },

  addTemplate: async (templateData) => {
    const newTemplate: ShiftTemplate = {
      ...templateData,
      id: `template_${Date.now()}`,
    };

    const templates = [...get().templates, newTemplate];
    set({ templates });

    try {
      await AsyncStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to save template:', error);
    }
  },

  deleteTemplate: async (id) => {
    const templates = get().templates.filter((t) => t.id !== id);
    set({ templates });

    try {
      await AsyncStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to delete template:', error);
    }
  },

  createShiftFromTemplate: async (templateId, date) => {
    const template = get().templates.find((t) => t.id === templateId);
    
    if (!template) {
      console.error('Template not found');
      return;
    }

    await get().addShift({
      date,
      startTime: template.startTime,
      endTime: template.endTime,
      isRecurring: false,
      estimatedEarnings: template.estimatedEarnings,
      status: 'scheduled',
    });
  },

  loadShifts: async () => {
    set({ isLoading: true });

    try {
      const [shiftsData, templatesData] = await Promise.all([
        AsyncStorage.getItem(SHIFTS_STORAGE_KEY),
        AsyncStorage.getItem(TEMPLATES_STORAGE_KEY),
      ]);

      const shifts: Shift[] = shiftsData
        ? JSON.parse(shiftsData, (key, value) => {
            if (key === 'date') {
              return new Date(value);
            }
            return value;
          })
        : [];

      const templates: ShiftTemplate[] = templatesData
        ? JSON.parse(templatesData)
        : DEFAULT_TEMPLATES;

      set({ shifts, templates });
    } catch (error) {
      console.error('Failed to load shifts:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  calculateWeeklyEarnings: () => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return get()
      .shifts.filter((shift) => {
        const shiftDate = new Date(shift.date);
        return shiftDate >= weekStart && shiftDate < weekEnd;
      })
      .reduce((sum, shift) => sum + (shift.actualEarnings || shift.estimatedEarnings), 0);
  },
}));
