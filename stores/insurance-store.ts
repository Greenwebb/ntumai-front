// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type CoverageTier = 'basic' | 'standard' | 'premium';
export type ClaimStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'paid';
export type ClaimType = 'lost' | 'damaged' | 'stolen' | 'late_delivery';

export interface InsurancePlan {
  id: CoverageTier;
  name: string;
  description: string;
  coverageAmount: number; // Maximum coverage in Kwacha
  price: number; // Fixed price in Kwacha
  features: string[];
  claimProcessingTime: string;
}

export interface InsuranceClaim {
  id: string;
  orderId: string;
  orderValue: number;
  claimType: ClaimType;
  claimAmount: number;
  description: string;
  evidence: string[]; // Photo URLs
  status: ClaimStatus;
  submittedAt: Date;
  reviewedAt?: Date;
  resolvedAt?: Date;
  reviewerNotes?: string;
  payoutAmount?: number;
}

export interface OrderInsurance {
  orderId: string;
  plan: CoverageTier;
  orderValue: number;
  premium: number;
  coverageAmount: number;
  purchasedAt: Date;
  expiresAt: Date;
}

interface InsuranceState {
  plans: InsurancePlan[];
  activeInsurances: OrderInsurance[];
  claims: InsuranceClaim[];
  isLoading: boolean;
  error: string | null;
}

interface InsuranceActions {
  loadPlans: () => void;
  getRecommendedPlan: (orderValue: number) => CoverageTier;
  calculatePremium: (orderValue: number, tier: CoverageTier) => number;
  purchaseInsurance: (orderId: string, orderValue: number, tier: CoverageTier) => Promise<void>;
  loadActiveInsurances: () => Promise<void>;
  loadClaims: () => Promise<void>;
  submitClaim: (
    orderId: string,
    claimType: ClaimType,
    claimAmount: number,
    description: string,
    evidence: string[]
  ) => Promise<void>;
  getInsuranceForOrder: (orderId: string) => OrderInsurance | undefined;
  getClaimsForOrder: (orderId: string) => InsuranceClaim[];
}

const STORAGE_KEY_INSURANCES = 'ntumai_insurances';
const STORAGE_KEY_CLAIMS = 'ntumai_claims';

const INSURANCE_PLANS: InsurancePlan[] = [
  {
    id: 'basic',
    name: 'Basic Protection',
    description: 'Essential coverage for everyday orders',
    coverageAmount: 500,
    price: 10,
    features: [
      'Coverage up to K500',
      'Lost or damaged items',
      '7-day claim window',
      '48-hour claim processing',
    ],
    claimProcessingTime: '2-3 business days',
  },
  {
    id: 'standard',
    name: 'Standard Protection',
    description: 'Comprehensive coverage for valuable items',
    coverageAmount: 2000,
    price: 25,
    features: [
      'Coverage up to K2,000',
      'Lost, damaged, or stolen items',
      '14-day claim window',
      '24-hour claim processing',
      'Priority support',
    ],
    claimProcessingTime: '1-2 business days',
  },
  {
    id: 'premium',
    name: 'Premium Protection',
    description: 'Maximum protection for high-value orders',
    coverageAmount: 10000,
    price: 50,
    features: [
      'Coverage up to K10,000',
      'Lost, damaged, stolen, or late delivery',
      '30-day claim window',
      'Instant claim processing',
      'Priority support',
      'No deductible',
      'Replacement guarantee',
    ],
    claimProcessingTime: 'Same day',
  },
];

const MOCK_CLAIMS: InsuranceClaim[] = [
  {
    id: 'claim-001',
    orderId: 'ORD-101',
    orderValue: 450,
    claimType: 'damaged',
    claimAmount: 450,
    description: 'Package arrived with broken items. Glass bottles were shattered.',
    evidence: [],
    status: 'approved',
    submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    reviewedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    reviewerNotes: 'Claim approved. Full refund issued.',
    payoutAmount: 450,
  },
];

