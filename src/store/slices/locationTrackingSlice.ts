/**
 * Location Tracking Store
 * 
 * Handles real-time location updates for drivers/taskers using WebSocket connections.
 * This store manages:
 * - WebSocket connection lifecycle
 * - Real-time location updates from backend
 * - Location history and tracking state
 * - Connection status and error handling
 * 
 * Usage:
 * ```typescript
 * const { startTracking, stopTracking, driverLocation } = useLocationTrackingStore();
 * 
 * // Start tracking a driver
 * startTracking('driver_123');
 * 
 * // Stop tracking
 * stopTracking();
 * ```
 */

import { create } from 'zustand';

interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

interface LocationUpdate {
  driverId: string;
  location: Location;
  heading?: number; // Direction in degrees (0-360)
  speed?: number; // Speed in km/h
}

interface LocationTrackingState {
  // Connection state
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  
  // Tracking state
  activeDriverId: string | null;
  driverLocation: Location | null;
  locationHistory: Location[];
  lastUpdate: number | null;
  
  // Driver info
  driverHeading: number | null;
  driverSpeed: number | null;
  
  // WebSocket instance (not exposed in state, managed internally)
  ws: WebSocket | null;
  
  // Actions
  startTracking: (driverId: string) => void;
  stopTracking: () => void;
  updateLocation: (update: LocationUpdate) => void;
  clearHistory: () => void;
  setError: (error: string | null) => void;
}

// WebSocket URL from environment or default to localhost
const WS_BASE_URL = process.env.EXPO_PUBLIC_WS_BASE_URL || 'ws://localhost:3000';

export const useLocationTrackingStore = create<LocationTrackingState>((set, get) => ({
  // Initial state
  isConnected: false,
  isConnecting: false,
  error: null,
  activeDriverId: null,
  driverLocation: null,
  locationHistory: [],
  lastUpdate: null,
  driverHeading: null,
  driverSpeed: null,
  ws: null,

  /**
   * Start tracking a driver's location
   * Opens WebSocket connection and subscribes to location updates
   */
  startTracking: (driverId: string) => {
    const state = get();
    
    // If already tracking this driver, do nothing
    if (state.activeDriverId === driverId && state.isConnected) {
      return;
    }
    
    // Stop existing tracking if any
    if (state.ws) {
      state.ws.close();
    }
    
    // Clear previous data
    set({
      activeDriverId: driverId,
      isConnecting: true,
      error: null,
      driverLocation: null,
      locationHistory: [],
      lastUpdate: null,
      driverHeading: null,
      driverSpeed: null,
    });
    
    try {
      // Create WebSocket connection
      const ws = new WebSocket(`${WS_BASE_URL}/tracking/${driverId}`);
      
      ws.onopen = () => {
        console.log(`[LocationTracking] Connected to driver ${driverId}`);
        set({
          isConnected: true,
          isConnecting: false,
          error: null,
          ws,
        });
      };
      
      ws.onmessage = (event) => {
        try {
          const update: LocationUpdate = JSON.parse(event.data);
          
          // Update location in store
          get().updateLocation(update);
        } catch (error) {
          console.error('[LocationTracking] Failed to parse location update:', error);
          set({ error: 'Failed to parse location data' });
        }
      };
      
      ws.onerror = (error) => {
        console.error('[LocationTracking] WebSocket error:', error);
        set({
          isConnected: false,
          isConnecting: false,
          error: 'Connection error occurred',
        });
      };
      
      ws.onclose = () => {
        console.log('[LocationTracking] WebSocket closed');
        set({
          isConnected: false,
          isConnecting: false,
          ws: null,
        });
      };
      
      set({ ws });
    } catch (error) {
      console.error('[LocationTracking] Failed to create WebSocket:', error);
      set({
        isConnecting: false,
        error: 'Failed to connect to tracking service',
      });
    }
  },

  /**
   * Stop tracking and close WebSocket connection
   */
  stopTracking: () => {
    const state = get();
    
    if (state.ws) {
      state.ws.close();
    }
    
    set({
      isConnected: false,
      isConnecting: false,
      activeDriverId: null,
      ws: null,
    });
  },

  /**
   * Update driver location from WebSocket message
   */
  updateLocation: (update: LocationUpdate) => {
    const state = get();
    
    // Only process updates for the active driver
    if (update.driverId !== state.activeDriverId) {
      return;
    }
    
    const newLocation: Location = {
      latitude: update.location.latitude,
      longitude: update.location.longitude,
      timestamp: update.location.timestamp || Date.now(),
    };
    
    // Add to history (keep last 50 points)
    const newHistory = [...state.locationHistory, newLocation].slice(-50);
    
    set({
      driverLocation: newLocation,
      locationHistory: newHistory,
      lastUpdate: Date.now(),
      driverHeading: update.heading ?? state.driverHeading,
      driverSpeed: update.speed ?? state.driverSpeed,
    });
  },

  /**
   * Clear location history
   */
  clearHistory: () => {
    set({
      locationHistory: [],
    });
  },

  /**
   * Set error message
   */
  setError: (error: string | null) => {
    set({ error });
  },
}));

/**
 * Mock location tracking for development/demo
 * Simulates driver movement along a route
 */
export function useMockLocationTracking(driverId: string, destination: Location) {
  const { updateLocation } = useLocationTrackingStore();
  
  // Start position (slightly offset from destination)
  const startLat = destination.latitude - 0.01;
  const startLng = destination.longitude - 0.01;
  
  let currentLat = startLat;
  let currentLng = startLng;
  let step = 0;
  
  const interval = setInterval(() => {
    // Move towards destination
    const latDiff = destination.latitude - currentLat;
    const lngDiff = destination.longitude - currentLng;
    
    // Move 10% closer each update
    currentLat += latDiff * 0.1;
    currentLng += lngDiff * 0.1;
    
    // Calculate heading (direction of movement)
    const heading = Math.atan2(lngDiff, latDiff) * (180 / Math.PI);
    
    // Simulate speed (20-40 km/h)
    const speed = 20 + Math.random() * 20;
    
    updateLocation({
      driverId,
      location: {
        latitude: currentLat,
        longitude: currentLng,
        timestamp: Date.now(),
      },
      heading: (heading + 360) % 360,
      speed,
    });
    
    step++;
    
    // Stop after 20 updates (reached destination)
    if (step >= 20) {
      clearInterval(interval);
    }
  }, 3000); // Update every 3 seconds
  
  return () => clearInterval(interval);
}
