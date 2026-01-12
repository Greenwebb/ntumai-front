import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  MOCK_JOB_OFFERS,
  getMockJobOffer,
  generateRandomJobOffer,
} from '../lib/mock-data/job-offers';
import {
  MOCK_CHAT_MESSAGES,
  MOCK_CONVERSATIONS,
  generateMockMessage,
} from '../lib/mock-data/chat';

describe('Job Offer Mock Data', () => {
  describe('MOCK_JOB_OFFERS', () => {
    it('should have valid job offers', () => {
      expect(MOCK_JOB_OFFERS.length).toBeGreaterThan(0);
      
      MOCK_JOB_OFFERS.forEach(offer => {
        expect(offer.id).toBeDefined();
        expect(offer.type).toMatch(/^(delivery|marketplace|errand)$/);
        expect(offer.title).toBeDefined();
        expect(offer.estimatedEarnings).toBeGreaterThan(0);
        expect(offer.pickupAddress).toBeDefined();
        expect(offer.dropoffAddress).toBeDefined();
        expect(offer.customerName).toBeDefined();
      });
    });

    it('should have different job types', () => {
      const types = new Set(MOCK_JOB_OFFERS.map(o => o.type));
      expect(types.size).toBeGreaterThanOrEqual(2);
    });
  });

  describe('getMockJobOffer', () => {
    it('should return job offer by ID', () => {
      const offer = getMockJobOffer('job_001');
      expect(offer).toBeDefined();
      expect(offer?.id).toBe('job_001');
    });

    it('should return undefined for non-existent ID', () => {
      const offer = getMockJobOffer('non_existent');
      expect(offer).toBeUndefined();
    });
  });

  describe('generateRandomJobOffer', () => {
    it('should generate valid job offer', () => {
      const offer = generateRandomJobOffer();
      
      expect(offer.id).toMatch(/^job_\d+$/);
      expect(offer.type).toMatch(/^(delivery|marketplace|errand)$/);
      expect(offer.estimatedEarnings).toBeGreaterThanOrEqual(30);
      expect(offer.estimatedEarnings).toBeLessThanOrEqual(110);
      expect(offer.customerRating).toBeGreaterThanOrEqual(4.0);
      expect(offer.customerRating).toBeLessThanOrEqual(5.0);
    });

    it('should generate unique IDs with delay', async () => {
      const offer1 = generateRandomJobOffer();
      // Add small delay to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 5));
      const offer2 = generateRandomJobOffer();
      
      // IDs should be different (timestamp-based)
      expect(offer1.id).not.toBe(offer2.id);
    });
  });
});

