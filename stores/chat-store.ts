// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderType: 'customer' | 'support' | 'tasker' | 'vendor';
  text: string;
  timestamp: Date;
  read: boolean;
}

export interface ChatConversation {
  id: string;
  type: 'support' | 'order';
  orderId?: string;
  participantName: string;
  participantType: 'support' | 'tasker' | 'vendor';
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  messages: ChatMessage[];
}

interface ChatState {
  conversations: ChatConversation[];
  activeConversation: ChatConversation | null;
  isLoading: boolean;
  error: string | null;
}

interface ChatActions {
  loadConversations: () => Promise<void>;
  loadConversation: (conversationId: string) => Promise<void>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  markAsRead: (conversationId: string) => Promise<void>;
  createSupportTicket: (subject: string, message: string) => Promise<string>;
}

const STORAGE_KEY = 'ntumai_chat_conversations';

// Mock conversations
const MOCK_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-001',
    type: 'support',
    participantName: 'Support Team',
    participantType: 'support',
    lastMessage: 'We\'ll help you with that right away!',
    lastMessageTime: new Date(Date.now() - 30 * 60 * 1000),
    unreadCount: 1,
    messages: [
      {
        id: 'msg-001',
        senderId: 'user-001',
        senderName: 'You',
        senderType: 'customer',
        text: 'Hi, I have a question about my order',
        timestamp: new Date(Date.now() - 35 * 60 * 1000),
        read: true,
      },
      {
        id: 'msg-002',
        senderId: 'support-001',
        senderName: 'Support Team',
        senderType: 'support',
        text: 'Hello! How can I help you today?',
        timestamp: new Date(Date.now() - 33 * 60 * 1000),
        read: true,
      },
      {
        id: 'msg-003',
        senderId: 'user-001',
        senderName: 'You',
        senderType: 'customer',
        text: 'My order is taking longer than expected',
        timestamp: new Date(Date.now() - 31 * 60 * 1000),
        read: true,
      },
      {
        id: 'msg-004',
        senderId: 'support-001',
        senderName: 'Support Team',
        senderType: 'support',
        text: 'We\'ll help you with that right away!',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        read: false,
      },
    ],
  },
  {
    id: 'conv-002',
    type: 'order',
    orderId: 'ORD-123',
    participantName: 'Joseph Banda',
    participantType: 'tasker',
    lastMessage: 'I\'m on my way!',
    lastMessageTime: new Date(Date.now() - 5 * 60 * 1000),
    unreadCount: 0,
    messages: [
      {
        id: 'msg-005',
        senderId: 'tasker-001',
        senderName: 'Joseph Banda',
        senderType: 'tasker',
        text: 'I\'ve picked up your order',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        read: true,
      },
      {
        id: 'msg-006',
        senderId: 'user-001',
        senderName: 'You',
        senderType: 'customer',
        text: 'Great! How long will it take?',
        timestamp: new Date(Date.now() - 8 * 60 * 1000),
        read: true,
      },
      {
        id: 'msg-007',
        senderId: 'tasker-001',
        senderName: 'Joseph Banda',
        senderType: 'tasker',
        text: 'About 10 minutes. I\'m on my way!',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        read: true,
      },
    ],
  },
];

export const useChatStore = create<ChatState & ChatActions>((set, get) => ({
  conversations: [],
  activeConversation: null,
  isLoading: false,
  error: null,

  loadConversations: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Load from storage or use mock data
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const conversations = stored ? JSON.parse(stored) : MOCK_CONVERSATIONS;
      
      // Parse dates
      const parsedConversations = conversations.map((conv: any) => ({
        ...conv,
        lastMessageTime: new Date(conv.lastMessageTime),
        messages: conv.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      }));
      
      set({ conversations: parsedConversations, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load conversations', isLoading: false });
    }
  },

  loadConversation: async (conversationId: string) => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const conversation = get().conversations.find(c => c.id === conversationId);
      if (conversation) {
        set({ activeConversation: conversation, isLoading: false });
        // Mark as read
        get().markAsRead(conversationId);
      } else {
        set({ error: 'Conversation not found', isLoading: false });
      }
    } catch (error) {
      set({ error: 'Failed to load conversation', isLoading: false });
    }
  },

  sendMessage: async (conversationId: string, text: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const newMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: 'user-001',
        senderName: 'You',
        senderType: 'customer',
        text,
        timestamp: new Date(),
        read: true,
      };
      
      set(state => {
        const updatedConversations = state.conversations.map(conv => {
          if (conv.id === conversationId) {
            return {
              ...conv,
              messages: [...conv.messages, newMessage],
              lastMessage: text,
              lastMessageTime: new Date(),
            };
          }
          return conv;
        });
        
        const updatedActive = state.activeConversation?.id === conversationId
          ? {
              ...state.activeConversation,
              messages: [...state.activeConversation.messages, newMessage],
              lastMessage: text,
              lastMessageTime: new Date(),
            }
          : state.activeConversation;
        
        // Save to storage
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedConversations));
        
        return {
          conversations: updatedConversations,
          activeConversation: updatedActive,
        };
      });
      
      // Simulate auto-reply after 2 seconds
      setTimeout(() => {
        const autoReply: ChatMessage = {
          id: `msg-${Date.now()}`,
          senderId: 'support-001',
          senderName: 'Support Team',
          senderType: 'support',
          text: 'Thank you for your message. A support agent will respond shortly.',
          timestamp: new Date(),
          read: false,
        };
        
        set(state => {
          const updatedConversations = state.conversations.map(conv => {
            if (conv.id === conversationId) {
              return {
                ...conv,
                messages: [...conv.messages, autoReply],
                lastMessage: autoReply.text,
                lastMessageTime: new Date(),
                unreadCount: conv.unreadCount + 1,
              };
            }
            return conv;
          });
          
          const updatedActive = state.activeConversation?.id === conversationId
            ? {
                ...state.activeConversation,
                messages: [...state.activeConversation.messages, autoReply],
                lastMessage: autoReply.text,
                lastMessageTime: new Date(),
              }
            : state.activeConversation;
          
          AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedConversations));
          
          return {
            conversations: updatedConversations,
            activeConversation: updatedActive,
          };
        });
      }, 2000);
    } catch (error) {
      set({ error: 'Failed to send message' });
    }
  },

  markAsRead: async (conversationId: string) => {
    set(state => {
      const updatedConversations = state.conversations.map(conv => {
        if (conv.id === conversationId) {
          return {
            ...conv,
            unreadCount: 0,
            messages: conv.messages.map(msg => ({ ...msg, read: true })),
          };
        }
        return conv;
      });
      
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedConversations));
      
      return { conversations: updatedConversations };
    });
  },

  createSupportTicket: async (subject: string, message: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newConversation: ChatConversation = {
        id: `conv-${Date.now()}`,
        type: 'support',
        participantName: 'Support Team',
        participantType: 'support',
        lastMessage: message,
        lastMessageTime: new Date(),
        unreadCount: 0,
        messages: [
          {
            id: `msg-${Date.now()}`,
            senderId: 'user-001',
            senderName: 'You',
            senderType: 'customer',
            text: message,
            timestamp: new Date(),
            read: true,
          },
        ],
      };
      
      set(state => {
        const updatedConversations = [newConversation, ...state.conversations];
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedConversations));
        return { conversations: updatedConversations };
      });
      
      return newConversation.id;
    } catch (error) {
      throw new Error('Failed to create support ticket');
    }
  },
}));
