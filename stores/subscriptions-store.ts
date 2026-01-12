// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type SubscriptionFrequency = 'weekly' | 'biweekly' | 'monthly';
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled' | 'expired';

export interface SubscriptionPlan {
  id: string;
  vendorId: string;
  vendorName: string;
  name: string;
  description: string;
  items: {
    name: string;
    quantity: number;
  }[];
  frequency: SubscriptionFrequency;
  price: number;
  discountPercent: number; // Discount compared to regular orders
  deliveryDay?: string; // e.g., "Monday", "1st of month"
  imageUrl?: string;
}

export interface CustomerSubscription {
  id: string;
  planId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  startDate: Date;
  nextDeliveryDate: Date;
  lastDeliveryDate?: Date;
  deliveryAddress: string;
  totalDeliveries: number;
  pausedUntil?: Date;
  cancelledAt?: Date;
  totalSaved: number; // Total amount saved through subscription
}

interface SubscriptionsState {
  availablePlans: SubscriptionPlan[];
  mySubscriptions: CustomerSubscription[];
  isLoading: boolean;
  error: string | null;
}

interface SubscriptionsActions {
  loadAvailablePlans: () => Promise<void>;
  loadMySubscriptions: () => Promise<void>;
  subscribe: (planId: string, deliveryAddress: string, startDate: Date) => Promise<void>;
  pauseSubscription: (subscriptionId: string, pauseUntil: Date) => Promise<void>;
  resumeSubscription: (subscriptionId: string) => Promise<void>;
  cancelSubscription: (subscriptionId: string) => Promise<void>;
  updateDeliveryAddress: (subscriptionId: string, newAddress: string) => Promise<void>;
  getNextDeliveryDate: (frequency: SubscriptionFrequency, startDate: Date) => Date;
}

const STORAGE_KEY_SUBSCRIPTIONS = 'ntumai_subscriptions';

const MOCK_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan-001',
    vendorId: 'vendor-001',
    vendorName: 'Fresh Farms Market',
    name: 'Weekly Fresh Box',
    description: 'Fresh vegetables and fruits delivered every week',
    items: [
      { name: 'Tomatoes', quantity: 2 },
      { name: 'Onions', quantity: 1 },
      { name: 'Cabbage', quantity: 1 },
      { name: 'Seasonal Fruits', quantity: 1 },
    ],
    frequency: 'weekly',
    price: 150,
    discountPercent: 15,
    deliveryDay: 'Monday',
  },
  {
    id: 'plan-002',
    vendorId: 'vendor-002',
    vendorName: 'Zambia Foods',
    name: 'Monthly Staples Pack',
    description: 'Essential groceries delivered monthly',
    items: [
      { name: 'Mealie Meal (25kg)', quantity: 1 },
      { name: 'Cooking Oil (5L)', quantity: 1 },
      { name: 'Rice (10kg)', quantity: 1 },
      { name: 'Sugar (2kg)', quantity: 1 },
    ],
    frequency: 'monthly',
    price: 550,
    discountPercent: 20,
    deliveryDay: '1st of month',
  },
  {
    id: 'plan-003',
    vendorId: 'vendor-003',
    vendorName: 'Mama Kitchen',
    name: 'Biweekly Meal Prep',
    description: 'Ready-to-eat meals delivered every two weeks',
    items: [
      { name: 'Nshima Meals (10 packs)', quantity: 1 },
      { name: 'Relish Variety Pack', quantity: 1 },
      { name: 'Soup (5 containers)', quantity: 1 },
    ],
    frequency: 'biweekly',
    price: 280,
    discountPercent: 12,
    deliveryDay: 'Wednesday',
  },
];

const MOCK_SUBSCRIPTIONS: CustomerSubscription[] = [
  {
    id: 'sub-001',
    planId: 'plan-001',
    plan: MOCK_PLANS[0],
    status: 'active',
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    nextDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    lastDeliveryDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    deliveryAddress: '123 Kabulonga Road, Lusaka',
    totalDeliveries: 4,
    totalSaved: 105,
  },
];

