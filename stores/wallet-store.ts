// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type WalletTransactionType = 'top_up' | 'payment' | 'refund' | 'withdrawal' | 'bonus' | 'cashback';

export interface WalletTransaction {
  id: string;
  type: WalletTransactionType;
  amount: number;
  description: string;
  reference?: string;
  orderId?: string;
  timestamp: Date;
  status: 'pending' | 'completed' | 'failed';
}

interface WalletState {
  balance: number;
  pendingBalance: number;
  transactions: WalletTransaction[];
  isLoading: boolean;
  error: string | null;
}

interface WalletActions {
  loadWallet: () => Promise<void>;
  topUp: (amount: number, method: string) => Promise<void>;
  pay: (amount: number, orderId: string) => Promise<boolean>;
  withdraw: (amount: number, method: string, accountDetails: string) => Promise<void>;
  addBonus: (amount: number, description: string) => Promise<void>;
  addCashback: (amount: number, orderId: string) => Promise<void>;
  refund: (amount: number, orderId: string) => Promise<void>;
}

const STORAGE_KEY = 'ntumai_wallet_data';

const MOCK_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'wtxn-001',
    type: 'top_up',
    amount: 100,
    description: 'Top up via MTN Mobile Money',
    reference: 'MTN-TOP-789456',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    status: 'completed',
  },
  {
    id: 'wtxn-002',
    type: 'payment',
    amount: -45,
    description: 'Order #ORD-123',
    orderId: 'ORD-123',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    status: 'completed',
  },
  {
    id: 'wtxn-003',
    type: 'cashback',
    amount: 5,
    description: '5% cashback on order',
    orderId: 'ORD-123',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    status: 'completed',
  },
  {
    id: 'wtxn-004',
    type: 'bonus',
    amount: 20,
    description: 'Welcome bonus',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    status: 'completed',
  },
  {
    id: 'wtxn-005',
    type: 'top_up',
    amount: 50,
    description: 'Top up via Airtel Money',
    reference: 'AIR-TOP-123789',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    status: 'completed',
  },
];

export const useWalletStore = create<WalletState & WalletActions>((set, get) => ({
  balance: 0,
  pendingBalance: 0,
  transactions: [],
  isLoading: false,
  error: null,

  loadWallet: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        set({
          balance: data.balance,
          pendingBalance: data.pendingBalance || 0,
          transactions: data.transactions.map((t: any) => ({
            ...t,
            timestamp: new Date(t.timestamp),
          })),
          isLoading: false,
        });
      } else {
        // Calculate balance from mock transactions
        const balance = MOCK_TRANSACTIONS.reduce((sum, t) => sum + t.amount, 0);
        set({
          balance,
          pendingBalance: 0,
          transactions: MOCK_TRANSACTIONS,
          isLoading: false,
        });
      }
    } catch (error) {
      set({ error: 'Failed to load wallet', isLoading: false });
    }
  },

  topUp: async (amount, method) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      const transaction: WalletTransaction = {
        id: `wtxn-${Date.now()}`,
        type: 'top_up',
        amount,
        description: `Top up via ${method}`,
        reference: `${method.toUpperCase()}-TOP-${Date.now()}`,
        timestamp: new Date(),
        status: 'completed',
      };

      set(state => {
        const newBalance = state.balance + amount;
        const newTransactions = [transaction, ...state.transactions];
        
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
          balance: newBalance,
          pendingBalance: state.pendingBalance,
          transactions: newTransactions,
        }));

        return {
          balance: newBalance,
          transactions: newTransactions,
          isLoading: false,
        };
      });
    } catch (error) {
      set({ error: 'Top up failed', isLoading: false });
      throw error;
    }
  },

  pay: async (amount, orderId) => {
    const { balance } = get();
    if (balance < amount) {
      set({ error: 'Insufficient balance' });
      return false;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const transaction: WalletTransaction = {
        id: `wtxn-${Date.now()}`,
        type: 'payment',
        amount: -amount,
        description: `Order #${orderId}`,
        orderId,
        timestamp: new Date(),
        status: 'completed',
      };

      set(state => {
        const newBalance = state.balance - amount;
        const newTransactions = [transaction, ...state.transactions];
        
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
          balance: newBalance,
          pendingBalance: state.pendingBalance,
          transactions: newTransactions,
        }));

        return {
          balance: newBalance,
          transactions: newTransactions,
        };
      });

      return true;
    } catch (error) {
      set({ error: 'Payment failed' });
      return false;
    }
  },

  withdraw: async (amount, method, accountDetails) => {
    const { balance } = get();
    if (balance < amount) {
      set({ error: 'Insufficient balance' });
      throw new Error('Insufficient balance');
    }

    set({ isLoading: true, error: null });
    try {
      // Simulate withdrawal processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      const transaction: WalletTransaction = {
        id: `wtxn-${Date.now()}`,
        type: 'withdrawal',
        amount: -amount,
        description: `Withdrawal to ${method} (${accountDetails})`,
        reference: `WD-${Date.now()}`,
        timestamp: new Date(),
        status: 'completed',
      };

      set(state => {
        const newBalance = state.balance - amount;
        const newTransactions = [transaction, ...state.transactions];
        
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
          balance: newBalance,
          pendingBalance: state.pendingBalance,
          transactions: newTransactions,
        }));

        return {
          balance: newBalance,
          transactions: newTransactions,
          isLoading: false,
        };
      });
    } catch (error) {
      set({ error: 'Withdrawal failed', isLoading: false });
      throw error;
    }
  },

  addBonus: async (amount, description) => {
    const transaction: WalletTransaction = {
      id: `wtxn-${Date.now()}`,
      type: 'bonus',
      amount,
      description,
      timestamp: new Date(),
      status: 'completed',
    };

    set(state => {
      const newBalance = state.balance + amount;
      const newTransactions = [transaction, ...state.transactions];
      
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
        balance: newBalance,
        pendingBalance: state.pendingBalance,
        transactions: newTransactions,
      }));

      return {
        balance: newBalance,
        transactions: newTransactions,
      };
    });
  },

  addCashback: async (amount, orderId) => {
    const transaction: WalletTransaction = {
      id: `wtxn-${Date.now()}`,
      type: 'cashback',
      amount,
      description: `${Math.round((amount / 100) * 100)}% cashback on order`,
      orderId,
      timestamp: new Date(),
      status: 'completed',
    };

    set(state => {
      const newBalance = state.balance + amount;
      const newTransactions = [transaction, ...state.transactions];
      
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
        balance: newBalance,
        pendingBalance: state.pendingBalance,
        transactions: newTransactions,
      }));

      return {
        balance: newBalance,
        transactions: newTransactions,
      };
    });
  },

  refund: async (amount, orderId) => {
    const transaction: WalletTransaction = {
      id: `wtxn-${Date.now()}`,
      type: 'refund',
      amount,
      description: `Refund for Order #${orderId}`,
      orderId,
      timestamp: new Date(),
      status: 'completed',
    };

    set(state => {
      const newBalance = state.balance + amount;
      const newTransactions = [transaction, ...state.transactions];
      
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
        balance: newBalance,
        pendingBalance: state.pendingBalance,
        transactions: newTransactions,
      }));

      return {
        balance: newBalance,
        transactions: newTransactions,
      };
    });
  },
}));
