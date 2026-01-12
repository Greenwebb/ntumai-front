import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CancellationPolicy {
  status: string;
  canCancel: boolean;
  cancellationFee: number;
  refundPercentage: number;
  description: string;
}

export interface CancellationRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  orderTotal: number;
  reason: string;
  details?: string;
  requestedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
  cancellationFee: number;
  refundAmount: number;
  processedAt?: Date;
  rejectionReason?: string;
}

interface OrderCancellationState {
  cancellationRequests: CancellationRequest[];
  isLoading: boolean;

  // Actions
  getCancellationPolicy: (orderStatus: string, orderTime: Date) => CancellationPolicy;
  submitCancellation: (
    orderId: string,
    orderNumber: string,
    orderTotal: number,
    orderStatus: string,
    orderTime: Date,
    reason: string,
    details?: string
  ) => Promise<void>;
  processCancellation: (id: string, approved: boolean, rejectionReason?: string) => Promise<void>;
  loadCancellations: () => Promise<void>;
}

const CANCELLATIONS_STORAGE_KEY = '@ntumai_cancellations';

// Cancellation policy based on order status and time
const getCancellationPolicyLogic = (orderStatus: string, orderTime: Date): CancellationPolicy => {
  const now = new Date();
  const minutesSinceOrder = (now.getTime() - orderTime.getTime()) / (1000 * 60);

  switch (orderStatus) {
    case 'pending':
      // Can cancel within 5 minutes for free
      if (minutesSinceOrder <= 5) {
        return {
          status: 'pending',
          canCancel: true,
          cancellationFee: 0,
          refundPercentage: 100,
          description: 'Free cancellation within 5 minutes of order placement.',
        };
      }
      return {
        status: 'pending',
        canCancel: true,
        cancellationFee: 5,
        refundPercentage: 95,
        description: 'K5 cancellation fee applies after 5 minutes.',
      };

    case 'confirmed':
    case 'preparing':
      return {
        status: orderStatus,
        canCancel: true,
        cancellationFee: 15,
        refundPercentage: 85,
        description: 'K15 cancellation fee. Vendor has started preparing your order.',
      };

    case 'picked_up':
    case 'en_route':
      return {
        status: orderStatus,
        canCancel: true,
        cancellationFee: 30,
        refundPercentage: 70,
        description: 'K30 cancellation fee. Tasker is already on the way.',
      };

    case 'arriving':
      return {
        status: orderStatus,
        canCancel: true,
        cancellationFee: 50,
        refundPercentage: 50,
        description: 'K50 cancellation fee. Tasker is arriving soon.',
      };

    case 'delivered':
    case 'completed':
      return {
        status: orderStatus,
        canCancel: false,
        cancellationFee: 0,
        refundPercentage: 0,
        description: 'Order has been delivered. Cannot cancel.',
      };

    case 'cancelled':
      return {
        status: orderStatus,
        canCancel: false,
        cancellationFee: 0,
        refundPercentage: 0,
        description: 'Order is already cancelled.',
      };

    default:
      return {
        status: orderStatus,
        canCancel: false,
        cancellationFee: 0,
        refundPercentage: 0,
        description: 'Cannot cancel at this time.',
      };
  }
};

export const useOrderCancellationStore = create<OrderCancellationState>((set, get) => ({
  cancellationRequests: [],
  isLoading: false,

  getCancellationPolicy: (orderStatus, orderTime) => {
    return getCancellationPolicyLogic(orderStatus, orderTime);
  },

  submitCancellation: async (
    orderId,
    orderNumber,
    orderTotal,
    orderStatus,
    orderTime,
    reason,
    details
  ) => {
    const policy = getCancellationPolicyLogic(orderStatus, orderTime);

    if (!policy.canCancel) {
      throw new Error('This order cannot be cancelled.');
    }

    const cancellationFee = policy.cancellationFee;
    const refundAmount = (orderTotal * policy.refundPercentage) / 100;

    const newRequest: CancellationRequest = {
      id: `cancel_${Date.now()}`,
      orderId,
      orderNumber,
      orderTotal,
      reason,
      details,
      requestedAt: new Date(),
      status: 'pending',
      cancellationFee,
      refundAmount,
    };

    const cancellationRequests = [...get().cancellationRequests, newRequest];
    set({ cancellationRequests });

    try {
      await AsyncStorage.setItem(CANCELLATIONS_STORAGE_KEY, JSON.stringify(cancellationRequests));
    } catch (error) {
      console.error('Failed to save cancellation request:', error);
    }
  },

  processCancellation: async (id, approved, rejectionReason) => {
    const cancellationRequests = get().cancellationRequests.map((req) =>
      req.id === id
        ? {
            ...req,
            status: (approved ? 'approved' : 'rejected') as 'approved' | 'rejected',
            processedAt: new Date(),
            rejectionReason,
          }
        : req
    );

    set({ cancellationRequests });

    try {
      await AsyncStorage.setItem(CANCELLATIONS_STORAGE_KEY, JSON.stringify(cancellationRequests));
    } catch (error) {
      console.error('Failed to process cancellation:', error);
    }
  },

  loadCancellations: async () => {
    set({ isLoading: true });

    try {
      const data = await AsyncStorage.getItem(CANCELLATIONS_STORAGE_KEY);
      
      if (data) {
        const cancellationRequests: CancellationRequest[] = JSON.parse(data, (key, value) => {
          if (key === 'requestedAt' || key === 'processedAt') {
            return value ? new Date(value) : undefined;
          }
          return value;
        });

        set({ cancellationRequests });
      }
    } catch (error) {
      console.error('Failed to load cancellation requests:', error);
    } finally {
      set({ isLoading: false });
    }
  },
}));