export const useSubscriptionsStore = create<SubscriptionsState & SubscriptionsActions>((set, get) => ({
  availablePlans: [],
  mySubscriptions: [],
  isLoading: false,
  error: null,

  loadAvailablePlans: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      set({ availablePlans: MOCK_PLANS, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load subscription plans', isLoading: false });
    }
  },

  loadMySubscriptions: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const stored = await AsyncStorage.getItem(STORAGE_KEY_SUBSCRIPTIONS);
      const subscriptions = stored
        ? JSON.parse(stored).map((sub: any) => ({
            ...sub,
            startDate: new Date(sub.startDate),
            nextDeliveryDate: new Date(sub.nextDeliveryDate),
            lastDeliveryDate: sub.lastDeliveryDate ? new Date(sub.lastDeliveryDate) : undefined,
            pausedUntil: sub.pausedUntil ? new Date(sub.pausedUntil) : undefined,
            cancelledAt: sub.cancelledAt ? new Date(sub.cancelledAt) : undefined,
          }))
        : MOCK_SUBSCRIPTIONS;

      set({ mySubscriptions: subscriptions, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load subscriptions', isLoading: false });
    }
  },

  subscribe: async (planId, deliveryAddress, startDate) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const plan = get().availablePlans.find(p => p.id === planId);
      if (!plan) throw new Error('Plan not found');

      const nextDeliveryDate = get().getNextDeliveryDate(plan.frequency, startDate);

      const newSubscription: CustomerSubscription = {
        id: `sub-${Date.now()}`,
        planId,
        plan,
        status: 'active',
        startDate,
        nextDeliveryDate,
        deliveryAddress,
        totalDeliveries: 0,
        totalSaved: 0,
      };

      set(state => {
        const updated = [newSubscription, ...state.mySubscriptions];
        AsyncStorage.setItem(STORAGE_KEY_SUBSCRIPTIONS, JSON.stringify(updated));
        return { mySubscriptions: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: error.message || 'Failed to subscribe', isLoading: false });
      throw error;
    }
  },

  pauseSubscription: async (subscriptionId, pauseUntil) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updated = state.mySubscriptions.map(sub =>
          sub.id === subscriptionId
            ? { ...sub, status: 'paused' as SubscriptionStatus, pausedUntil }
            : sub
        );
        AsyncStorage.setItem(STORAGE_KEY_SUBSCRIPTIONS, JSON.stringify(updated));
        return { mySubscriptions: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to pause subscription', isLoading: false });
      throw error;
    }
  },

  resumeSubscription: async (subscriptionId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updated = state.mySubscriptions.map(sub =>
          sub.id === subscriptionId
            ? { ...sub, status: 'active' as SubscriptionStatus, pausedUntil: undefined }
            : sub
        );
        AsyncStorage.setItem(STORAGE_KEY_SUBSCRIPTIONS, JSON.stringify(updated));
        return { mySubscriptions: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to resume subscription', isLoading: false });
      throw error;
    }
  },

  cancelSubscription: async (subscriptionId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updated = state.mySubscriptions.map(sub =>
          sub.id === subscriptionId
            ? { ...sub, status: 'cancelled' as SubscriptionStatus, cancelledAt: new Date() }
            : sub
        );
        AsyncStorage.setItem(STORAGE_KEY_SUBSCRIPTIONS, JSON.stringify(updated));
        return { mySubscriptions: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to cancel subscription', isLoading: false });
      throw error;
    }
  },

  updateDeliveryAddress: async (subscriptionId, newAddress) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updated = state.mySubscriptions.map(sub =>
          sub.id === subscriptionId
            ? { ...sub, deliveryAddress: newAddress }
            : sub
        );
        AsyncStorage.setItem(STORAGE_KEY_SUBSCRIPTIONS, JSON.stringify(updated));
        return { mySubscriptions: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to update address', isLoading: false });
      throw error;
    }
  },

  getNextDeliveryDate: (frequency, startDate) => {
    const date = new Date(startDate);
    const now = new Date();

    switch (frequency) {
      case 'weekly':
        // Add 7 days
        while (date <= now) {
          date.setDate(date.getDate() + 7);
        }
        break;
      case 'biweekly':
        // Add 14 days
        while (date <= now) {
          date.setDate(date.getDate() + 14);
        }
        break;
      case 'monthly':
        // Add 1 month
        while (date <= now) {
          date.setMonth(date.getMonth() + 1);
        }
        break;
    }

    return date;
  },
}));
