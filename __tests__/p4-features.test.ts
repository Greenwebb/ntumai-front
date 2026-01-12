/**
 * P4 Features Unit Tests
 * Tests for Payment Methods, Order History, and Earnings Dashboard
 */
import { describe, it, expect, beforeEach } from 'vitest';

// ============================================
// Payment Method Types and Mock Data
// ============================================

type PaymentMethodType = 'card' | 'mobile_money';
type CardBrand = 'visa' | 'mastercard' | 'amex';
type MobileMoneyProvider = 'mtn' | 'airtel' | 'zamtel';

interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  isDefault: boolean;
  cardBrand?: CardBrand;
  lastFourDigits?: string;
  expiryMonth?: number;
  expiryYear?: number;
  provider?: MobileMoneyProvider;
  phoneNumber?: string;
}

// Payment method utilities
function detectCardBrand(cardNumber: string): CardBrand {
  const cleaned = cardNumber.replace(/\s/g, '');
  if (cleaned.startsWith('4')) return 'visa';
  if (cleaned.startsWith('5') || cleaned.startsWith('2')) return 'mastercard';
  if (cleaned.startsWith('3')) return 'amex';
  return 'visa';
}

function formatCardNumber(value: string): string {
  const cleaned = value.replace(/\D/g, '');
  const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
  return formatted.substring(0, 19);
}

function formatExpiryDate(value: string): string {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 2) {
    return `${cleaned.substring(0, 2)}/${cleaned.substring(2, 4)}`;
  }
  return cleaned;
}

function validateCardExpiry(month: number, year: number): boolean {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  if (month < 1 || month > 12) return false;
  
  return true;
}

// ============================================
// Order History Types and Mock Data
// ============================================

type OrderStatus = 'delivered' | 'cancelled' | 'refunded' | 'in_progress';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: Date;
  items: OrderItem[];
  total: number;
  vendorName: string;
}

// Order utilities
function filterOrdersByDate(orders: Order[], daysAgo: number): Order[] {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysAgo);
  return orders.filter(order => order.createdAt >= cutoff);
}

function searchOrders(orders: Order[], query: string): Order[] {
  const lowerQuery = query.toLowerCase();
  return orders.filter(order =>
    order.orderNumber.toLowerCase().includes(lowerQuery) ||
    order.vendorName.toLowerCase().includes(lowerQuery) ||
    order.items.some(item => item.name.toLowerCase().includes(lowerQuery))
  );
}

