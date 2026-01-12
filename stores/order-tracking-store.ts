// @ts-nocheck
import { create } from 'zustand';

export interface Location {
  latitude: number;
  longitude: number;
}

export interface TrackingUpdate {
  id: string;
  timestamp: Date;
  status: string;
  location?: Location;
  message: string;
}

export interface ActiveTracking {
  orderId: string;
  orderType: 'delivery' | 'marketplace';
  status: 'pending' | 'confirmed' | 'preparing' | 'picked_up' | 'en_route' | 'arriving' | 'delivered';
  taskerName: string;
  taskerPhone: string;
  taskerPhoto?: string;
  taskerRating: number;
  vehicleType: 'bicycle' | 'motorcycle' | 'car';
  currentLocation: Location;
  pickupLocation: Location;
  deliveryLocation: Location;
  estimatedArrival: Date;
  distanceRemaining: number; // in km
  updates: TrackingUpdate[];
}

interface OrderTrackingState {
  activeTracking: ActiveTracking | null;
  isLoading: boolean;
  error: string | null;
}

interface OrderTrackingActions {
  loadTracking: (orderId: string) => Promise<void>;
  updateTaskerLocation: (location: Location) => void;
  updateStatus: (status: ActiveTracking['status']) => void;
  clearTracking: () => void;
  simulateMovement: () => void;
}

// Mock data for Lusaka locations
const LUSAKA_CENTER: Location = { latitude: -15.4167, longitude: 28.2833 };
const MOCK_PICKUP: Location = { latitude: -15.4200, longitude: 28.2900 };
const MOCK_DELIVERY: Location = { latitude: -15.4100, longitude: 28.2750 };

const MOCK_TRACKING: ActiveTracking = {
  orderId: 'ORD-001',
  orderType: 'marketplace',
  status: 'en_route',
  taskerName: 'Joseph Banda',
  taskerPhone: '+260 97X XXX XXX',
  taskerPhoto: undefined,
  taskerRating: 4.8,
  vehicleType: 'motorcycle',
  currentLocation: { latitude: -15.4180, longitude: 28.2850 },
  pickupLocation: MOCK_PICKUP,
  deliveryLocation: MOCK_DELIVERY,
  estimatedArrival: new Date(Date.now() + 12 * 60 * 1000), // 12 minutes
  distanceRemaining: 2.3,
  updates: [
    {
      id: 'upd-001',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      status: 'confirmed',
      message: 'Order confirmed by vendor',
    },
    {
      id: 'upd-002',
      timestamp: new Date(Date.now() - 20 * 60 * 1000),
      status: 'preparing',
      location: MOCK_PICKUP,
      message: 'Vendor is preparing your order',
    },
    {
      id: 'upd-003',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      status: 'picked_up',
      location: MOCK_PICKUP,
      message: 'Joseph picked up your order',
    },
    {
      id: 'upd-004',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      status: 'en_route',
      location: { latitude: -15.4180, longitude: 28.2850 },
      message: 'On the way to your location',
    },
  ],
};

export const useOrderTrackingStore = create<OrderTrackingState & OrderTrackingActions>((set, get) => ({
  activeTracking: null,
  isLoading: false,
  error: null,

  loadTracking: async (orderId: string) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      set({ activeTracking: { ...MOCK_TRACKING, orderId }, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load tracking data', isLoading: false });
    }
  },

  updateTaskerLocation: (location: Location) => {
    set(state => {
      if (!state.activeTracking) return state;
      
      // Calculate new distance and ETA
      const distance = calculateDistance(location, state.activeTracking.deliveryLocation);
      const eta = new Date(Date.now() + (distance / 0.5) * 60 * 1000); // Assume 30km/h avg speed
      
      return {
        activeTracking: {
          ...state.activeTracking,
          currentLocation: location,
          distanceRemaining: distance,
          estimatedArrival: eta,
        },
      };
    });
  },

  updateStatus: (status: ActiveTracking['status']) => {
    set(state => {
      if (!state.activeTracking) return state;
      
      const statusMessages: Record<string, string> = {
        confirmed: 'Order confirmed by vendor',
        preparing: 'Vendor is preparing your order',
        picked_up: `${state.activeTracking.taskerName} picked up your order`,
        en_route: 'On the way to your location',
        arriving: 'Almost there! Arriving in 2 minutes',
        delivered: 'Order delivered successfully',
      };
      
      const newUpdate: TrackingUpdate = {
        id: `upd-${Date.now()}`,
        timestamp: new Date(),
        status,
        location: state.activeTracking.currentLocation,
        message: statusMessages[status] || `Status updated to ${status}`,
      };
      
      return {
        activeTracking: {
          ...state.activeTracking,
          status,
          updates: [...state.activeTracking.updates, newUpdate],
        },
      };
    });
  },

  clearTracking: () => {
    set({ activeTracking: null });
  },

  simulateMovement: () => {
    const { activeTracking, updateTaskerLocation, updateStatus } = get();
    if (!activeTracking) return;
    
    // Move towards delivery location
    const current = activeTracking.currentLocation;
    const target = activeTracking.deliveryLocation;
    
    const step = 0.001; // Small step for simulation
    const newLat = current.latitude + (target.latitude - current.latitude) * 0.1;
    const newLng = current.longitude + (target.longitude - current.longitude) * 0.1;
    
    updateTaskerLocation({ latitude: newLat, longitude: newLng });
    
    // Check if arriving
    const distance = calculateDistance({ latitude: newLat, longitude: newLng }, target);
    if (distance < 0.3 && activeTracking.status === 'en_route') {
      updateStatus('arriving');
    } else if (distance < 0.05 && activeTracking.status === 'arriving') {
      updateStatus('delivered');
    }
  },
}));

// Helper function to calculate distance between two points (Haversine formula)
function calculateDistance(point1: Location, point2: Location): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(point2.latitude - point1.latitude);
  const dLon = toRad(point2.longitude - point1.longitude);
  const lat1 = toRad(point1.latitude);
  const lat2 = toRad(point2.latitude);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
