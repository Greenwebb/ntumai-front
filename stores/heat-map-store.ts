// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DemandLevel = 'hot' | 'warm' | 'cold';
export type ServiceType = 'all' | 'delivery' | 'marketplace' | 'errands';

export interface DemandZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  demandLevel: DemandLevel;
  activeOrders: number;
  availableTaskers: number;
  estimatedEarnings: number; // per hour
  peakHours: string;
  serviceTypes: ServiceType[];
}

interface HeatMapState {
  zones: DemandZone[];
  selectedServiceType: ServiceType;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

interface HeatMapActions {
  loadZones: () => Promise<void>;
  refreshZones: () => Promise<void>;
  setServiceType: (type: ServiceType) => void;
  getFilteredZones: () => DemandZone[];
}

const STORAGE_KEY_ZONES = 'ntumai_demand_zones';

const MOCK_ZONES: DemandZone[] = [
  {
    id: 'zone-1',
    name: 'Lusaka CBD',
    latitude: -15.4167,
    longitude: 28.2833,
    radius: 2000,
    demandLevel: 'hot',
    activeOrders: 45,
    availableTaskers: 12,
    estimatedEarnings: 180,
    peakHours: '12 PM - 2 PM, 6 PM - 8 PM',
    serviceTypes: ['all', 'delivery', 'marketplace', 'errands'],
  },
  {
    id: 'zone-2',
    name: 'Kabulonga',
    latitude: -15.3833,
    longitude: 28.3167,
    radius: 1500,
    demandLevel: 'hot',
    activeOrders: 38,
    availableTaskers: 8,
    estimatedEarnings: 165,
    peakHours: '11 AM - 1 PM, 5 PM - 7 PM',
    serviceTypes: ['all', 'delivery', 'marketplace'],
  },
  {
    id: 'zone-3',
    name: 'Woodlands',
    latitude: -15.4333,
    longitude: 28.3167,
    radius: 1800,
    demandLevel: 'warm',
    activeOrders: 28,
    availableTaskers: 15,
    estimatedEarnings: 120,
    peakHours: '12 PM - 2 PM',
    serviceTypes: ['all', 'delivery', 'errands'],
  },
  {
    id: 'zone-4',
    name: 'Chilenje',
    latitude: -15.4500,
    longitude: 28.3000,
    radius: 1600,
    demandLevel: 'warm',
    activeOrders: 22,
    availableTaskers: 10,
    estimatedEarnings: 95,
    peakHours: '1 PM - 3 PM, 6 PM - 8 PM',
    serviceTypes: ['all', 'delivery', 'marketplace'],
  },
  {
    id: 'zone-5',
    name: 'Chelston',
    latitude: -15.3667,
    longitude: 28.3500,
    radius: 1400,
    demandLevel: 'warm',
    activeOrders: 25,
    availableTaskers: 12,
    estimatedEarnings: 110,
    peakHours: '12 PM - 2 PM, 7 PM - 9 PM',
    serviceTypes: ['all', 'delivery', 'marketplace'],
  },
  {
    id: 'zone-6',
    name: 'Roma',
    latitude: -15.4833,
    longitude: 28.2667,
    radius: 1200,
    demandLevel: 'cold',
    activeOrders: 12,
    availableTaskers: 18,
    estimatedEarnings: 65,
    peakHours: '1 PM - 3 PM',
    serviceTypes: ['all', 'delivery'],
  },
  {
    id: 'zone-7',
    name: 'Matero',
    latitude: -15.4667,
    longitude: 28.2500,
    radius: 1500,
    demandLevel: 'cold',
    activeOrders: 15,
    availableTaskers: 20,
    estimatedEarnings: 70,
    peakHours: '12 PM - 2 PM',
    serviceTypes: ['all', 'delivery', 'errands'],
  },
  {
    id: 'zone-8',
    name: 'Kalingalinga',
    latitude: -15.4000,
    longitude: 28.3333,
    radius: 1300,
    demandLevel: 'warm',
    activeOrders: 20,
    availableTaskers: 9,
    estimatedEarnings: 100,
    peakHours: '11 AM - 1 PM, 6 PM - 8 PM',
    serviceTypes: ['all', 'delivery', 'marketplace'],
  },
];

export const useHeatMapStore = create<HeatMapState & HeatMapActions>((set, get) => ({
  zones: [],
  selectedServiceType: 'all',
  isLoading: false,
  error: null,
  lastUpdated: null,

  loadZones: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      const stored = await AsyncStorage.getItem(STORAGE_KEY_ZONES);
      const zones = stored ? JSON.parse(stored) : MOCK_ZONES;

      set({ zones, isLoading: false, lastUpdated: new Date() });
    } catch (error) {
      set({ error: 'Failed to load demand zones', isLoading: false });
    }
  },

  refreshZones: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Simulate updated demand data
      const updatedZones = MOCK_ZONES.map(zone => ({
        ...zone,
        activeOrders: zone.activeOrders + Math.floor(Math.random() * 10) - 5,
        availableTaskers: Math.max(1, zone.availableTaskers + Math.floor(Math.random() * 6) - 3),
      }));

      await AsyncStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(updatedZones));
      set({ zones: updatedZones, isLoading: false, lastUpdated: new Date() });
    } catch (error) {
      set({ error: 'Failed to refresh demand zones', isLoading: false });
    }
  },

  setServiceType: (type) => {
    set({ selectedServiceType: type });
  },

  getFilteredZones: () => {
    const { zones, selectedServiceType } = get();
    if (selectedServiceType === 'all') {
      return zones;
    }
    return zones.filter(zone => zone.serviceTypes.includes(selectedServiceType));
  },
}));
