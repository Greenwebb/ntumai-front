// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type BundleStatus = 'open' | 'ready' | 'in_transit' | 'delivered' | 'cancelled';

export interface BundleParticipant {
  id: string;
  name: string;
  phoneNumber: string;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  hasPaid: boolean;
  joinedAt: Date;
}

export interface OrderBundle {
  id: string;
  creatorId: string;
  creatorName: string;
  deliveryArea: string;
  deliveryAddress: string;
  deliveryDate: Date;
  status: BundleStatus;
  participants: BundleParticipant[];
  maxParticipants: number;
  deliveryFee: number;
  deliveryFeePerPerson: number;
  totalSavings: number; // Total saved by all participants
  createdAt: Date;
  expiresAt: Date;
}

interface BundlingState {
  myBundles: OrderBundle[];
  availableBundles: OrderBundle[];
  isLoading: boolean;
  error: string | null;
}

interface BundlingActions {
  loadMyBundles: () => Promise<void>;
  loadAvailableBundles: (area: string) => Promise<void>;
  createBundle: (
    deliveryArea: string,
    deliveryAddress: string,
    deliveryDate: Date,
    maxParticipants: number,
    creatorItems: BundleParticipant['items']
  ) => Promise<OrderBundle>;
  joinBundle: (
    bundleId: string,
    participantName: string,
    phoneNumber: string,
    items: BundleParticipant['items']
  ) => Promise<void>;
  leaveBundle: (bundleId: string, participantId: string) => Promise<void>;
  markAsPaid: (bundleId: string, participantId: string) => Promise<void>;
  cancelBundle: (bundleId: string) => Promise<void>;
  calculateSavings: (normalDeliveryFee: number, participants: number) => number;
}

const STORAGE_KEY_BUNDLES = 'ntumai_bundles';
const NORMAL_DELIVERY_FEE = 50; // Standard delivery fee without bundling

