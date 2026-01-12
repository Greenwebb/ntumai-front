// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LoyaltyTier {
  name: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  minPoints: number;
  color: string;
  benefits: string[];
}

export interface PointsTransaction {
  id: string;
  type: 'earned' | 'redeemed' | 'expired';
  amount: number;
  description: string;
  orderId?: string;
  timestamp: Date;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  type: 'discount' | 'free_delivery' | 'voucher';
  value: number; // Percentage or amount
  expiryDays: number;
  icon: string;
  available: boolean;
}

interface LoyaltyState {
  totalPoints: number;
  availablePoints: number;
  currentTier: LoyaltyTier;
  nextTier: LoyaltyTier | null;
  pointsToNextTier: number;
  transactions: PointsTransaction[];
  rewards: Reward[];
  redeemedRewards: any[];
  isLoading: boolean;
  error: string | null;
}

interface LoyaltyActions {
  loadLoyaltyData: () => Promise<void>;
  earnPoints: (amount: number, orderId: string) => Promise<void>;
  redeemReward: (rewardId: string) => Promise<void>;
  getTierProgress: () => number;
}

const LOYALTY_TIERS: LoyaltyTier[] = [
  {
    name: 'Bronze',
    minPoints: 0,
    color: '#CD7F32',
    benefits: ['Earn 1 point per K10 spent', 'Birthday bonus'],
  },
  {
    name: 'Silver',
    minPoints: 500,
    color: '#C0C0C0',
    benefits: ['Earn 1.5 points per K10 spent', 'Priority support', 'Exclusive deals'],
  },
  {
    name: 'Gold',
    minPoints: 2000,
    color: '#FFD700',
    benefits: ['Earn 2 points per K10 spent', 'Free delivery on orders over K50', 'Early access to promotions'],
  },
  {
    name: 'Platinum',
    minPoints: 5000,
    color: '#E5E4E2',
    benefits: ['Earn 3 points per K10 spent', 'Always free delivery', 'Dedicated support', 'VIP events'],
  },
];

const AVAILABLE_REWARDS: Reward[] = [
  {
    id: 'reward-001',
    title: 'K10 Off',
    description: 'Get K10 off your next order',
    pointsCost: 100,
    type: 'discount',
    value: 10,
    expiryDays: 30,
    icon: 'tag',
    available: true,
  },
  {
    id: 'reward-002',
    title: 'Free Delivery',
    description: 'Free delivery on your next order',
    pointsCost: 150,
    type: 'free_delivery',
    value: 100,
    expiryDays: 14,
    icon: 'truck',
    available: true,
  },
  {
    id: 'reward-003',
    title: 'K25 Off',
    description: 'Get K25 off your next order',
    pointsCost: 250,
    type: 'discount',
    value: 25,
    expiryDays: 30,
    icon: 'gift',
    available: true,
  },
  {
    id: 'reward-004',
    title: '20% Off',
    description: 'Get 20% off your next order (max K50)',
    pointsCost: 400,
    type: 'discount',
    value: 20,
    expiryDays: 30,
    icon: 'percent',
    available: true,
  },
  {
    id: 'reward-005',
    title: 'K50 Voucher',
    description: 'Get K50 voucher for any order',
    pointsCost: 500,
    type: 'voucher',
    value: 50,
    expiryDays: 60,
    icon: 'award',
    available: true,
  },
];

const MOCK_TRANSACTIONS: PointsTransaction[] = [
  {
    id: 'txn-001',
    type: 'earned',
    amount: 15,
    description: 'Order #ORD-123',
    orderId: 'ORD-123',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'txn-002',
    type: 'earned',
    amount: 25,
    description: 'Order #ORD-124',
    orderId: 'ORD-124',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'txn-003',
    type: 'redeemed',
    amount: -100,
    description: 'Redeemed: K10 Off',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'txn-004',
    type: 'earned',
    amount: 30,
    description: 'Order #ORD-125',
    orderId: 'ORD-125',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'txn-005',
    type: 'earned',
    amount: 50,
    description: 'Welcome bonus',
    timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  },
];

const STORAGE_KEY = 'ntumai_loyalty_data';

