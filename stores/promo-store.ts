// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DiscountType = 'percentage' | 'fixed' | 'free_delivery';

export interface PromoCode {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number; // percentage (0-100) or fixed amount in ZMW
  minOrderAmount?: number;
  maxDiscount?: number; // cap for percentage discounts
  usageLimit?: number;
  usageCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  vendorId?: string; // null for platform-wide promos
  applicableCategories?: string[];
  firstOrderOnly?: boolean;
}

interface AppliedPromo {
  code: string;
  discountAmount: number;
  discountType: DiscountType;
}

interface PromoState {
  availablePromos: PromoCode[];
  appliedPromo: AppliedPromo | null;
  vendorPromos: PromoCode[]; // for vendor management
  isLoading: boolean;
  error: string | null;
}

interface PromoActions {
  loadPromos: () => Promise<void>;
  applyPromoCode: (code: string, orderAmount: number, isFirstOrder?: boolean) => Promise<{ success: boolean; message: string; discount?: number }>;
  removePromoCode: () => void;
  calculateDiscount: (promo: PromoCode, orderAmount: number) => number;
  
  // Vendor actions
  loadVendorPromos: (vendorId: string) => Promise<void>;
  createPromo: (promo: Omit<PromoCode, 'id' | 'usageCount'>) => Promise<void>;
  updatePromo: (promoId: string, updates: Partial<PromoCode>) => Promise<void>;
  deletePromo: (promoId: string) => Promise<void>;
  togglePromoStatus: (promoId: string) => Promise<void>;
}

// Mock promo codes
const MOCK_PROMOS: PromoCode[] = [
  {
    id: 'promo-001',
    code: 'WELCOME50',
    description: '50% off your first order',
    discountType: 'percentage',
    discountValue: 50,
    maxDiscount: 100,
    usageLimit: 1,
    usageCount: 0,
    validFrom: new Date('2025-01-01'),
    validUntil: new Date('2025-12-31'),
    isActive: true,
    firstOrderOnly: true,
  },
  {
    id: 'promo-002',
    code: 'FREEDEL',
    description: 'Free delivery on orders over K100',
    discountType: 'free_delivery',
    discountValue: 0,
    minOrderAmount: 100,
    usageLimit: 100,
    usageCount: 45,
    validFrom: new Date('2025-01-01'),
    validUntil: new Date('2025-06-30'),
    isActive: true,
  },
  {
    id: 'promo-003',
    code: 'SAVE20',
    description: 'K20 off orders over K150',
    discountType: 'fixed',
    discountValue: 20,
    minOrderAmount: 150,
    usageLimit: 500,
    usageCount: 234,
    validFrom: new Date('2025-01-01'),
    validUntil: new Date('2025-03-31'),
    isActive: true,
  },
  {
    id: 'promo-004',
    code: 'MAMATINA15',
    description: '15% off at Mama Tina Kitchen',
    discountType: 'percentage',
    discountValue: 15,
    maxDiscount: 50,
    usageLimit: 200,
    usageCount: 78,
    validFrom: new Date('2025-01-01'),
    validUntil: new Date('2025-02-28'),
    isActive: true,
    vendorId: 'vendor-001',
  },
];

const PROMO_STORAGE_KEY = 'ntumai_applied_promo';

export const usePromoStore = create<PromoState & PromoActions>((set, get) => ({
  availablePromos: [],
  appliedPromo: null,
  vendorPromos: [],
  isLoading: false,
  error: null,

  loadPromos: async () => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Filter active and valid promos
      const now = new Date();
      const activePromos = MOCK_PROMOS.filter(
        p => p.isActive && 
        new Date(p.validFrom) <= now && 
        new Date(p.validUntil) >= now &&
        (!p.usageLimit || p.usageCount < p.usageLimit)
      );
      
      set({ availablePromos: activePromos, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load promo codes', isLoading: false });
    }
  },

  applyPromoCode: async (code: string, orderAmount: number, isFirstOrder = false) => {
    const { availablePromos, calculateDiscount } = get();
    
    const promo = availablePromos.find(
      p => p.code.toUpperCase() === code.toUpperCase()
    );

    if (!promo) {
      return { success: false, message: 'Invalid promo code' };
    }

    // Check if promo is still valid
    const now = new Date();
    if (new Date(promo.validFrom) > now || new Date(promo.validUntil) < now) {
      return { success: false, message: 'This promo code has expired' };
    }

    // Check usage limit
    if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
      return { success: false, message: 'This promo code has reached its usage limit' };
    }

    // Check minimum order amount
    if (promo.minOrderAmount && orderAmount < promo.minOrderAmount) {
      return { 
        success: false, 
        message: `Minimum order amount is K${promo.minOrderAmount}` 
      };
    }

    // Check first order only
    if (promo.firstOrderOnly && !isFirstOrder) {
      return { success: false, message: 'This promo is for first orders only' };
    }

    // Calculate discount
    const discount = calculateDiscount(promo, orderAmount);

    // Apply promo
    const appliedPromo: AppliedPromo = {
      code: promo.code,
      discountAmount: discount,
      discountType: promo.discountType,
    };

    set({ appliedPromo });
    await AsyncStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(appliedPromo));

    return { 
      success: true, 
      message: `Promo applied! You save K${discount.toFixed(2)}`,
      discount 
    };
  },

  removePromoCode: () => {
    set({ appliedPromo: null });
    AsyncStorage.removeItem(PROMO_STORAGE_KEY);
  },

  calculateDiscount: (promo: PromoCode, orderAmount: number) => {
    switch (promo.discountType) {
      case 'percentage':
        const percentDiscount = (orderAmount * promo.discountValue) / 100;
        return promo.maxDiscount 
          ? Math.min(percentDiscount, promo.maxDiscount)
          : percentDiscount;
      case 'fixed':
        return promo.discountValue;
      case 'free_delivery':
        return 15; // Assume K15 delivery fee
      default:
        return 0;
    }
  },

  // Vendor actions
  loadVendorPromos: async (vendorId: string) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const vendorPromos = MOCK_PROMOS.filter(p => p.vendorId === vendorId);
      set({ vendorPromos, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load vendor promos', isLoading: false });
    }
  },

  createPromo: async (promo) => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newPromo: PromoCode = {
        ...promo,
        id: `promo-${Date.now()}`,
        usageCount: 0,
      };
      set(state => ({
        vendorPromos: [...state.vendorPromos, newPromo],
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to create promo', isLoading: false });
    }
  },

  updatePromo: async (promoId: string, updates: Partial<PromoCode>) => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      set(state => ({
        vendorPromos: state.vendorPromos.map(p =>
          p.id === promoId ? { ...p, ...updates } : p
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to update promo', isLoading: false });
    }
  },

  deletePromo: async (promoId: string) => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      set(state => ({
        vendorPromos: state.vendorPromos.filter(p => p.id !== promoId),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: 'Failed to delete promo', isLoading: false });
    }
  },

  togglePromoStatus: async (promoId: string) => {
    const { vendorPromos } = get();
    const promo = vendorPromos.find(p => p.id === promoId);
    if (promo) {
      await get().updatePromo(promoId, { isActive: !promo.isActive });
    }
  },
}));