const MOCK_BUNDLES: OrderBundle[] = [
  {
    id: 'bundle-001',
    creatorId: 'user-001',
    creatorName: 'John Mwale',
    deliveryArea: 'Kabulonga',
    deliveryAddress: '123 Kabulonga Road',
    deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    status: 'open',
    participants: [
      {
        id: 'part-001',
        name: 'John Mwale',
        phoneNumber: '+260977123456',
        items: [
          { name: 'Groceries', quantity: 1, price: 150 },
        ],
        totalAmount: 150,
        hasPaid: true,
        joinedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      },
      {
        id: 'part-002',
        name: 'Mary Banda',
        phoneNumber: '+260966234567',
        items: [
          { name: 'Vegetables', quantity: 1, price: 80 },
        ],
        totalAmount: 80,
        hasPaid: true,
        joinedAt: new Date(Date.now() - 30 * 60 * 1000),
      },
    ],
    maxParticipants: 5,
    deliveryFee: 50,
    deliveryFeePerPerson: 10,
    totalSavings: 80,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
];

export const useBundlingStore = create<BundlingState & BundlingActions>((set, get) => ({
  myBundles: [],
  availableBundles: [],
  isLoading: false,
  error: null,

  loadMyBundles: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const stored = await AsyncStorage.getItem(STORAGE_KEY_BUNDLES);
      const bundles = stored
        ? JSON.parse(stored).map((bundle: any) => ({
            ...bundle,
            deliveryDate: new Date(bundle.deliveryDate),
            createdAt: new Date(bundle.createdAt),
            expiresAt: new Date(bundle.expiresAt),
            participants: bundle.participants.map((p: any) => ({
              ...p,
              joinedAt: new Date(p.joinedAt),
            })),
          }))
        : MOCK_BUNDLES;

      set({ myBundles: bundles, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load bundles', isLoading: false });
    }
  },

  loadAvailableBundles: async (area) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      // Filter bundles by area and status
      const filtered = MOCK_BUNDLES.filter(
        bundle =>
          bundle.deliveryArea.toLowerCase().includes(area.toLowerCase()) &&
          bundle.status === 'open' &&
          bundle.participants.length < bundle.maxParticipants
      );

      set({ availableBundles: filtered, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load available bundles', isLoading: false });
    }
  },

  createBundle: async (deliveryArea, deliveryAddress, deliveryDate, maxParticipants, creatorItems) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const deliveryFee = NORMAL_DELIVERY_FEE;
      const deliveryFeePerPerson = Math.ceil(deliveryFee / maxParticipants);

      const creatorTotal = creatorItems.reduce((sum, item) => sum + item.price, 0);

      const newBundle: OrderBundle = {
        id: `bundle-${Date.now()}`,
        creatorId: 'current-user-id',
        creatorName: 'Current User',
        deliveryArea,
        deliveryAddress,
        deliveryDate,
        status: 'open',
        participants: [
          {
            id: `part-${Date.now()}`,
            name: 'Current User',
            phoneNumber: '+260977000000',
            items: creatorItems,
            totalAmount: creatorTotal,
            hasPaid: false,
            joinedAt: new Date(),
          },
        ],
        maxParticipants,
        deliveryFee,
        deliveryFeePerPerson,
        totalSavings: 0,
        createdAt: new Date(),
        expiresAt: new Date(deliveryDate.getTime() - 2 * 60 * 60 * 1000), // 2 hours before delivery
      };

      set(state => {
        const updated = [newBundle, ...state.myBundles];
        AsyncStorage.setItem(STORAGE_KEY_BUNDLES, JSON.stringify(updated));
        return { myBundles: updated, isLoading: false };
      });

      return newBundle;
    } catch (error) {
      set({ error: 'Failed to create bundle', isLoading: false });
      throw error;
    }
  },

  joinBundle: async (bundleId, participantName, phoneNumber, items) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      const totalAmount = items.reduce((sum, item) => sum + item.price, 0);

      const newParticipant: BundleParticipant = {
        id: `part-${Date.now()}`,
        name: participantName,
        phoneNumber,
        items,
        totalAmount,
        hasPaid: false,
        joinedAt: new Date(),
      };

      set(state => {
        const updated = state.myBundles.map(bundle => {
          if (bundle.id !== bundleId) return bundle;

          const newParticipants = [...bundle.participants, newParticipant];
          const newFeePerPerson = Math.ceil(bundle.deliveryFee / newParticipants.length);
          const savings = get().calculateSavings(NORMAL_DELIVERY_FEE, newParticipants.length);

          return {
            ...bundle,
            participants: newParticipants,
            deliveryFeePerPerson: newFeePerPerson,
            totalSavings: savings * newParticipants.length,
          };
        });

        AsyncStorage.setItem(STORAGE_KEY_BUNDLES, JSON.stringify(updated));
        return { myBundles: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to join bundle', isLoading: false });
      throw error;
    }
  },

  leaveBundle: async (bundleId, participantId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updated = state.myBundles.map(bundle => {
          if (bundle.id !== bundleId) return bundle;

          const newParticipants = bundle.participants.filter(p => p.id !== participantId);

          // If no participants left, cancel the bundle
          if (newParticipants.length === 0) {
            return { ...bundle, status: 'cancelled' as BundleStatus };
          }

          const newFeePerPerson = Math.ceil(bundle.deliveryFee / newParticipants.length);
          const savings = get().calculateSavings(NORMAL_DELIVERY_FEE, newParticipants.length);

          return {
            ...bundle,
            participants: newParticipants,
            deliveryFeePerPerson: newFeePerPerson,
            totalSavings: savings * newParticipants.length,
          };
        });

        AsyncStorage.setItem(STORAGE_KEY_BUNDLES, JSON.stringify(updated));
        return { myBundles: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to leave bundle', isLoading: false });
      throw error;
    }
  },

  markAsPaid: async (bundleId, participantId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updated = state.myBundles.map(bundle => {
          if (bundle.id !== bundleId) return bundle;

          const newParticipants = bundle.participants.map(p =>
            p.id === participantId ? { ...p, hasPaid: true } : p
          );

          // Check if all participants have paid
          const allPaid = newParticipants.every(p => p.hasPaid);
          const newStatus = allPaid ? ('ready' as BundleStatus) : bundle.status;

          return {
            ...bundle,
            participants: newParticipants,
            status: newStatus,
          };
        });

        AsyncStorage.setItem(STORAGE_KEY_BUNDLES, JSON.stringify(updated));
        return { myBundles: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to mark as paid', isLoading: false });
      throw error;
    }
  },

  cancelBundle: async (bundleId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updated = state.myBundles.map(bundle =>
          bundle.id === bundleId
            ? { ...bundle, status: 'cancelled' as BundleStatus }
            : bundle
        );

        AsyncStorage.setItem(STORAGE_KEY_BUNDLES, JSON.stringify(updated));
        return { myBundles: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to cancel bundle', isLoading: false });
      throw error;
    }
  },

  calculateSavings: (normalDeliveryFee, participants) => {
    if (participants <= 1) return 0;
    const bundledFee = Math.ceil(normalDeliveryFee / participants);
    return normalDeliveryFee - bundledFee;
  },
}));
