// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FavoriteItem {
  id: string;
  productId: string;
  productName: string;
  vendorId: string;
  vendorName: string;
  price: number;
  imageUrl?: string;
  addedAt: Date;
}

export interface FavoriteOrder {
  id: string;
  orderId: string;
  orderType: 'delivery' | 'marketplace';
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  vendorId?: string;
  vendorName?: string;
  deliveryAddress?: string;
  addedAt: Date;
  lastOrderedAt?: Date;
  orderCount: number;
}

interface FavoritesState {
  favoriteItems: FavoriteItem[];
  favoriteOrders: FavoriteOrder[];
  isLoading: boolean;
  error: string | null;
}

interface FavoritesActions {
  loadFavorites: () => Promise<void>;
  addFavoriteItem: (item: Omit<FavoriteItem, 'id' | 'addedAt'>) => Promise<void>;
  removeFavoriteItem: (itemId: string) => Promise<void>;
  isFavoriteItem: (productId: string) => boolean;
  addFavoriteOrder: (order: Omit<FavoriteOrder, 'id' | 'addedAt' | 'orderCount'>) => Promise<void>;
  removeFavoriteOrder: (orderId: string) => Promise<void>;
  isFavoriteOrder: (orderId: string) => boolean;
  reorder: (favoriteOrderId: string) => Promise<void>;
  clearFavorites: () => Promise<void>;
}

const STORAGE_KEY_ITEMS = 'ntumai_favorite_items';
const STORAGE_KEY_ORDERS = 'ntumai_favorite_orders';

const MOCK_FAVORITE_ITEMS: FavoriteItem[] = [
  {
    id: 'fav-item-001',
    productId: 'prod-001',
    productName: 'Fresh Tomatoes (1kg)',
    vendorId: 'vendor-001',
    vendorName: 'Fresh Farms Market',
    price: 25,
    addedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'fav-item-002',
    productId: 'prod-002',
    productName: 'Nshima Pack (5kg)',
    vendorId: 'vendor-002',
    vendorName: 'Zambia Foods',
    price: 85,
    addedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
];

const MOCK_FAVORITE_ORDERS: FavoriteOrder[] = [
  {
    id: 'fav-order-001',
    orderId: 'ORD-101',
    orderType: 'marketplace',
    items: [
      { name: 'Fresh Tomatoes', quantity: 2, price: 50 },
      { name: 'Onions', quantity: 1, price: 15 },
    ],
    totalAmount: 65,
    vendorId: 'vendor-001',
    vendorName: 'Fresh Farms Market',
    deliveryAddress: '123 Kabulonga Road',
    addedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    lastOrderedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    orderCount: 5,
  },
  {
    id: 'fav-order-002',
    orderId: 'ORD-102',
    orderType: 'delivery',
    items: [
      { name: 'Pick up documents', quantity: 1, price: 30 },
    ],
    totalAmount: 30,
    deliveryAddress: 'Woodlands Office Park',
    addedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    lastOrderedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    orderCount: 3,
  },
];

export const useFavoritesStore = create<FavoritesState & FavoritesActions>((set, get) => ({
  favoriteItems: [],
  favoriteOrders: [],
  isLoading: false,
  error: null,

  loadFavorites: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const storedItems = await AsyncStorage.getItem(STORAGE_KEY_ITEMS);
      const items = storedItems
        ? JSON.parse(storedItems).map((item: any) => ({
            ...item,
            addedAt: new Date(item.addedAt),
          }))
        : MOCK_FAVORITE_ITEMS;

      const storedOrders = await AsyncStorage.getItem(STORAGE_KEY_ORDERS);
      const orders = storedOrders
        ? JSON.parse(storedOrders).map((order: any) => ({
            ...order,
            addedAt: new Date(order.addedAt),
            lastOrderedAt: order.lastOrderedAt ? new Date(order.lastOrderedAt) : undefined,
          }))
        : MOCK_FAVORITE_ORDERS;

      set({
        favoriteItems: items,
        favoriteOrders: orders,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to load favorites', isLoading: false });
    }
  },

  addFavoriteItem: async (item) => {
    const { favoriteItems } = get();
    
    // Check if already favorited
    if (favoriteItems.some(f => f.productId === item.productId)) {
      return;
    }

    const newItem: FavoriteItem = {
      ...item,
      id: `fav-item-${Date.now()}`,
      addedAt: new Date(),
    };

    set(state => {
      const updated = [newItem, ...state.favoriteItems];
      AsyncStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(updated));
      return { favoriteItems: updated };
    });
  },

  removeFavoriteItem: async (itemId) => {
    set(state => {
      const updated = state.favoriteItems.filter(item => item.id !== itemId);
      AsyncStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(updated));
      return { favoriteItems: updated };
    });
  },

  isFavoriteItem: (productId) => {
    return get().favoriteItems.some(item => item.productId === productId);
  },

  addFavoriteOrder: async (order) => {
    const { favoriteOrders } = get();
    
    // Check if order already favorited
    const existing = favoriteOrders.find(f => f.orderId === order.orderId);
    if (existing) {
      // Update order count and last ordered date
      set(state => {
        const updated = state.favoriteOrders.map(f =>
          f.orderId === order.orderId
            ? { ...f, lastOrderedAt: new Date(), orderCount: f.orderCount + 1 }
            : f
        );
        AsyncStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
        return { favoriteOrders: updated };
      });
      return;
    }

    const newOrder: FavoriteOrder = {
      ...order,
      id: `fav-order-${Date.now()}`,
      addedAt: new Date(),
      orderCount: 1,
    };

    set(state => {
      const updated = [newOrder, ...state.favoriteOrders];
      AsyncStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
      return { favoriteOrders: updated };
    });
  },

  removeFavoriteOrder: async (orderId) => {
    set(state => {
      const updated = state.favoriteOrders.filter(order => order.id !== orderId);
      AsyncStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
      return { favoriteOrders: updated };
    });
  },

  isFavoriteOrder: (orderId) => {
    return get().favoriteOrders.some(order => order.orderId === orderId);
  },

  reorder: async (favoriteOrderId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update order count and last ordered date
      set(state => {
        const updated = state.favoriteOrders.map(order =>
          order.id === favoriteOrderId
            ? { ...order, lastOrderedAt: new Date(), orderCount: order.orderCount + 1 }
            : order
        );
        AsyncStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(updated));
        return { favoriteOrders: updated, isLoading: false };
      });

      // In a real app, this would create a new order with the same items
    } catch (error) {
      set({ error: 'Failed to reorder', isLoading: false });
      throw error;
    }
  },

  clearFavorites: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY_ITEMS);
    await AsyncStorage.removeItem(STORAGE_KEY_ORDERS);
    set({ favoriteItems: [], favoriteOrders: [] });
  },
}));
