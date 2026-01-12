// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type PaymentMethodType = 'mobile_money' | 'card' | 'wallet' | 'cash';
export type MobileMoneyProvider = 'mtn' | 'airtel' | 'zamtel';

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  provider?: MobileMoneyProvider;
  label: string;
  details: string; // Masked phone or card number
  isDefault: boolean;
  icon: string;
  color: string;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  amount: number;
  fee: number;
  total: number;
  method: PaymentMethodType;
  provider?: MobileMoneyProvider;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  timestamp: Date;
  reference: string;
  receipt?: string;
}

interface PaymentState {
  paymentMethods: PaymentMethod[];
  transactions: PaymentTransaction[];
  selectedMethod: PaymentMethod | null;
  isProcessing: boolean;
  error: string | null;
}

interface PaymentActions {
  loadPaymentMethods: () => Promise<void>;
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => Promise<void>;
  removePaymentMethod: (id: string) => Promise<void>;
  setDefaultMethod: (id: string) => Promise<void>;
  selectMethod: (method: PaymentMethod) => void;
  processPayment: (orderId: string, amount: number) => Promise<PaymentTransaction>;
  loadTransactions: () => Promise<void>;
  getTransactionReceipt: (transactionId: string) => PaymentTransaction | undefined;
}

const STORAGE_KEY_METHODS = 'ntumai_payment_methods';
const STORAGE_KEY_TRANSACTIONS = 'ntumai_payment_transactions';

const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'pm-001',
    type: 'mobile_money',
    provider: 'mtn',
    label: 'MTN Mobile Money',
    details: '097X XXX X89',
    isDefault: true,
    icon: 'smartphone',
    color: '#FFCC00',
  },
  {
    id: 'pm-002',
    type: 'mobile_money',
    provider: 'airtel',
    label: 'Airtel Money',
    details: '096X XXX X45',
    isDefault: false,
    icon: 'smartphone',
    color: '#FF0000',
  },
  {
    id: 'pm-003',
    type: 'card',
    label: 'Visa Card',
    details: '**** **** **** 4532',
    isDefault: false,
    icon: 'credit-card',
    color: '#1A1F71',
  },
  {
    id: 'pm-004',
    type: 'cash',
    label: 'Cash on Delivery',
    details: 'Pay when you receive',
    isDefault: false,
    icon: 'dollar-sign',
    color: '#22C55E',
  },
];

const MOCK_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'txn-pay-001',
    orderId: 'ORD-123',
    amount: 150,
    fee: 5,
    total: 155,
    method: 'mobile_money',
    provider: 'mtn',
    status: 'completed',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    reference: 'MTN-REF-789456',
  },
  {
    id: 'txn-pay-002',
    orderId: 'ORD-124',
    amount: 85,
    fee: 3,
    total: 88,
    method: 'card',
    status: 'completed',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    reference: 'CARD-REF-456123',
  },
  {
    id: 'txn-pay-003',
    orderId: 'ORD-125',
    amount: 200,
    fee: 0,
    total: 200,
    method: 'cash',
    status: 'completed',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    reference: 'CASH-REF-123789',
  },
];

export const usePaymentStore = create<PaymentState & PaymentActions>((set, get) => ({
  paymentMethods: [],
  transactions: [],
  selectedMethod: null,
  isProcessing: false,
  error: null,

  loadPaymentMethods: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_METHODS);
      const methods = stored ? JSON.parse(stored) : DEFAULT_PAYMENT_METHODS;
      const defaultMethod = methods.find((m: PaymentMethod) => m.isDefault) || methods[0];
      set({ paymentMethods: methods, selectedMethod: defaultMethod });
    } catch (error) {
      set({ error: 'Failed to load payment methods' });
    }
  },

  addPaymentMethod: async (method) => {
    try {
      const newMethod: PaymentMethod = {
        ...method,
        id: `pm-${Date.now()}`,
      };
      
      set(state => {
        const updatedMethods = [...state.paymentMethods, newMethod];
        AsyncStorage.setItem(STORAGE_KEY_METHODS, JSON.stringify(updatedMethods));
        return { paymentMethods: updatedMethods };
      });
    } catch (error) {
      set({ error: 'Failed to add payment method' });
    }
  },

  removePaymentMethod: async (id) => {
    try {
      set(state => {
        const updatedMethods = state.paymentMethods.filter(m => m.id !== id);
        AsyncStorage.setItem(STORAGE_KEY_METHODS, JSON.stringify(updatedMethods));
        return { paymentMethods: updatedMethods };
      });
    } catch (error) {
      set({ error: 'Failed to remove payment method' });
    }
  },

  setDefaultMethod: async (id) => {
    try {
      set(state => {
        const updatedMethods = state.paymentMethods.map(m => ({
          ...m,
          isDefault: m.id === id,
        }));
        const defaultMethod = updatedMethods.find(m => m.id === id);
        AsyncStorage.setItem(STORAGE_KEY_METHODS, JSON.stringify(updatedMethods));
        return { paymentMethods: updatedMethods, selectedMethod: defaultMethod || null };
      });
    } catch (error) {
      set({ error: 'Failed to set default method' });
    }
  },

  selectMethod: (method) => {
    set({ selectedMethod: method });
  },

  processPayment: async (orderId, amount) => {
    const { selectedMethod } = get();
    if (!selectedMethod) {
      throw new Error('No payment method selected');
    }

    set({ isProcessing: true, error: null });

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Calculate fee based on method
      let fee = 0;
      if (selectedMethod.type === 'mobile_money') {
        fee = Math.round(amount * 0.03); // 3% fee
      } else if (selectedMethod.type === 'card') {
        fee = Math.round(amount * 0.035); // 3.5% fee
      }

      const transaction: PaymentTransaction = {
        id: `txn-pay-${Date.now()}`,
        orderId,
        amount,
        fee,
        total: amount + fee,
        method: selectedMethod.type,
        provider: selectedMethod.provider,
        status: 'completed',
        timestamp: new Date(),
        reference: `${selectedMethod.type.toUpperCase()}-REF-${Date.now()}`,
      };

      set(state => {
        const updatedTransactions = [transaction, ...state.transactions];
        AsyncStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(updatedTransactions));
        return { transactions: updatedTransactions, isProcessing: false };
      });

      return transaction;
    } catch (error) {
      set({ isProcessing: false, error: 'Payment failed. Please try again.' });
      throw error;
    }
  },

  loadTransactions: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_TRANSACTIONS);
      const transactions = stored ? JSON.parse(stored) : MOCK_TRANSACTIONS;
      
      // Parse dates
      const parsedTransactions = transactions.map((t: any) => ({
        ...t,
        timestamp: new Date(t.timestamp),
      }));
      
      set({ transactions: parsedTransactions });
    } catch (error) {
      set({ error: 'Failed to load transactions' });
    }
  },

  getTransactionReceipt: (transactionId) => {
    return get().transactions.find(t => t.id === transactionId);
  },
}));
