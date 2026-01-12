// @ts-nocheck
import { create } from 'zustand';

export interface WidgetOrder {
  id: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'picked_up' | 'en_route' | 'arriving' | 'delivered';
  taskerName: string;
  taskerPhone: string;
  estimatedArrival: Date;
  currentLocation?: { latitude: number; longitude: number };
  deliveryAddress: string;
}

interface OrderWidgetState {
  isVisible: boolean;
  isExpanded: boolean;
  activeOrder: WidgetOrder | null;
}

interface OrderWidgetActions {
  showWidget: (order: WidgetOrder) => void;
  hideWidget: () => void;
  toggleExpanded: () => void;
  updateOrderStatus: (status: WidgetOrder['status']) => void;
  updateETA: (eta: Date) => void;
  updateLocation: (location: { latitude: number; longitude: number }) => void;
}

export const useOrderWidgetStore = create<OrderWidgetState & OrderWidgetActions>((set, get) => ({
  isVisible: false,
  isExpanded: false,
  activeOrder: null,

  showWidget: (order) => {
    set({ isVisible: true, activeOrder: order, isExpanded: false });
  },

  hideWidget: () => {
    set({ isVisible: false, activeOrder: null, isExpanded: false });
  },

  toggleExpanded: () => {
    set(state => ({ isExpanded: !state.isExpanded }));
  },

  updateOrderStatus: (status) => {
    set(state => {
      if (!state.activeOrder) return state;
      return {
        activeOrder: { ...state.activeOrder, status },
      };
    });
  },

  updateETA: (eta) => {
    set(state => {
      if (!state.activeOrder) return state;
      return {
        activeOrder: { ...state.activeOrder, estimatedArrival: eta },
      };
    });
  },

  updateLocation: (location) => {
    set(state => {
      if (!state.activeOrder) return state;
      return {
        activeOrder: { ...state.activeOrder, currentLocation: location },
      };
    });
  },
}));