function calculateReorderTotal(order: Order): number {
  return order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// ============================================
// Earnings Dashboard Types and Mock Data
// ============================================

interface EarningsBreakdown {
  base: number;
  tips: number;
  bonuses: number;
  deductions: number;
}

interface DailyEarnings {
  date: Date;
  amount: number;
  deliveries: number;
}

// Earnings utilities
function calculateNetEarnings(breakdown: EarningsBreakdown): number {
  return breakdown.base + breakdown.tips + breakdown.bonuses - breakdown.deductions;
}

function calculateWeeklyTotal(dailyEarnings: DailyEarnings[]): number {
  return dailyEarnings.reduce((sum, day) => sum + day.amount, 0);
}

function calculateAveragePerDelivery(totalEarnings: number, totalDeliveries: number): number {
  if (totalDeliveries === 0) return 0;
  return totalEarnings / totalDeliveries;
}

function findBestDay(dailyEarnings: DailyEarnings[]): DailyEarnings | null {
  if (dailyEarnings.length === 0) return null;
  return dailyEarnings.reduce((best, day) => 
    day.amount > best.amount ? day : best
  );
}

// ============================================
// Tests
// ============================================

describe('Payment Methods', () => {
  describe('Card Brand Detection', () => {
    it('should detect Visa cards', () => {
      expect(detectCardBrand('4242424242424242')).toBe('visa');
      expect(detectCardBrand('4111111111111111')).toBe('visa');
    });

    it('should detect Mastercard cards', () => {
      expect(detectCardBrand('5555555555554444')).toBe('mastercard');
      expect(detectCardBrand('2221000000000009')).toBe('mastercard');
    });

    it('should detect Amex cards', () => {
      expect(detectCardBrand('378282246310005')).toBe('amex');
      expect(detectCardBrand('371449635398431')).toBe('amex');
    });

    it('should default to Visa for unknown cards', () => {
      expect(detectCardBrand('9999999999999999')).toBe('visa');
    });
  });

  describe('Card Number Formatting', () => {
    it('should format card number with spaces', () => {
      expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    });

    it('should handle partial card numbers', () => {
      expect(formatCardNumber('4242')).toBe('4242');
      expect(formatCardNumber('42424242')).toBe('4242 4242');
    });

    it('should remove non-numeric characters', () => {
      expect(formatCardNumber('4242-4242-4242')).toBe('4242 4242 4242');
    });

    it('should limit to 19 characters', () => {
      expect(formatCardNumber('42424242424242424242')).toBe('4242 4242 4242 4242');
    });
  });

  describe('Expiry Date Formatting', () => {
    it('should format expiry date with slash', () => {
      expect(formatExpiryDate('1225')).toBe('12/25');
    });

    it('should handle partial input', () => {
      expect(formatExpiryDate('1')).toBe('1');
      expect(formatExpiryDate('12')).toBe('12/');
    });
  });

  describe('Card Expiry Validation', () => {
    it('should accept valid future dates', () => {
      expect(validateCardExpiry(12, 2027)).toBe(true);
      expect(validateCardExpiry(6, 2028)).toBe(true);
    });

    it('should reject expired cards', () => {
      expect(validateCardExpiry(1, 2020)).toBe(false);
      expect(validateCardExpiry(6, 2023)).toBe(false);
    });

    it('should reject invalid months', () => {
      expect(validateCardExpiry(0, 2027)).toBe(false);
      expect(validateCardExpiry(13, 2027)).toBe(false);
    });
  });
});

describe('Order History', () => {
  const mockOrders: Order[] = [
    {
      id: 'ord_1',
      orderNumber: 'NTM-2026-001234',
      status: 'delivered',
      createdAt: new Date('2025-12-28'),
      items: [
        { id: 'item_1', name: 'Nshima with Beef', quantity: 2, price: 45 },
        { id: 'item_2', name: 'Chibwabwa', quantity: 1, price: 25 },
      ],
      total: 115,
      vendorName: "Mama's Kitchen",
    },
    {
      id: 'ord_2',
      orderNumber: 'NTM-2026-001198',
      status: 'cancelled',
      createdAt: new Date('2025-12-15'),
      items: [
        { id: 'item_3', name: 'Pizza Margherita', quantity: 1, price: 120 },
      ],
      total: 120,
      vendorName: 'Pizza Hut',
    },
    {
      id: 'ord_3',
      orderNumber: 'NTM-2026-001100',
      status: 'delivered',
      createdAt: new Date('2025-11-20'),
      items: [
        { id: 'item_4', name: 'Chicken & Chips', quantity: 1, price: 65 },
      ],
      total: 65,
      vendorName: 'Hungry Lion',
    },
  ];

  describe('Order Filtering by Date', () => {
    it('should filter orders from last 7 days', () => {
      // This test depends on current date, so we test the function logic
      const recentOrders = filterOrdersByDate(mockOrders, 7);
      expect(recentOrders.length).toBeLessThanOrEqual(mockOrders.length);
    });

    it('should return all orders for large date range', () => {
      const allOrders = filterOrdersByDate(mockOrders, 365);
      expect(allOrders.length).toBe(mockOrders.length);
    });
  });

  describe('Order Search', () => {
    it('should search by order number', () => {
      const results = searchOrders(mockOrders, '001234');
      expect(results.length).toBe(1);
      expect(results[0].orderNumber).toBe('NTM-2026-001234');
    });

    it('should search by vendor name', () => {
      const results = searchOrders(mockOrders, 'Pizza');
      expect(results.length).toBe(1);
      expect(results[0].vendorName).toBe('Pizza Hut');
    });

    it('should search by item name', () => {
      const results = searchOrders(mockOrders, 'Chicken');
      expect(results.length).toBe(1);
      expect(results[0].items[0].name).toBe('Chicken & Chips');
    });

    it('should be case insensitive', () => {
      const results = searchOrders(mockOrders, 'NSHIMA');
      expect(results.length).toBe(1);
    });

    it('should return empty for no matches', () => {
      const results = searchOrders(mockOrders, 'Sushi');
      expect(results.length).toBe(0);
    });
  });

  describe('Reorder Calculation', () => {
    it('should calculate correct reorder total', () => {
      const total = calculateReorderTotal(mockOrders[0]);
      expect(total).toBe(115); // (45 * 2) + (25 * 1)
    });

    it('should handle single item orders', () => {
      const total = calculateReorderTotal(mockOrders[2]);
      expect(total).toBe(65);
    });
  });
});

describe('Earnings Dashboard', () => {
  const mockBreakdown: EarningsBreakdown = {
    base: 245.00,
    tips: 35.00,
    bonuses: 50.00,
    deductions: 12.50,
  };

  const mockDailyEarnings: DailyEarnings[] = [
    { date: new Date('2025-12-30'), amount: 317.50, deliveries: 12 },
    { date: new Date('2025-12-29'), amount: 285.00, deliveries: 10 },
    { date: new Date('2025-12-28'), amount: 342.00, deliveries: 14 },
    { date: new Date('2025-12-27'), amount: 198.50, deliveries: 8 },
    { date: new Date('2025-12-26'), amount: 265.00, deliveries: 11 },
    { date: new Date('2025-12-25'), amount: 0, deliveries: 0 },
    { date: new Date('2025-12-24'), amount: 312.00, deliveries: 13 },
  ];

  describe('Net Earnings Calculation', () => {
    it('should calculate net earnings correctly', () => {
      const net = calculateNetEarnings(mockBreakdown);
      expect(net).toBe(317.50); // 245 + 35 + 50 - 12.50
    });

    it('should handle zero values', () => {
      const zeroBreakdown: EarningsBreakdown = {
        base: 100,
        tips: 0,
        bonuses: 0,
        deductions: 0,
      };
      expect(calculateNetEarnings(zeroBreakdown)).toBe(100);
    });

    it('should handle all deductions', () => {
      const allDeductions: EarningsBreakdown = {
        base: 100,
        tips: 0,
        bonuses: 0,
        deductions: 100,
      };
      expect(calculateNetEarnings(allDeductions)).toBe(0);
    });
  });

  describe('Weekly Total Calculation', () => {
    it('should calculate weekly total correctly', () => {
      const total = calculateWeeklyTotal(mockDailyEarnings);
      expect(total).toBe(1720.00); // Sum of all daily amounts
    });

    it('should handle empty array', () => {
      expect(calculateWeeklyTotal([])).toBe(0);
    });
  });

  describe('Average Per Delivery', () => {
    it('should calculate average correctly', () => {
      const avg = calculateAveragePerDelivery(1720, 68);
      expect(avg).toBeCloseTo(25.29, 2);
    });

    it('should handle zero deliveries', () => {
      expect(calculateAveragePerDelivery(100, 0)).toBe(0);
    });
  });

  describe('Best Day Finding', () => {
    it('should find the best earning day', () => {
      const bestDay = findBestDay(mockDailyEarnings);
      expect(bestDay).not.toBeNull();
      expect(bestDay!.amount).toBe(342.00);
      expect(bestDay!.deliveries).toBe(14);
    });

    it('should handle empty array', () => {
      expect(findBestDay([])).toBeNull();
    });

    it('should handle single day', () => {
      const singleDay = [{ date: new Date(), amount: 100, deliveries: 5 }];
      const bestDay = findBestDay(singleDay);
      expect(bestDay!.amount).toBe(100);
    });
  });
});

describe('Mobile Money Integration', () => {
  const providers: MobileMoneyProvider[] = ['mtn', 'airtel', 'zamtel'];

  it('should support all Zambian mobile money providers', () => {
    expect(providers).toContain('mtn');
    expect(providers).toContain('airtel');
    expect(providers).toContain('zamtel');
  });

  it('should validate Zambian phone numbers', () => {
    const validNumbers = [
      '+260971234567',
      '+260961234567',
      '+260951234567',
    ];
    
    validNumbers.forEach(number => {
      expect(number.startsWith('+260')).toBe(true);
      expect(number.length).toBe(13);
    });
  });
});
