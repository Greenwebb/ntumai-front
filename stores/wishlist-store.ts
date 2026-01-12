import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface WishlistItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  currentPrice: number;
  originalPrice: number;
  vendorId: string;
  vendorName: string;
  addedAt: Date;
  priceAlertEnabled: boolean;
  priceAlertThreshold?: number; // Alert when price drops below this
  lastPriceCheck?: Date;
  priceDropNotified?: boolean;
}

interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;

  // Actions
  addToWishlist: (item: Omit<WishlistItem, 'id' | 'addedAt' | 'priceAlertEnabled'>) => Promise<void>;
  removeFromWishlist: (id: string) => Promise<void>;
  togglePriceAlert: (id: string, enabled: boolean, threshold?: number) => Promise<void>;
  updatePrice: (productId: string, newPrice: number) => Promise<void>;
  checkPriceDrops: () => WishlistItem[];
  loadWishlist: () => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const WISHLIST_STORAGE_KEY = '@ntumai_wishlist';

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  isLoading: false,

  addToWishlist: async (itemData) => {
    const newItem: WishlistItem = {
      ...itemData,
      id: `wishlist_${Date.now()}`,
      addedAt: new Date(),
      priceAlertEnabled: false,
    };

    const items = [...get().items, newItem];
    set({ items });

    try {
      await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save wishlist:', error);
    }
  },

  removeFromWishlist: async (id) => {
    const items = get().items.filter((item) => item.id !== id);
    set({ items });

    try {
      await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
    }
  },

  togglePriceAlert: async (id, enabled, threshold) => {
    const items = get().items.map((item) =>
      item.id === id
        ? {
            ...item,
            priceAlertEnabled: enabled,
            priceAlertThreshold: threshold,
            priceDropNotified: false, // Reset notification flag
          }
        : item
    );

    set({ items });

    try {
      await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to update price alert:', error);
    }
  },

  updatePrice: async (productId, newPrice) => {
    const items = get().items.map((item) => {
      if (item.productId === productId && item.currentPrice !== newPrice) {
        return {
          ...item,
          currentPrice: newPrice,
          lastPriceCheck: new Date(),
          // Mark for notification if price dropped below threshold
          priceDropNotified:
            item.priceAlertEnabled &&
            item.priceAlertThreshold &&
            newPrice <= item.priceAlertThreshold
              ? false
              : item.priceDropNotified,
        };
      }
      return item;
    });

    set({ items });

    try {
      await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to update price:', error);
    }
  },

  checkPriceDrops: () => {
    const items = get().items;
    
    return items.filter(
      (item) =>
        item.priceAlertEnabled &&
        item.priceAlertThreshold &&
        item.currentPrice <= item.priceAlertThreshold &&
        !item.priceDropNotified
    );
  },

  loadWishlist: async () => {
    set({ isLoading: true });

    try {
      const data = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
      
      if (data) {
        const items: WishlistItem[] = JSON.parse(data, (key, value) => {
          if (key === 'addedAt' || key === 'lastPriceCheck') {
            return value ? new Date(value) : undefined;
          }
          return value;
        });

        set({ items });
      }
    } catch (error) {
      console.error('Failed to load wishlist:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  isInWishlist: (productId) => {
    return get().items.some((item) => item.productId === productId);
  },
}));
