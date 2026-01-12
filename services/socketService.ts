// Real-time communication service using Socket.io
import { io, Socket } from 'socket.io-client';
import { getWebSocketUrl, API_CONFIG } from '@/lib/api/config';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WebSocketEvents {
  'location-update': (data: { taskerId: string; latitude: number; longitude: number; timestamp: string }) => void;
  'message': (data: { chatId: string; senderId: string; message: string; timestamp: string }) => void;
  'job-offer': (data: { jobId: string; pickupLocation: string; dropoffLocation: string; estimatedEarnings: number; expiresIn: number }) => void;
  'order-status': (data: { orderId: string; status: string; timestamp: string }) => void;
  'notification': (data: { id: string; type: string; title: string; message: string; timestamp: string }) => void;
  'typing': (data: { chatId: string; userId: string; isTyping: boolean }) => void;
  'call-incoming': (data: { callId: string; callerId: string; callerName: string; callerPhoto: string }) => void;
  'call-ended': (data: { callId: string; duration: number }) => void;
}

class SocketService {
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private userId: string | null = null;
  private token: string | null = null;

  /**
   * Initialize Socket.io connection
   */
  async connect(userId: string, token: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        // Store credentials
        this.userId = userId;
        this.token = token;

        const wsUrl = getWebSocketUrl();
        
        this.socket = io(wsUrl, {
          auth: {
            token,
            userId,
          },
          ...API_CONFIG.SOCKET_IO,
        });

        // Connection event
        this.socket.on('connect', () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;
          console.log('[SocketService] Connected to server');
          resolve();
        });

        // Disconnection event
        this.socket.on('disconnect', (reason) => {
          this.isConnected = false;
          console.log('[SocketService] Disconnected:', reason);
        });

        // Connection error
        this.socket.on('connect_error', (error) => {
          console.error('[SocketService] Connection error:', error);
          if (this.reconnectAttempts === 0) {
            reject(error);
          }
        });

        // Generic error
        this.socket.on('error', (error) => {
          console.error('[SocketService] Socket error:', error);
        });

        // Reconnection event
        this.socket.on('reconnect', (attemptNumber) => {
          console.log('[SocketService] Reconnected after', attemptNumber, 'attempts');
          this.isConnected = true;
          this.reconnectAttempts = 0;
        });

        // Reconnection attempt event
        this.socket.on('reconnect_attempt', () => {
          this.reconnectAttempts++;
          console.log('[SocketService] Reconnection attempt:', this.reconnectAttempts);
        });

      } catch (error) {
        console.error('[SocketService] Connection setup error:', error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect Socket.io
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
      this.userId = null;
      this.token = null;
      console.log('[SocketService] Disconnected');
    }
  }

  /**
   * Check if connected
   */
  isConnectedStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): {
    isConnected: boolean;
    userId: string | null;
    reconnectAttempts: number;
  } {
    return {
      isConnected: this.isConnected,
      userId: this.userId,
      reconnectAttempts: this.reconnectAttempts,
    };
  }

  /**
   * Subscribe to location updates
   */
  onLocationUpdate(callback: WebSocketEvents['location-update']): void {
    if (this.socket) {
      this.socket.on('location-update', callback);
    }
  }

  /**
   * Subscribe to messages
   */
  onMessage(callback: WebSocketEvents['message']): void {
    if (this.socket) {
      this.socket.on('message', callback);
    }
  }

  /**
   * Subscribe to job offers
   */
  onJobOffer(callback: WebSocketEvents['job-offer']): void {
    if (this.socket) {
      this.socket.on('job-offer', callback);
    }
  }

  /**
   * Subscribe to order status updates
   */
  onOrderStatus(callback: WebSocketEvents['order-status']): void {
    if (this.socket) {
      this.socket.on('order-status', callback);
    }
  }

  /**
   * Subscribe to notifications
   */
  onNotification(callback: WebSocketEvents['notification']): void {
    if (this.socket) {
      this.socket.on('notification', callback);
    }
  }

  /**
   * Subscribe to typing indicators
   */
  onTyping(callback: WebSocketEvents['typing']): void {
    if (this.socket) {
      this.socket.on('typing', callback);
    }
  }

  /**
   * Subscribe to incoming calls
   */
  onCallIncoming(callback: WebSocketEvents['call-incoming']): void {
    if (this.socket) {
      this.socket.on('call-incoming', callback);
    }
  }

  /**
   * Subscribe to call ended
   */
  onCallEnded(callback: WebSocketEvents['call-ended']): void {
    if (this.socket) {
      this.socket.on('call-ended', callback);
    }
  }

  /**
   * Emit location update
   */
  emitLocationUpdate(latitude: number, longitude: number): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('location-update', {
        latitude,
        longitude,
        timestamp: new Date().toISOString(),
      });
    } else {
      console.warn('[SocketService] Cannot emit location update: socket not connected');
    }
  }

  /**
   * Emit message
   */
  emitMessage(chatId: string, message: string, attachments?: string[]): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('message', {
        chatId,
        message,
        attachments,
        timestamp: new Date().toISOString(),
      });
    } else {
      console.warn('[SocketService] Cannot emit message: socket not connected');
    }
  }

  /**
   * Emit typing indicator
   */
  emitTyping(chatId: string, isTyping: boolean): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing', {
        chatId,
        isTyping,
      });
    }
  }

  /**
   * Accept job offer
   */
  acceptJobOffer(jobId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('job-accept', { jobId });
    } else {
      console.warn('[SocketService] Cannot accept job: socket not connected');
    }
  }

  /**
   * Reject job offer
   */
  rejectJobOffer(jobId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('job-reject', { jobId });
    } else {
      console.warn('[SocketService] Cannot reject job: socket not connected');
    }
  }

  /**
   * Initiate call
   */
  initiateCall(recipientId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('call-initiate', { recipientId });
    } else {
      console.warn('[SocketService] Cannot initiate call: socket not connected');
    }
  }

  /**
   * End call
   */
  endCall(callId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('call-end', { callId });
    }
  }

  /**
   * Unsubscribe from event
   */
  off(event: string): void {
    if (this.socket) {
      this.socket.off(event);
    }
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event?: string): void {
    if (this.socket) {
      if (event) {
        this.socket.removeAllListeners(event);
      } else {
        this.socket.removeAllListeners();
      }
    }
  }

  /**
   * Emit custom event
   */
  emit(event: string, data?: any): void {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    } else {
      console.warn(`[SocketService] Cannot emit ${event}: socket not connected`);
    }
  }

  /**
   * Listen to custom event
   */
  on(event: string, callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  /**
   * Listen to custom event once
   */
  once(event: string, callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.once(event, callback);
    }
  }
}

// Export singleton instance
export const socketService = new SocketService();
