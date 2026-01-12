// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type MessageType = 'text' | 'photo' | 'location' | 'system';
export type MessageSender = 'customer' | 'tasker' | 'system';

export interface ChatMessage {
  id: string;
  orderId: string;
  sender: MessageSender;
  senderName: string;
  type: MessageType;
  content: string; // Text content or photo URL or location coordinates
  timestamp: Date;
  isRead: boolean;
}

export interface DeliveryChat {
  orderId: string;
  customerName: string;
  taskerName: string;
  taskerPhone: string;
  messages: ChatMessage[];
  isTyping: boolean;
  lastMessageAt: Date;
}

export interface QuickReply {
  id: string;
  text: string;
  icon: string;
}

interface DeliveryChatState {
  chats: Record<string, DeliveryChat>; // orderId -> chat
  activeOrderId: string | null;
  isLoading: boolean;
  error: string | null;
}

interface DeliveryChatActions {
  loadChat: (orderId: string) => Promise<void>;
  sendMessage: (orderId: string, type: MessageType, content: string) => Promise<void>;
  markAsRead: (orderId: string, messageId: string) => Promise<void>;
  setTyping: (orderId: string, isTyping: boolean) => void;
  setActiveOrder: (orderId: string | null) => void;
  getQuickReplies: (role: 'customer' | 'tasker') => QuickReply[];
}

const STORAGE_KEY_CHATS = 'ntumai_delivery_chats';

const CUSTOMER_QUICK_REPLIES: QuickReply[] = [
  { id: 'qr-1', text: "I'm waiting at the gate", icon: 'map-pin' },
  { id: 'qr-2', text: 'Please call me when you arrive', icon: 'phone' },
  { id: 'qr-3', text: 'Can you leave it at the door?', icon: 'home' },
  { id: 'qr-4', text: 'Running a bit late, be there in 5 mins', icon: 'clock' },
  { id: 'qr-5', text: 'Thank you!', icon: 'heart' },
];

const TASKER_QUICK_REPLIES: QuickReply[] = [
  { id: 'qr-6', text: "I'm on my way", icon: 'navigation' },
  { id: 'qr-7', text: 'Arriving in 5 minutes', icon: 'clock' },
  { id: 'qr-8', text: "I'm at your location", icon: 'map-pin' },
  { id: 'qr-9', text: "Can't find the address, please help", icon: 'help-circle' },
  { id: 'qr-10', text: 'Order delivered successfully', icon: 'check-circle' },
];

const MOCK_CHAT: DeliveryChat = {
  orderId: 'ORD-101',
  customerName: 'John Mwale',
  taskerName: 'Peter Banda',
  taskerPhone: '+260977123456',
  messages: [
    {
      id: 'msg-1',
      orderId: 'ORD-101',
      sender: 'system',
      senderName: 'System',
      type: 'system',
      content: 'Chat started. Your tasker Peter Banda is on the way.',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      isRead: true,
    },
    {
      id: 'msg-2',
      orderId: 'ORD-101',
      sender: 'tasker',
      senderName: 'Peter Banda',
      type: 'text',
      content: "Hi! I've picked up your order and I'm heading to your location now.",
      timestamp: new Date(Date.now() - 12 * 60 * 1000),
      isRead: true,
    },
    {
      id: 'msg-3',
      orderId: 'ORD-101',
      sender: 'customer',
      senderName: 'John Mwale',
      type: 'text',
      content: 'Great! Please call me when you arrive at the gate.',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      isRead: true,
    },
    {
      id: 'msg-4',
      orderId: 'ORD-101',
      sender: 'tasker',
      senderName: 'Peter Banda',
      type: 'text',
      content: 'Will do! ETA is about 8 minutes.',
      timestamp: new Date(Date.now() - 8 * 60 * 1000),
      isRead: true,
    },
  ],
  isTyping: false,
  lastMessageAt: new Date(Date.now() - 8 * 60 * 1000),
};

export const useDeliveryChatStore = create<DeliveryChatState & DeliveryChatActions>((set, get) => ({
  chats: {},
  activeOrderId: null,
  isLoading: false,
  error: null,

  loadChat: async (orderId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const stored = await AsyncStorage.getItem(STORAGE_KEY_CHATS);
      const chats = stored ? JSON.parse(stored) : {};

      // Convert date strings back to Date objects
      if (chats[orderId]) {
        chats[orderId].messages = chats[orderId].messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        }));
        chats[orderId].lastMessageAt = new Date(chats[orderId].lastMessageAt);
      } else {
        // Use mock data if no stored chat
        chats[orderId] = MOCK_CHAT;
      }

      set({ chats, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load chat', isLoading: false });
    }
  },

  sendMessage: async (orderId, type, content) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const chat = get().chats[orderId];
      if (!chat) throw new Error('Chat not found');

      const newMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        orderId,
        sender: 'customer', // In real app, determine from auth context
        senderName: chat.customerName,
        type,
        content,
        timestamp: new Date(),
        isRead: false,
      };

      const updatedChat: DeliveryChat = {
        ...chat,
        messages: [...chat.messages, newMessage],
        lastMessageAt: new Date(),
      };

      set(state => {
        const updatedChats = {
          ...state.chats,
          [orderId]: updatedChat,
        };
        AsyncStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(updatedChats));
        return { chats: updatedChats, isLoading: false };
      });

      // Simulate tasker auto-reply after 2 seconds
      setTimeout(() => {
        const autoReply: ChatMessage = {
          id: `msg-${Date.now()}`,
          orderId,
          sender: 'tasker',
          senderName: chat.taskerName,
          type: 'text',
          content: 'Got it, thanks for letting me know!',
          timestamp: new Date(),
          isRead: false,
        };

        set(state => {
          const currentChat = state.chats[orderId];
          const updatedChat = {
            ...currentChat,
            messages: [...currentChat.messages, autoReply],
            lastMessageAt: new Date(),
            isTyping: false,
          };
          const updatedChats = {
            ...state.chats,
            [orderId]: updatedChat,
          };
          AsyncStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(updatedChats));
          return { chats: updatedChats };
        });
      }, 2000);
    } catch (error) {
      set({ error: 'Failed to send message', isLoading: false });
      throw error;
    }
  },

  markAsRead: async (orderId, messageId) => {
    try {
      const chat = get().chats[orderId];
      if (!chat) return;

      const updatedMessages = chat.messages.map(msg =>
        msg.id === messageId ? { ...msg, isRead: true } : msg
      );

      const updatedChat: DeliveryChat = {
        ...chat,
        messages: updatedMessages,
      };

      set(state => {
        const updatedChats = {
          ...state.chats,
          [orderId]: updatedChat,
        };
        AsyncStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(updatedChats));
        return { chats: updatedChats };
      });
    } catch (error) {
      console.error('Failed to mark message as read:', error);
    }
  },

  setTyping: (orderId, isTyping) => {
    set(state => {
      const chat = state.chats[orderId];
      if (!chat) return state;

      return {
        chats: {
          ...state.chats,
          [orderId]: { ...chat, isTyping },
        },
      };
    });
  },

  setActiveOrder: (orderId) => {
    set({ activeOrderId: orderId });
  },

  getQuickReplies: (role) => {
    return role === 'customer' ? CUSTOMER_QUICK_REPLIES : TASKER_QUICK_REPLIES;
  },
}));
