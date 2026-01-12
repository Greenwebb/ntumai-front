// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type EarningsType = 'delivery' | 'tip' | 'bonus' | 'sale' | 'commission';
export type PayoutStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface EarningsTransaction {
  id: string;
  type: EarningsType;
  amount: number;
  description: string;
  orderId?: string;
  timestamp: Date;
  status: 'completed' | 'pending';
}

export interface Payout {
  id: string;
  amount: number;
  method: string;
  accountDetails: string;
  status: PayoutStatus;
  requestedAt: Date;
  completedAt?: Date;
  reference?: string;
}

export interface EarningsSummary {
  today: number;
  thisWeek: number;
  thisMonth: number;
  thisYear: number;
  totalEarnings: number;
  pendingPayout: number;
  availableBalance: number;
}

export interface TaxSummary {
  grossEarnings: number;
  estimatedTax: number;
  netEarnings: number;
  taxRate: number;
}

interface EarningsState {
  transactions: EarningsTransaction[];
  payouts: Payout[];
  summary: EarningsSummary;
  taxSummary: TaxSummary;
  isLoading: boolean;
  error: string | null;
}

interface EarningsActions {
  loadEarnings: () => Promise<void>;
  addEarning: (earning: Omit<EarningsTransaction, 'id' | 'timestamp'>) => Promise<void>;
  requestPayout: (amount: number, method: string, accountDetails: string) => Promise<void>;
  loadPayouts: () => Promise<void>;
  calculateTaxSummary: () => TaxSummary;
}

const STORAGE_KEY_EARNINGS = 'ntumai_earnings';
const STORAGE_KEY_PAYOUTS = 'ntumai_payouts';

const MOCK_EARNINGS: EarningsTransaction[] = [
  { id: 'earn-001', type: 'delivery', amount: 25, description: 'Delivery to Kabulonga', orderId: 'ORD-101', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-002', type: 'tip', amount: 10, description: 'Tip from customer', orderId: 'ORD-101', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-003', type: 'delivery', amount: 30, description: 'Delivery to Woodlands', orderId: 'ORD-102', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-004', type: 'bonus', amount: 50, description: 'Peak hours bonus', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-005', type: 'delivery', amount: 20, description: 'Delivery to Roma', orderId: 'ORD-103', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-006', type: 'delivery', amount: 35, description: 'Delivery to Ibex Hill', orderId: 'ORD-104', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-007', type: 'tip', amount: 15, description: 'Tip from customer', orderId: 'ORD-104', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-008', type: 'sale', amount: 150, description: 'Product sale - Nshima Pack', orderId: 'ORD-105', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-009', type: 'sale', amount: 85, description: 'Product sale - Fresh Vegetables', orderId: 'ORD-106', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), status: 'completed' },
  { id: 'earn-010', type: 'bonus', amount: 100, description: 'Weekly performance bonus', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), status: 'completed' },
];

const MOCK_PAYOUTS: Payout[] = [
  { id: 'pay-001', amount: 500, method: 'MTN Mobile Money', accountDetails: '097XXXXX89', status: 'completed', requestedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), reference: 'MTN-PAY-123456' },
  { id: 'pay-002', amount: 300, method: 'Airtel Money', accountDetails: '096XXXXX45', status: 'completed', requestedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), completedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000), reference: 'AIR-PAY-789012' },
];

