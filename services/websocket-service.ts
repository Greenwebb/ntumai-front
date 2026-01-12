import { create } from 'zustand';

export type WebSocketEvent = 
  | 'location_update'
  | 'order_status_update'
  | 'new_order'
  | 'order_assigned'
  | 'message_received';

interface LocationUpdate {
  orderId: string;
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  timestamp: Date;
}

interface OrderStatusUpdate {
  orderId: string;
  status: string;
  timestamp: Date;
}

interface WebSocketMessage {
  event: WebSocketEvent;
  data: any;
}

interface WebSocketState {
  isConnected: boolean;
  isConnecting: boolean;
  lastError: string | null;
  reconnectAttempts: number;
  
  // Actions
  connect: () => void;
  disconnect: () => void;
  send: (event: WebSocketEvent, data: any) => void;
  subscribe: (event: WebSocketEvent, callback: (data: any) => void) => () => void;
}

// Mock WebSocket URL (replace with actual WebSocket server URL)
const WS_URL = 'wss://api.ntumai.com/ws';
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;

let ws: WebSocket | null = null;
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
const eventListeners = new Map<WebSocketEvent, Set<(data: any) => void>>();

export const useWebSocketStore = create<WebSocketState>((set, get) => ({
  isConnected: false,
  isConnecting: false,
  lastError: null,
  reconnectAttempts: 0,

  connect: () => {
    const { isConnected, isConnecting, reconnectAttempts } = get();
    
    if (isConnected || isConnecting) {
      return;
    }

    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      set({ lastError: 'Max reconnection attempts reached' });
      return;
    }

    set({ isConnecting: true, lastError: null });

    try {
      // For demo purposes, simulate WebSocket connection
      // In production, use: ws = new WebSocket(WS_URL);
      
      // Simulate connection success after 1 second
      setTimeout(() => {
        set({
          isConnected: true,
          isConnecting: false,
          reconnectAttempts: 0,
        });
        
        console.log('WebSocket connected (simulated)');
        
        // Start simulated updates
        startSimulatedUpdates();
      }, 1000);

      // In production, implement actual WebSocket event handlers:
      /*
      ws = new WebSocket(WS_URL);
      
      ws.onopen = () => {
        set({
          isConnected: true,
          isConnecting: false,
          reconnectAttempts: 0,
        });
        console.log('WebSocket connected');
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          const listeners = eventListeners.get(message.event);
          
          if (listeners) {
            listeners.forEach((callback) => callback(message.data));
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        set({ lastError: 'Connection error' });
      };

      ws.onclose = () => {
        set({ isConnected: false });
        console.log('WebSocket disconnected');
        
        // Attempt to reconnect
        const { reconnectAttempts } = get();
        set({ reconnectAttempts: reconnectAttempts + 1 });
        
        reconnectTimeout = setTimeout(() => {
          get().connect();
        }, RECONNECT_DELAY);
      };
      */
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      set({
        isConnecting: false,
        lastError: 'Failed to connect',
      });
    }
  },

  disconnect: () => {
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout);
      reconnectTimeout = null;
    }

    if (ws) {
      ws.close();
      ws = null;
    }

    set({
      isConnected: false,
      isConnecting: false,
      reconnectAttempts: 0,
    });
  },

  send: (event: WebSocketEvent, data: any) => {
    const { isConnected } = get();
    
    if (!isConnected) {
      console.warn('Cannot send message: WebSocket not connected');
      return;
    }

    const message: WebSocketMessage = { event, data };
    
    // In production: ws?.send(JSON.stringify(message));
    console.log('WebSocket send (simulated):', message);
  },

  subscribe: (event: WebSocketEvent, callback: (data: any) => void) => {
    if (!eventListeners.has(event)) {
      eventListeners.set(event, new Set());
    }
    
    eventListeners.get(event)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      eventListeners.get(event)?.delete(callback);
    };
  },
}));

// Simulated updates for demo purposes
let updateInterval: ReturnType<typeof setInterval> | null = null;

function startSimulatedUpdates() {
  if (updateInterval) {
    clearInterval(updateInterval);
  }

  // Simulate location updates every 3 seconds
  updateInterval = setInterval(() => {
    const listeners = eventListeners.get('location_update');
    
    if (listeners && listeners.size > 0) {
      const mockLocation: LocationUpdate = {
        orderId: 'ORD-001',
        latitude: -15.4167 + (Math.random() - 0.5) * 0.01,
        longitude: 28.2833 + (Math.random() - 0.5) * 0.01,
        heading: Math.random() * 360,
        speed: 20 + Math.random() * 20,
        timestamp: new Date(),
      };
      
      listeners.forEach((callback) => callback(mockLocation));
    }
  }, 3000);
}

// Cleanup on module unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    if (updateInterval) {
      clearInterval(updateInterval);
    }
    useWebSocketStore.getState().disconnect();
  });
}