export const useLoyaltyStore = create<LoyaltyState & LoyaltyActions>((set, get) => ({
  totalPoints: 0,
  availablePoints: 0,
  currentTier: LOYALTY_TIERS[0],
  nextTier: LOYALTY_TIERS[1],
  pointsToNextTier: 500,
  transactions: [],
  rewards: AVAILABLE_REWARDS,
  redeemedRewards: [],
  isLoading: false,
  error: null,

  loadLoyaltyData: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Calculate total points from transactions
      const transactions = MOCK_TRANSACTIONS;
      const totalEarned = transactions
        .filter(t => t.type === 'earned')
        .reduce((sum, t) => sum + t.amount, 0);
      const totalRedeemed = Math.abs(
        transactions
          .filter(t => t.type === 'redeemed')
          .reduce((sum, t) => sum + t.amount, 0)
      );
      
      const totalPoints = totalEarned;
      const availablePoints = totalEarned - totalRedeemed;
      
      // Determine current tier
      let currentTier = LOYALTY_TIERS[0];
      let nextTier: LoyaltyTier | null = LOYALTY_TIERS[1];
      
      for (let i = LOYALTY_TIERS.length - 1; i >= 0; i--) {
        if (totalPoints >= LOYALTY_TIERS[i].minPoints) {
          currentTier = LOYALTY_TIERS[i];
          nextTier = i < LOYALTY_TIERS.length - 1 ? LOYALTY_TIERS[i + 1] : null;
          break;
        }
      }
      
      const pointsToNextTier = nextTier ? nextTier.minPoints - totalPoints : 0;
      
      set({
        totalPoints,
        availablePoints,
        currentTier,
        nextTier,
        pointsToNextTier,
        transactions,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to load loyalty data', isLoading: false });
    }
  },

  earnPoints: async (amount: number, orderId: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const newTransaction: PointsTransaction = {
        id: `txn-${Date.now()}`,
        type: 'earned',
        amount,
        description: `Order #${orderId}`,
        orderId,
        timestamp: new Date(),
      };
      
      set(state => {
        const updatedTransactions = [newTransaction, ...state.transactions];
        const newTotalPoints = state.totalPoints + amount;
        const newAvailablePoints = state.availablePoints + amount;
        
        // Recalculate tier
        let currentTier = state.currentTier;
        let nextTier = state.nextTier;
        
        for (let i = LOYALTY_TIERS.length - 1; i >= 0; i--) {
          if (newTotalPoints >= LOYALTY_TIERS[i].minPoints) {
            currentTier = LOYALTY_TIERS[i];
            nextTier = i < LOYALTY_TIERS.length - 1 ? LOYALTY_TIERS[i + 1] : null;
            break;
          }
        }
        
        const pointsToNextTier = nextTier ? nextTier.minPoints - newTotalPoints : 0;
        
        return {
          transactions: updatedTransactions,
          totalPoints: newTotalPoints,
          availablePoints: newAvailablePoints,
          currentTier,
          nextTier,
          pointsToNextTier,
        };
      });
    } catch (error) {
      set({ error: 'Failed to earn points' });
    }
  },

  redeemReward: async (rewardId: string) => {
    const reward = get().rewards.find(r => r.id === rewardId);
    if (!reward) {
      set({ error: 'Reward not found' });
      return;
    }
    
    if (get().availablePoints < reward.pointsCost) {
      set({ error: 'Insufficient points' });
      return;
    }
    
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newTransaction: PointsTransaction = {
        id: `txn-${Date.now()}`,
        type: 'redeemed',
        amount: -reward.pointsCost,
        description: `Redeemed: ${reward.title}`,
        timestamp: new Date(),
      };
      
      set(state => ({
        transactions: [newTransaction, ...state.transactions],
        availablePoints: state.availablePoints - reward.pointsCost,
        redeemedRewards: [
          ...state.redeemedRewards,
          {
            ...reward,
            redeemedAt: new Date(),
            expiresAt: new Date(Date.now() + reward.expiryDays * 24 * 60 * 60 * 1000),
          },
        ],
      }));
    } catch (error) {
      set({ error: 'Failed to redeem reward' });
    }
  },

  getTierProgress: () => {
    const { totalPoints, currentTier, nextTier } = get();
    if (!nextTier) return 100;
    
    const tierRange = nextTier.minPoints - currentTier.minPoints;
    const progress = totalPoints - currentTier.minPoints;
    
    return (progress / tierRange) * 100;
  },
}));
