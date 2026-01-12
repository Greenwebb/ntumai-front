// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ScheduledOrder {
  id: string;
  orderType: 'delivery' | 'marketplace';
  scheduledDate: Date;
  scheduledTime: string;
  recurring: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly';
  recurringDays?: number[]; // 0-6 for Sunday-Saturday
  items: any[]; // Order items
  pickupAddress?: string;
  deliveryAddress: string;
  totalAmount: number;
  status: 'scheduled' | 'processing' | 'completed' | 'cancelled';
  createdAt: Date;
  notes?: string;
}

interface ScheduledOrdersState {
  scheduledOrders: ScheduledOrder[];
  isLoading: boolean;
  error: string | null;
}

interface ScheduledOrdersActions {
  loadScheduledOrders: () => Promise<void>;
  createScheduledOrder: (order: Omit<ScheduledOrder, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  updateScheduledOrder: (orderId: string, updates: Partial<ScheduledOrder>) => Promise<void>;
  cancelScheduledOrder: (orderId: string) => Promise<void>;
  getUpcomingOrders: () => ScheduledOrder[];
  getPastOrders: () => ScheduledOrder[];
}

const STORAGE_KEY = 'ntumai_scheduled_orders';

// Mock scheduled orders
const MOCK_SCHEDULED_ORDERS: ScheduledOrder[] = [
  {
    id: 'sched-001',
    orderType: 'marketplace',
    scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    scheduledTime: '12:00',
    recurring: false,
    items: [
      { id: 'prod-001', name: 'Nshima with Chicken', quantity: 2, price: 65 },
    ],
    deliveryAddress: 'Plot 123, Kabulonga, Lusaka',
    totalAmount: 145,
    status: 'scheduled',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    notes: 'Please call when you arrive',
  },
  {
    id: 'sched-002',
    orderType: 'delivery',
    scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
    scheduledTime: '18:00',
    recurring: true,
    recurringFrequency: 'weekly',
    recurringDays: [1, 3, 5], // Monday, Wednesday, Friday
    items: [],
    pickupAddress: 'Mama Tina Kitchen, Woodlands',
    deliveryAddress: 'Plot 456, Chelstone, Lusaka',
    totalAmount: 80,
    status: 'scheduled',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    notes: 'Weekly meal delivery',
  },
  {
    id: 'sched-003',
    orderType: 'marketplace',
    scheduledDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    scheduledTime: '14:00',
    recurring: false,
    items: [
      { id: 'prod-002', name: 'Beef Stew', quantity: 1, price: 55 },
    ],
    deliveryAddress: 'Plot 789, Roma, Lusaka',
    totalAmount: 70,
    status: 'completed',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
];

export const useScheduledOrdersStore = create<ScheduledOrdersState & ScheduledOrdersActions>((set, get) => ({
  scheduledOrders: [],
  isLoading: false,
  error: null,

  loadScheduledOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Load from storage or use mock data
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const orders = stored ? JSON.parse(stored) : MOCK_SCHEDULED_ORDERS;
      
      // Convert date strings back to Date objects
      const parsedOrders = orders.map((order: any) => ({
        ...order,
        scheduledDate: new Date(order.scheduledDate),
        createdAt: new Date(order.createdAt),
      }));
      
      set({ scheduledOrders: parsedOrders, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load scheduled orders', isLoading: false });
    }
  },

  createScheduledOrder: async (order) => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newOrder: ScheduledOrder = {
        ...order,
        id: `sched-${Date.now()}`,
        status: 'scheduled',
        createdAt: new Date(),
      };
      
      set(state => {
        const updatedOrders = [...state.scheduledOrders, newOrder];
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));
        return { scheduledOrders: updatedOrders, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to create scheduled order', isLoading: false });
    }
  },

  updateScheduledOrder: async (orderId, updates) => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      set(state => {
        const updatedOrders = state.scheduledOrders.map(order =>
          order.id === orderId ? { ...order, ...updates } : order
        );
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));
        return { scheduledOrders: updatedOrders, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to update scheduled order', isLoading: false });
    }
  },

  cancelScheduledOrder: async (orderId) => {
    await get().updateScheduledOrder(orderId, { status: 'cancelled' });
  },

  getUpcomingOrders: () => {
    const now = new Date();
    return get().scheduledOrders.filter(
      order => order.status === 'scheduled' && new Date(order.scheduledDate) >= now
    ).sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
  },

  getPastOrders: () => {
    const now = new Date();
    return get().scheduledOrders.filter(
      order => order.status === 'completed' || 
              order.status === 'cancelled' || 
              (order.status === 'scheduled' && new Date(order.scheduledDate) < now)
    ).sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());
  },
}));
