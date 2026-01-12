// @ts-nocheck
import { Platform } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Check if we're running in Expo Go
const isExpoGo = Constants.appOwnership === 'expo';

// Lazy load notifications to avoid crash in Expo Go
let Notifications: any = null;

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

export interface NotificationPreferences {
  orderUpdates: boolean;
  promotions: boolean;
  reminders: boolean;
  sound: boolean;
  vibration: boolean;
}

interface OrderNotificationData {
  orderId: string;
  status: OrderStatus;
  title: string;
  body: string;
  deepLink?: string;
}

const STORAGE_KEY = 'ntumai_notification_prefs';

const STATUS_NOTIFICATIONS: Record<OrderStatus, { title: string; body: string; icon: string }> = {
  pending: {
    title: 'Order Received',
    body: 'Your order has been received and is waiting for confirmation.',
    icon: 'clock',
  },
  confirmed: {
    title: 'Order Confirmed',
    body: 'Great news! Your order has been confirmed.',
    icon: 'check-circle',
  },
  preparing: {
    title: 'Preparing Your Order',
    body: 'Your order is being prepared. Almost ready!',
    icon: 'package',
  },
  ready_for_pickup: {
    title: 'Ready for Pickup',
    body: 'Your order is ready and waiting for a tasker.',
    icon: 'shopping-bag',
  },
  picked_up: {
    title: 'Order Picked Up',
    body: 'Your tasker has picked up your order and is on the way!',
    icon: 'truck',
  },
  en_route: {
    title: 'On the Way',
    body: 'Your order is en route to your location.',
    icon: 'navigation',
  },
  arriving: {
    title: 'Almost There!',
    body: 'Your tasker is arriving in a few minutes.',
    icon: 'map-pin',
  },
  delivered: {
    title: 'Order Delivered',
    body: 'Your order has been delivered. Enjoy!',
    icon: 'check',
  },
  cancelled: {
    title: 'Order Cancelled',
    body: 'Your order has been cancelled. Refund will be processed.',
    icon: 'x-circle',
  },
};

class PushNotificationService {
  private expoPushToken: string | null = null;
  private preferences: NotificationPreferences = {
    orderUpdates: true,
    promotions: true,
    reminders: true,
    sound: true,
    vibration: true,
  };
  private initialized = false;

