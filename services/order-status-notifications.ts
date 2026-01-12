// @ts-nocheck
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Check if we're running in Expo Go
const isExpoGo = Constants.appOwnership === 'expo';

// Only import expo-notifications if not in Expo Go on native platforms
let Notifications: any = null;

// Lazy load notifications to avoid crash in Expo Go
async function getNotifications() {
  if (Notifications) return Notifications;
  if (Platform.OS === 'web' || isExpoGo) return null;
  
  try {
    Notifications = await import('expo-notifications');
    return Notifications;
  } catch (e) {
    console.warn('expo-notifications not available:', e);
    return null;
  }
}

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'en_route'
  | 'arriving'
  | 'delivered'
  | 'cancelled';

interface OrderStatusConfig {
  title: string;
  body: string;
  icon: string;
  color: string;
  sound: boolean;
  vibrate: boolean;
}

const STATUS_CONFIGS: Record<OrderStatus, OrderStatusConfig> = {
  pending: {
    title: 'Order Received',
    body: 'Your order has been received and is awaiting confirmation.',
    icon: 'clock',
    color: '#F59E0B',
    sound: true,
    vibrate: false,
  },
  confirmed: {
    title: 'Order Confirmed! ✓',
    body: 'Great news! Your order has been confirmed by the vendor.',
    icon: 'check-circle',
    color: '#009688',
    sound: true,
    vibrate: true,
  },
  preparing: {
    title: 'Preparing Your Order',
    body: 'The vendor is now preparing your order.',
    icon: 'package',
    color: '#009688',
    sound: true,
    vibrate: false,
  },
  ready_for_pickup: {
    title: 'Ready for Pickup',
    body: 'Your order is ready and waiting for a tasker.',
    icon: 'shopping-bag',
    color: '#009688',
    sound: true,
    vibrate: false,
  },
  picked_up: {
    title: 'Order Picked Up! 🚴',
    body: 'A tasker has picked up your order and is on the way.',
    icon: 'truck',
    color: '#009688',
    sound: true,
    vibrate: true,
  },
  en_route: {
    title: 'On the Way',
    body: 'Your order is en route to your location.',
    icon: 'navigation',
    color: '#009688',
    sound: false,
    vibrate: false,
  },
  arriving: {
    title: 'Almost There! 📍',
    body: 'Your tasker is arriving in a few minutes.',
    icon: 'map-pin',
    color: '#22C55E',
    sound: true,
    vibrate: true,
  },
  delivered: {
    title: 'Delivered! 🎉',
    body: 'Your order has been delivered. Enjoy!',
    icon: 'check',
    color: '#22C55E',
    sound: true,
    vibrate: true,
  },
  cancelled: {
    title: 'Order Cancelled',
    body: 'Your order has been cancelled.',
    icon: 'x-circle',
    color: '#EF4444',
    sound: true,
    vibrate: false,
  },
};

class OrderStatusNotificationService {
  private static instance: OrderStatusNotificationService;
  private initialized = false;

  private constructor() {
    // Don't initialize in constructor - do it lazily
  }

  static getInstance(): OrderStatusNotificationService {
    if (!OrderStatusNotificationService.instance) {
      OrderStatusNotificationService.instance = new OrderStatusNotificationService();
    }
    return OrderStatusNotificationService.instance;
  }

  private async initialize() {
    if (this.initialized) return;
    
    const notifications = await getNotifications();
    if (!notifications) {
      console.log('Notifications not available (Expo Go or web)');
      this.initialized = true;
      return;
    }

    // Set notification handler
    notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    // Request permissions
    const { status } = await notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Notification permissions not granted');
    }
    
    this.initialized = true;
  }

  async sendStatusNotification(
    orderId: string,
    status: OrderStatus,
    customMessage?: string
  ): Promise<string | null> {
    await this.initialize();
    
    const notifications = await getNotifications();
    if (!notifications) {
      console.log('Notifications not available - skipping notification');
      return null;
    }
    
    const config = STATUS_CONFIGS[status];
    if (!config) return null;

    try {
      const notificationId = await notifications.scheduleNotificationAsync({
        content: {
          title: config.title,
          body: customMessage || config.body,
          data: {
            orderId,
            status,
            type: 'order_status',
          },
          sound: config.sound ? 'default' : undefined,
          vibrate: config.vibrate ? [0, 250, 250, 250] : undefined,
        },
        trigger: null, // Send immediately
      });

      return notificationId;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return null;
    }
  }

  async sendTaskerAssignedNotification(
    orderId: string,
    taskerName: string,
    eta: string
  ): Promise<string | null> {
    await this.initialize();
    
    const notifications = await getNotifications();
    if (!notifications) return null;
    
    try {
      const notificationId = await notifications.scheduleNotificationAsync({
        content: {
          title: 'Tasker Assigned! 🚴',
          body: `${taskerName} is picking up your order. ETA: ${eta}`,
          data: {
            orderId,
            type: 'tasker_assigned',
          },
          sound: 'default',
        },
        trigger: null,
      });

      return notificationId;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return null;
    }
  }

  async sendDeliveryReminderNotification(
    orderId: string,
    minutesAway: number
  ): Promise<string | null> {
    await this.initialize();
    
    const notifications = await getNotifications();
    if (!notifications) return null;
    
    try {
      const notificationId = await notifications.scheduleNotificationAsync({
        content: {
          title: `Delivery in ${minutesAway} minutes! 📍`,
          body: 'Get ready to receive your order.',
          data: {
            orderId,
            type: 'delivery_reminder',
          },
          sound: 'default',
        },
        trigger: null,
      });

      return notificationId;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return null;
    }
  }

  getStatusConfig(status: OrderStatus): OrderStatusConfig | undefined {
    return STATUS_CONFIGS[status];
  }

  getAllStatuses(): OrderStatus[] {
    return Object.keys(STATUS_CONFIGS) as OrderStatus[];
  }
}

export const orderStatusNotifications = OrderStatusNotificationService.getInstance();
export { STATUS_CONFIGS };
