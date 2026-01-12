// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

export interface DeliveryZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number; // meters
  isActive: boolean;
  ordersInZone: number;
  totalEarnings: number;
  averageRating: number;
}

export interface ZoneEvent {
  id: string;
  zoneId: string;
  zoneName: string;
  type: 'enter' | 'exit';
  timestamp: Date;
}

interface GeofencingState {
  zones: DeliveryZone[];
  currentZone: DeliveryZone | null;
  zoneHistory: ZoneEvent[];
  isMonitoring: boolean;
  taskerAvailability: 'online' | 'offline' | 'busy';
  pendingOrders: number;
}

interface GeofencingActions {
  loadZones: () => Promise<void>;
  addZone: (zone: Omit<DeliveryZone, 'id' | 'ordersInZone' | 'totalEarnings' | 'averageRating'>) => Promise<void>;
  removeZone: (zoneId: string) => Promise<void>;
  toggleZoneActive: (zoneId: string) => Promise<void>;
  startMonitoring: () => Promise<void>;
  stopMonitoring: () => void;
  checkPosition: (position: { latitude: number; longitude: number }) => void;
  setAvailability: (status: 'online' | 'offline' | 'busy') => Promise<void>;
  getZonePerformance: (zoneId: string) => DeliveryZone | undefined;
}

const STORAGE_KEY_ZONES = 'ntumai_delivery_zones';
const STORAGE_KEY_ZONE_HISTORY = 'ntumai_zone_history';
const STORAGE_KEY_AVAILABILITY = 'ntumai_tasker_availability';

const MOCK_ZONES: DeliveryZone[] = [
  {
    id: 'zone-1',
    name: 'Lusaka CBD',
    latitude: -15.4167,
    longitude: 28.2833,
    radius: 2000,
    isActive: true,
    ordersInZone: 45,
    totalEarnings: 8100,
    averageRating: 4.7,
  },
  {
    id: 'zone-2',
    name: 'Kabulonga',
    latitude: -15.3833,
    longitude: 28.3167,
    radius: 1500,
    isActive: true,
    ordersInZone: 32,
    totalEarnings: 5280,
    averageRating: 4.8,
  },
];

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export const useGeofencingStore = create<GeofencingState & GeofencingActions>((set, get) => ({
  zones: [],
  currentZone: null,
  zoneHistory: [],
  isMonitoring: false,
  taskerAvailability: 'offline',
  pendingOrders: 0,

  loadZones: async () => {
    try {
      const storedZones = await AsyncStorage.getItem(STORAGE_KEY_ZONES);
      const zones = storedZones ? JSON.parse(storedZones) : MOCK_ZONES;

      const storedHistory = await AsyncStorage.getItem(STORAGE_KEY_ZONE_HISTORY);
      const zoneHistory = storedHistory
        ? JSON.parse(storedHistory).map((event: any) => ({
            ...event,
            timestamp: new Date(event.timestamp),
          }))
        : [];

      const storedAvailability = await AsyncStorage.getItem(STORAGE_KEY_AVAILABILITY);
      const taskerAvailability = storedAvailability || 'offline';

      set({ zones, zoneHistory, taskerAvailability });
    } catch (error) {
      console.error('Failed to load zones:', error);
    }
  },

  addZone: async (zoneData) => {
    const newZone: DeliveryZone = {
      ...zoneData,
      id: `zone-${Date.now()}`,
      ordersInZone: 0,
      totalEarnings: 0,
      averageRating: 0,
    };

    set(state => {
      const updatedZones = [...state.zones, newZone];
      AsyncStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(updatedZones));
      return { zones: updatedZones };
    });
  },

  removeZone: async (zoneId) => {
    set(state => {
      const updatedZones = state.zones.filter(zone => zone.id !== zoneId);
      AsyncStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(updatedZones));
      return { zones: updatedZones };
    });
  },

  toggleZoneActive: async (zoneId) => {
    set(state => {
      const updatedZones = state.zones.map(zone =>
        zone.id === zoneId ? { ...zone, isActive: !zone.isActive } : zone
      );
      AsyncStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(updatedZones));
      return { zones: updatedZones };
    });
  },

  startMonitoring: async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.error('Location permission denied');
        return;
      }

      set({ isMonitoring: true });

      // Start watching position
      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 50, // Update every 50 meters
        },
        (location) => {
          get().checkPosition({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        }
      );
    } catch (error) {
      console.error('Failed to start monitoring:', error);
    }
  },

  stopMonitoring: () => {
    set({ isMonitoring: false });
  },

  checkPosition: (position) => {
    const { zones, currentZone, taskerAvailability } = get();

    // Find which zone the tasker is currently in
    const activeZones = zones.filter(zone => zone.isActive);
    let foundZone: DeliveryZone | null = null;

    for (const zone of activeZones) {
      const distance = calculateDistance(
        position.latitude,
        position.longitude,
        zone.latitude,
        zone.longitude
      );

      if (distance <= zone.radius) {
        foundZone = zone;
        break;
      }
    }

    // Handle zone entry/exit
    if (foundZone && (!currentZone || currentZone.id !== foundZone.id)) {
      // Entered a new zone
      const enterEvent: ZoneEvent = {
        id: `event-${Date.now()}`,
        zoneId: foundZone.id,
        zoneName: foundZone.name,
        type: 'enter',
        timestamp: new Date(),
      };

      set(state => {
        const updatedHistory = [enterEvent, ...state.zoneHistory].slice(0, 50);
        AsyncStorage.setItem(STORAGE_KEY_ZONE_HISTORY, JSON.stringify(updatedHistory));
        return {
          currentZone: foundZone,
          zoneHistory: updatedHistory,
          pendingOrders: foundZone.ordersInZone,
        };
      });

      // Auto-set availability to online when entering a zone
      if (taskerAvailability === 'offline') {
        get().setAvailability('online');
      }
    } else if (!foundZone && currentZone) {
      // Exited a zone
      const exitEvent: ZoneEvent = {
        id: `event-${Date.now()}`,
        zoneId: currentZone.id,
        zoneName: currentZone.name,
        type: 'exit',
        timestamp: new Date(),
      };

      set(state => {
        const updatedHistory = [exitEvent, ...state.zoneHistory].slice(0, 50);
        AsyncStorage.setItem(STORAGE_KEY_ZONE_HISTORY, JSON.stringify(updatedHistory));
        return {
          currentZone: null,
          zoneHistory: updatedHistory,
          pendingOrders: 0,
        };
      });
    }
  },

  setAvailability: async (status) => {
    await AsyncStorage.setItem(STORAGE_KEY_AVAILABILITY, status);
    set({ taskerAvailability: status });
  },

  getZonePerformance: (zoneId) => {
    return get().zones.find(zone => zone.id === zoneId);
  },
}));