export const useEarningsStore = create<EarningsState & EarningsActions>((set, get) => ({
  transactions: [],
  payouts: [],
  summary: {
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    thisYear: 0,
    totalEarnings: 0,
    pendingPayout: 0,
    availableBalance: 0,
  },
  taxSummary: {
    grossEarnings: 0,
    estimatedTax: 0,
    netEarnings: 0,
    taxRate: 0.15,
  },
  isLoading: false,
  error: null,

  loadEarnings: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const storedEarnings = await AsyncStorage.getItem(STORAGE_KEY_EARNINGS);
      const transactions = storedEarnings 
        ? JSON.parse(storedEarnings).map((t: any) => ({ ...t, timestamp: new Date(t.timestamp) }))
        : MOCK_EARNINGS;

      const storedPayouts = await AsyncStorage.getItem(STORAGE_KEY_PAYOUTS);
      const payouts = storedPayouts
        ? JSON.parse(storedPayouts).map((p: any) => ({
            ...p,
            requestedAt: new Date(p.requestedAt),
            completedAt: p.completedAt ? new Date(p.completedAt) : undefined,
          }))
        : MOCK_PAYOUTS;

      // Calculate summary
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfYear = new Date(now.getFullYear(), 0, 1);

      const completedTransactions = transactions.filter((t: EarningsTransaction) => t.status === 'completed');
      
      const today = completedTransactions
        .filter((t: EarningsTransaction) => new Date(t.timestamp) >= startOfDay)
        .reduce((sum: number, t: EarningsTransaction) => sum + t.amount, 0);
      
      const thisWeek = completedTransactions
        .filter((t: EarningsTransaction) => new Date(t.timestamp) >= startOfWeek)
        .reduce((sum: number, t: EarningsTransaction) => sum + t.amount, 0);
      
      const thisMonth = completedTransactions
        .filter((t: EarningsTransaction) => new Date(t.timestamp) >= startOfMonth)
        .reduce((sum: number, t: EarningsTransaction) => sum + t.amount, 0);
      
      const thisYear = completedTransactions
        .filter((t: EarningsTransaction) => new Date(t.timestamp) >= startOfYear)
        .reduce((sum: number, t: EarningsTransaction) => sum + t.amount, 0);

      const totalEarnings = completedTransactions.reduce((sum: number, t: EarningsTransaction) => sum + t.amount, 0);
      const totalPayouts = payouts
        .filter((p: Payout) => p.status === 'completed')
        .reduce((sum: number, p: Payout) => sum + p.amount, 0);
      const pendingPayout = payouts
        .filter((p: Payout) => p.status === 'pending' || p.status === 'processing')
        .reduce((sum: number, p: Payout) => sum + p.amount, 0);

      const summary: EarningsSummary = {
        today,
        thisWeek,
        thisMonth,
        thisYear,
        totalEarnings,
        pendingPayout,
        availableBalance: totalEarnings - totalPayouts - pendingPayout,
      };

      // Calculate tax summary
      const taxRate = 0.15; // 15% tax rate
      const taxSummary: TaxSummary = {
        grossEarnings: thisYear,
        estimatedTax: Math.round(thisYear * taxRate),
        netEarnings: Math.round(thisYear * (1 - taxRate)),
        taxRate,
      };

      set({
        transactions,
        payouts,
        summary,
        taxSummary,
        isLoading: false,
      });
    } catch (error) {
      set({ error: 'Failed to load earnings', isLoading: false });
    }
  },

  addEarning: async (earning) => {
    const newEarning: EarningsTransaction = {
      ...earning,
      id: `earn-${Date.now()}`,
      timestamp: new Date(),
    };

    set(state => {
      const updatedTransactions = [newEarning, ...state.transactions];
      AsyncStorage.setItem(STORAGE_KEY_EARNINGS, JSON.stringify(updatedTransactions));
      return { transactions: updatedTransactions };
    });

    // Recalculate summary
    await get().loadEarnings();
  },

  requestPayout: async (amount, method, accountDetails) => {
    const { summary } = get();
    if (amount > summary.availableBalance) {
      set({ error: 'Insufficient balance' });
      throw new Error('Insufficient balance');
    }

    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const newPayout: Payout = {
        id: `pay-${Date.now()}`,
        amount,
        method,
        accountDetails,
        status: 'pending',
        requestedAt: new Date(),
      };

      set(state => {
        const updatedPayouts = [newPayout, ...state.payouts];
        AsyncStorage.setItem(STORAGE_KEY_PAYOUTS, JSON.stringify(updatedPayouts));
        return { payouts: updatedPayouts, isLoading: false };
      });

      // Recalculate summary
      await get().loadEarnings();
    } catch (error) {
      set({ error: 'Payout request failed', isLoading: false });
      throw error;
    }
  },

  loadPayouts: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_PAYOUTS);
      const payouts = stored
        ? JSON.parse(stored).map((p: any) => ({
            ...p,
            requestedAt: new Date(p.requestedAt),
            completedAt: p.completedAt ? new Date(p.completedAt) : undefined,
          }))
        : MOCK_PAYOUTS;
      set({ payouts });
    } catch (error) {
      set({ error: 'Failed to load payouts' });
    }
  },

  calculateTaxSummary: () => {
    const { summary } = get();
    const taxRate = 0.15;
    return {
      grossEarnings: summary.thisYear,
      estimatedTax: Math.round(summary.thisYear * taxRate),
      netEarnings: Math.round(summary.thisYear * (1 - taxRate)),
      taxRate,
    };
  },
}));