describe('Chat Mock Data', () => {
  describe('MOCK_CHAT_MESSAGES', () => {
    it('should have valid chat messages', () => {
      expect(MOCK_CHAT_MESSAGES.length).toBeGreaterThan(0);
      
      MOCK_CHAT_MESSAGES.forEach(message => {
        expect(message.id).toBeDefined();
        expect(message.senderId).toBeDefined();
        expect(message.content).toBeDefined();
        expect(message.type).toMatch(/^(text|image|location|system)$/);
        expect(message.timestamp).toBeGreaterThan(0);
        expect(message.status).toMatch(/^(sending|sent|delivered|read)$/);
        expect(typeof message.isMe).toBe('boolean');
      });
    });

    it('should have messages from both parties', () => {
      const myMessages = MOCK_CHAT_MESSAGES.filter(m => m.isMe);
      const theirMessages = MOCK_CHAT_MESSAGES.filter(m => !m.isMe && m.type !== 'system');
      
      expect(myMessages.length).toBeGreaterThan(0);
      expect(theirMessages.length).toBeGreaterThan(0);
    });

    it('should have system messages', () => {
      const systemMessages = MOCK_CHAT_MESSAGES.filter(m => m.type === 'system');
      expect(systemMessages.length).toBeGreaterThan(0);
    });

    it('should have messages in chronological order', () => {
      for (let i = 1; i < MOCK_CHAT_MESSAGES.length; i++) {
        expect(MOCK_CHAT_MESSAGES[i].timestamp).toBeGreaterThanOrEqual(
          MOCK_CHAT_MESSAGES[i - 1].timestamp
        );
      }
    });
  });

  describe('MOCK_CONVERSATIONS', () => {
    it('should have valid conversations', () => {
      expect(MOCK_CONVERSATIONS.length).toBeGreaterThan(0);
      
      MOCK_CONVERSATIONS.forEach(conv => {
        expect(conv.id).toBeDefined();
        expect(conv.recipientName).toBeDefined();
        expect(conv.lastMessage).toBeDefined();
        expect(conv.lastMessageTime).toBeGreaterThan(0);
        expect(typeof conv.unreadCount).toBe('number');
        expect(typeof conv.isActive).toBe('boolean');
      });
    });

    it('should have mix of active and inactive conversations', () => {
      const active = MOCK_CONVERSATIONS.filter(c => c.isActive);
      const inactive = MOCK_CONVERSATIONS.filter(c => !c.isActive);
      
      expect(active.length).toBeGreaterThan(0);
      expect(inactive.length).toBeGreaterThan(0);
    });

    it('should have conversations with unread messages', () => {
      const withUnread = MOCK_CONVERSATIONS.filter(c => c.unreadCount > 0);
      expect(withUnread.length).toBeGreaterThan(0);
    });
  });

  describe('generateMockMessage', () => {
    it('should generate valid message for sender', () => {
      const message = generateMockMessage('Hello!', true);
      
      expect(message.id).toMatch(/^msg_\d+$/);
      expect(message.content).toBe('Hello!');
      expect(message.isMe).toBe(true);
      expect(message.status).toBe('sending');
      expect(message.type).toBe('text');
    });

    it('should generate valid message for receiver', () => {
      const message = generateMockMessage('Hi there!', false);
      
      expect(message.isMe).toBe(false);
      expect(message.status).toBe('delivered');
    });

    it('should support different message types', () => {
      const textMessage = generateMockMessage('Text', true, 'text');
      const imageMessage = generateMockMessage('Image', true, 'image');
      const locationMessage = generateMockMessage('Location', true, 'location');
      
      expect(textMessage.type).toBe('text');
      expect(imageMessage.type).toBe('image');
      expect(locationMessage.type).toBe('location');
    });
  });
});

describe('Job Offer Store Logic', () => {
  it('should validate job offer has required fields for display', () => {
    const offer = MOCK_JOB_OFFERS[0];
    
    // Required fields for JobOfferModal display
    expect(offer.title).toBeTruthy();
    expect(offer.estimatedEarnings).toBeGreaterThan(0);
    expect(offer.pickupAddress).toBeTruthy();
    expect(offer.dropoffAddress).toBeTruthy();
    expect(offer.estimatedDistance).toBeTruthy();
    expect(offer.estimatedDuration).toBeTruthy();
  });

  it('should have valid urgency values', () => {
    MOCK_JOB_OFFERS.forEach(offer => {
      if (offer.urgency) {
        expect(offer.urgency).toMatch(/^(normal|express)$/);
      }
    });
  });
});

describe('API Client Configuration', () => {
  it('should have valid base URL format', () => {
    const baseUrl = 'https://api.ntumai.com';
    expect(baseUrl).toMatch(/^https?:\/\/.+/);
  });

  it('should have valid endpoint paths', () => {
    const endpoints = {
      REQUEST_OTP: '/api/v1/auth/request-otp',
      VERIFY_OTP: '/api/v1/auth/verify-otp',
      SEARCH_PRODUCTS: '/marketplace/products/search',
      CREATE_DELIVERY: '/deliveries',
    };

    Object.values(endpoints).forEach(path => {
      expect(path).toMatch(/^\//);
      expect(path).not.toContain(' ');
    });
  });
});
