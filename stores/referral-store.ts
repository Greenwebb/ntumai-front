// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Referral {
  id: string;
  referredUserId: string;
  referredUserName: string;
  referredUserPhone: string;
  status: 'pending' | 'completed' | 'expired';
  rewardAmount: number;
  rewardClaimed: boolean;
  createdAt: Date;
  completedAt?: Date;
}

export interface ReferralStats {
  totalReferrals: number;
  completedReferrals: number;
  pendingReferrals: number;
  totalEarnings: number;
  availableBalance: number;
}

interface ReferralState {
  referralCode: string;
  referrals: Referral[];
  stats: ReferralStats;
  isLoading: boolean;
  error: string | null;
}

interface ReferralActions {
  generateReferralCode: (userId: string) => string;
  loadReferralData: (userId: string) => Promise<void>;
  applyReferralCode: (code: string, newUserId: string) => Promise<{ success: boolean; message: string }>;
  claimReward: (referralId: string) => Promise<void>;
  getShareMessage: () => string;
  calculateStats: () => ReferralStats;
}

const REFERRAL_STORAGE_KEY = 'ntumai_referrals';
const REFERRAL_CODE_KEY = 'ntumai_referral_code';
const REWARD_PER_REFERRAL = 20; // K20 per successful referral

// Mock referrals data
const MOCK_REFERRALS: Referral[] = [
  {
    id: 'ref-001',
    referredUserId: 'user-101',
    referredUserName: 'Mary Banda',
    referredUserPhone: '+260 97X XXX XXX',
    status: 'completed',
    rewardAmount: 20,
    rewardClaimed: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'ref-002',
    referredUserId: 'user-102',
    referredUserName: 'John Mwale',
    referredUserPhone: '+260 96X XXX XXX',
    status: 'completed',
    rewardAmount: 20,
    rewardClaimed: true,
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'ref-003',
    referredUserId: 'user-103',
    referredUserName: 'Grace Phiri',
    referredUserPhone: '+260 95X XXX XXX',
    status: 'completed',
    rewardAmount: 20,
    rewardClaimed: false,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'ref-004',
    referredUserId: 'user-104',
    referredUserName: 'Peter Tembo',
    referredUserPhone: '+260 97X XXX XXX',
    status: 'pending',
    rewardAmount: 20,
    rewardClaimed: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'ref-005',
    referredUserId: 'user-105',
    referredUserName: 'Susan Mulenga',
    referredUserPhone: '+260 96X XXX XXX',
    status: 'pending',
    rewardAmount: 20,
    rewardClaimed: false,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
];

export const useReferralStore = create<ReferralState & ReferralActions>((set, get) => ({
  referralCode: '',
  referrals: [],
  stats: {
    totalReferrals: 0,
    completedReferrals: 0,
    pendingReferrals: 0,
    totalEarnings: 0,
    availableBalance: 0,
  },
  isLoading: false,
  error: null,

  generateReferralCode: (userId: string) => {
    // Generate a unique referral code based on user ID
    const prefix = 'NTUMAI';
    const suffix = userId.slice(-4).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    const code = `${prefix}${suffix}${random}`;
    
    set({ referralCode: code });
    AsyncStorage.setItem(REFERRAL_CODE_KEY, code);
    
    return code;
  },

  loadReferralData: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      // Load or generate referral code
      let code = await AsyncStorage.getItem(REFERRAL_CODE_KEY);
      if (!code) {
        code = get().generateReferralCode(userId);
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      // Load referrals (mock data)
      const referrals = MOCK_REFERRALS;
      const stats = calculateStatsFromReferrals(referrals);

      set({
        referralCode: code,
        referrals,
        stats,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to load referral data', isLoading: false });
    }
  },

  applyReferralCode: async (code: string, newUserId: string) => {
    try {
      // Validate code format
      if (!code.startsWith('NTUMAI') || code.length < 10) {
        return { success: false, message: 'Invalid referral code format' };
      }

      // Check if code exists (mock validation)
      const isValidCode = true; // In real app, validate against backend

      if (!isValidCode) {
        return { success: false, message: 'Referral code not found' };
      }

      // Check if user already used a referral code
      const existingCode = await AsyncStorage.getItem('used_referral_code');
      if (existingCode) {
        return { success: false, message: 'You have already used a referral code' };
      }

      // Apply the code
      await AsyncStorage.setItem('used_referral_code', code);

      return { 
        success: true, 
        message: 'Referral code applied! You\'ll both get K20 after your first order.' 
      };
    } catch (error) {
      return { success: false, message: 'Failed to apply referral code' };
    }
  },

  claimReward: async (referralId: string) => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      set(state => {
        const updatedReferrals = state.referrals.map(ref =>
          ref.id === referralId ? { ...ref, rewardClaimed: true } : ref
        );
        return {
          referrals: updatedReferrals,
          stats: calculateStatsFromReferrals(updatedReferrals),
          isLoading: false,
        };
      });
    } catch (error) {
      set({ error: 'Failed to claim reward', isLoading: false });
    }
  },

  getShareMessage: () => {
    const { referralCode } = get();
    return `Hey! Join me on Ntumai - the best delivery app in Zambia! 🚴‍♂️\n\nUse my referral code "${referralCode}" when you sign up and we'll both get K20 credit!\n\nDownload now: https://ntumai.app/download`;
  },

  calculateStats: () => {
    const { referrals } = get();
    return calculateStatsFromReferrals(referrals);
  },
}));

function calculateStatsFromReferrals(referrals: Referral[]): ReferralStats {
  const completed = referrals.filter(r => r.status === 'completed');
  const pending = referrals.filter(r => r.status === 'pending');
  const unclaimed = completed.filter(r => !r.rewardClaimed);

  return {
    totalReferrals: referrals.length,
    completedReferrals: completed.length,
    pendingReferrals: pending.length,
    totalEarnings: completed.reduce((sum, r) => sum + r.rewardAmount, 0),
    availableBalance: unclaimed.reduce((sum, r) => sum + r.rewardAmount, 0),
  };
}