export const useInsuranceStore = create<InsuranceState & InsuranceActions>((set, get) => ({
  plans: INSURANCE_PLANS,
  activeInsurances: [],
  claims: [],
  isLoading: false,
  error: null,

  loadPlans: () => {
    set({ plans: INSURANCE_PLANS });
  },

  getRecommendedPlan: (orderValue: number): CoverageTier => {
    if (orderValue >= 2000) return 'premium';
    if (orderValue >= 500) return 'standard';
    return 'basic';
  },

  calculatePremium: (orderValue: number, tier: CoverageTier): number => {
    const plan = INSURANCE_PLANS.find(p => p.id === tier);
    if (!plan) return 0;

    // Base premium from plan
    let premium = plan.price;

    // Add percentage-based premium for high-value items
    if (orderValue > 1000) {
      premium += Math.round(orderValue * 0.02); // 2% of order value
    }

    return premium;
  },

  purchaseInsurance: async (orderId: string, orderValue: number, tier: CoverageTier) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const plan = INSURANCE_PLANS.find(p => p.id === tier);
      if (!plan) throw new Error('Invalid insurance plan');

      const premium = get().calculatePremium(orderValue, tier);

      const insurance: OrderInsurance = {
        orderId,
        plan: tier,
        orderValue,
        premium,
        coverageAmount: plan.coverageAmount,
        purchasedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      };

      set(state => {
        const updated = [...state.activeInsurances, insurance];
        AsyncStorage.setItem(STORAGE_KEY_INSURANCES, JSON.stringify(updated));
        return { activeInsurances: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: 'Failed to purchase insurance', isLoading: false });
      throw error;
    }
  },

  loadActiveInsurances: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_INSURANCES);
      const insurances = stored
        ? JSON.parse(stored).map((ins: any) => ({
            ...ins,
            purchasedAt: new Date(ins.purchasedAt),
            expiresAt: new Date(ins.expiresAt),
          }))
        : [];

      // Filter out expired insurances
      const now = new Date();
      const active = insurances.filter((ins: OrderInsurance) => new Date(ins.expiresAt) > now);

      set({ activeInsurances: active, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load insurances', isLoading: false });
    }
  },

  loadClaims: async () => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const stored = await AsyncStorage.getItem(STORAGE_KEY_CLAIMS);
      const claims = stored
        ? JSON.parse(stored).map((claim: any) => ({
            ...claim,
            submittedAt: new Date(claim.submittedAt),
            reviewedAt: claim.reviewedAt ? new Date(claim.reviewedAt) : undefined,
            resolvedAt: claim.resolvedAt ? new Date(claim.resolvedAt) : undefined,
          }))
        : MOCK_CLAIMS;

      set({ claims, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load claims', isLoading: false });
    }
  },

  submitClaim: async (orderId, claimType, claimAmount, description, evidence) => {
    set({ isLoading: true, error: null });
    try {
      // Check if order has insurance
      const insurance = get().getInsuranceForOrder(orderId);
      if (!insurance) {
        throw new Error('No insurance found for this order');
      }

      // Check if claim amount exceeds coverage
      if (claimAmount > insurance.coverageAmount) {
        throw new Error(`Claim amount exceeds coverage limit of K${insurance.coverageAmount}`);
      }

      // Check if insurance is expired
      if (new Date() > insurance.expiresAt) {
        throw new Error('Insurance has expired');
      }

      await new Promise(resolve => setTimeout(resolve, 1000));

      const newClaim: InsuranceClaim = {
        id: `claim-${Date.now()}`,
        orderId,
        orderValue: insurance.orderValue,
        claimType,
        claimAmount,
        description,
        evidence,
        status: 'pending',
        submittedAt: new Date(),
      };

      set(state => {
        const updated = [newClaim, ...state.claims];
        AsyncStorage.setItem(STORAGE_KEY_CLAIMS, JSON.stringify(updated));
        return { claims: updated, isLoading: false };
      });
    } catch (error) {
      set({ error: error.message || 'Failed to submit claim', isLoading: false });
      throw error;
    }
  },

  getInsuranceForOrder: (orderId: string) => {
    return get().activeInsurances.find(ins => ins.orderId === orderId);
  },

  getClaimsForOrder: (orderId: string) => {
    return get().claims.filter(claim => claim.orderId === orderId);
  },
}));