  async initialize() {
    if (this.initialized) return this.expoPushToken;
    
    // Skip initialization in Expo Go
    if (isExpoGo || Platform.OS === 'web') {
      console.log('Push notifications not available in Expo Go');
      await this.loadPreferences();
      this.initialized = true;
      return null;
    }
    
    const notifications = await getNotifications();
    if (!notifications) {
      await this.loadPreferences();
      this.initialized = true;
      return null;
    }

    // Configure notification handler
    notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: this.preferences.sound,
        shouldSetBadge: true,
      }),
    });

    // Request permissions
    const { status: existingStatus } = await notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Push notification permissions not granted');
      await this.loadPreferences();
      this.initialized = true;
      return null;
    }

    // Get push token
    try {
      const token = await notifications.getExpoPushTokenAsync();
      this.expoPushToken = token.data;
    } catch (e) {
      console.warn('Failed to get push token:', e);
    }

    // Load preferences
    await this.loadPreferences();

    // Set up notification response handler
    notifications.addNotificationResponseReceivedListener(this.handleNotificationResponse);

    this.initialized = true;
    return this.expoPushToken;
  }

  private handleNotificationResponse = (response: any) => {
    const data = response.notification.request.content.data as OrderNotificationData;
    
    if (data?.deepLink) {
      router.push(data.deepLink as any);
    } else if (data?.orderId) {
      router.push(`/(customer)/LiveTrackingScreen?orderId=${data.orderId}` as any);
    }
  };

  async loadPreferences(): Promise<NotificationPreferences> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.preferences = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load notification preferences:', error);
    }
    return this.preferences;
  }

  async savePreferences(prefs: Partial<NotificationPreferences>): Promise<void> {
    this.preferences = { ...this.preferences, ...prefs };
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.preferences));
    } catch (error) {
      console.error('Failed to save notification preferences:', error);
    }
  }

  getPreferences(): NotificationPreferences {
    return this.preferences;
  }

  async sendOrderStatusNotification(orderId: string, status: OrderStatus): Promise<void> {
    if (!this.preferences.orderUpdates) return;
    if (isExpoGo || Platform.OS === 'web') {
      console.log('Notification (simulated):', STATUS_NOTIFICATIONS[status]?.title);
      return;
    }

    const notifications = await getNotifications();
    if (!notifications) return;

    const notification = STATUS_NOTIFICATIONS[status];
    if (!notification) return;

    await notifications.scheduleNotificationAsync({
      content: {
        title: notification.title,
        body: notification.body,
        data: {
          orderId,
          status,
          deepLink: `/(customer)/LiveTrackingScreen?orderId=${orderId}`,
        },
        sound: this.preferences.sound ? 'default' : undefined,
      },
      trigger: null, // Immediate
    });
  }

  async sendPromoNotification(title: string, body: string, promoCode?: string): Promise<void> {
    if (!this.preferences.promotions) return;
    if (isExpoGo || Platform.OS === 'web') {
      console.log('Promo notification (simulated):', title);
      return;
    }

    const notifications = await getNotifications();
    if (!notifications) return;

    await notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: {
          type: 'promo',
          promoCode,
          deepLink: '/(customer)/PromosScreen',
        },
        sound: this.preferences.sound ? 'default' : undefined,
      },
      trigger: null,
    });
  }

  async sendReminderNotification(title: string, body: string, deepLink?: string): Promise<void> {
    if (!this.preferences.reminders) return;
    if (isExpoGo || Platform.OS === 'web') {
      console.log('Reminder notification (simulated):', title);
      return;
    }

    const notifications = await getNotifications();
    if (!notifications) return;

    await notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: {
          type: 'reminder',
          deepLink,
        },
        sound: this.preferences.sound ? 'default' : undefined,
      },
      trigger: null,
    });
  }

  async scheduleNotification(
    title: string,
    body: string,
    triggerSeconds: number,
    data?: Record<string, any>
  ): Promise<string> {
    if (isExpoGo || Platform.OS === 'web') {
      console.log('Scheduled notification (simulated):', title);
      return 'simulated-id';
    }

    const notifications = await getNotifications();
    if (!notifications) return 'no-notifications';

    const id = await notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: this.preferences.sound ? 'default' : undefined,
      },
      trigger: {
        seconds: triggerSeconds,
      },
    });
    return id;
  }

  async cancelNotification(notificationId: string): Promise<void> {
    if (isExpoGo || Platform.OS === 'web') return;
    
    const notifications = await getNotifications();
    if (!notifications) return;
    
    await notifications.cancelScheduledNotificationAsync(notificationId);
  }

  async cancelAllNotifications(): Promise<void> {
    if (isExpoGo || Platform.OS === 'web') return;
    
    const notifications = await getNotifications();
    if (!notifications) return;
    
    await notifications.cancelAllScheduledNotificationsAsync();
  }

  async getBadgeCount(): Promise<number> {
    if (isExpoGo || Platform.OS === 'web') return 0;
    
    const notifications = await getNotifications();
    if (!notifications) return 0;
    
    return await notifications.getBadgeCountAsync();
  }

  async setBadgeCount(count: number): Promise<void> {
    if (isExpoGo || Platform.OS === 'web') return;
    
    const notifications = await getNotifications();
    if (!notifications) return;
    
    await notifications.setBadgeCountAsync(count);
  }

  async clearBadge(): Promise<void> {
    if (isExpoGo || Platform.OS === 'web') return;
    
    const notifications = await getNotifications();
    if (!notifications) return;
    
    await notifications.setBadgeCountAsync(0);
  }

  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }
}

export const pushNotificationService = new PushNotificationService();
export default pushNotificationService;
