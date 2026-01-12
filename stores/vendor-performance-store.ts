// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface RatingBreakdown {
  overall: number;
  foodQuality: number;
  packaging: number;
  delivery: number;
  value: number;
  totalReviews: number;
}

export interface FeedbackTrend {
  date: Date;
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
}

export interface PeakHour {
  hour: number;
  orderCount: number;
  label: string;
}

export interface PerformanceMetric {
  label: string;
  value: number;
  average: number; // Platform average
  unit: string;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
}

export interface ActionableInsight {
  id: string;
  type: 'positive' | 'warning' | 'critical';
  title: string;
  description: string;
  action?: string;
  icon: string;
}

export interface VendorPerformance {
  vendorId: string;
  vendorName: string;
  ratings: RatingBreakdown;
  feedbackTrends: FeedbackTrend[];
  peakHours: PeakHour[];
  metrics: PerformanceMetric[];
  insights: ActionableInsight[];
  lastUpdated: Date;
}

interface VendorPerformanceState {
  performance: VendorPerformance | null;
  isLoading: boolean;
  error: string | null;
}

interface VendorPerformanceActions {
  loadPerformance: (vendorId: string) => Promise<void>;
  refreshPerformance: (vendorId: string) => Promise<void>;
}

const STORAGE_KEY_PERFORMANCE = 'ntumai_vendor_performance';

const MOCK_PERFORMANCE: VendorPerformance = {
  vendorId: 'vendor-001',
  vendorName: 'Fresh Farms Market',
  ratings: {
    overall: 4.6,
    foodQuality: 4.8,
    packaging: 4.5,
    delivery: 4.4,
    value: 4.7,
    totalReviews: 342,
  },
  feedbackTrends: [
    {
      date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      positiveCount: 12,
      negativeCount: 2,
      neutralCount: 3,
    },
    {
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      positiveCount: 15,
      negativeCount: 1,
      neutralCount: 2,
    },
    {
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      positiveCount: 18,
      negativeCount: 3,
      neutralCount: 4,
    },
    {
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      positiveCount: 14,
      negativeCount: 2,
      neutralCount: 3,
    },
    {
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      positiveCount: 20,
      negativeCount: 1,
      neutralCount: 2,
    },
    {
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      positiveCount: 16,
      negativeCount: 2,
      neutralCount: 3,
    },
    {
      date: new Date(),
      positiveCount: 22,
      negativeCount: 1,
      neutralCount: 2,
    },
  ],
  peakHours: [
    { hour: 7, orderCount: 8, label: '7 AM' },
    { hour: 8, orderCount: 15, label: '8 AM' },
    { hour: 9, orderCount: 12, label: '9 AM' },
    { hour: 10, orderCount: 10, label: '10 AM' },
    { hour: 11, orderCount: 18, label: '11 AM' },
    { hour: 12, orderCount: 35, label: '12 PM' },
    { hour: 13, orderCount: 42, label: '1 PM' },
    { hour: 14, orderCount: 28, label: '2 PM' },
    { hour: 15, orderCount: 15, label: '3 PM' },
    { hour: 16, orderCount: 12, label: '4 PM' },
    { hour: 17, orderCount: 25, label: '5 PM' },
    { hour: 18, orderCount: 48, label: '6 PM' },
    { hour: 19, orderCount: 52, label: '7 PM' },
    { hour: 20, orderCount: 38, label: '8 PM' },
    { hour: 21, orderCount: 20, label: '9 PM' },
  ],
  metrics: [
    {
      label: 'Avg Response Time',
      value: 8,
      average: 12,
      unit: 'mins',
      trend: 'down',
      trendPercent: 15,
    },
    {
      label: 'Order Acceptance Rate',
      value: 94,
      average: 88,
      unit: '%',
      trend: 'up',
      trendPercent: 6,
    },
    {
      label: 'On-Time Delivery',
      value: 89,
      average: 85,
      unit: '%',
      trend: 'up',
      trendPercent: 4,
    },
    {
      label: 'Customer Retention',
      value: 76,
      average: 68,
      unit: '%',
      trend: 'up',
      trendPercent: 8,
    },
  ],
  insights: [
    {
      id: 'insight-1',
      type: 'positive',
      title: 'Excellent Food Quality Ratings',
      description: 'Your food quality rating (4.8/5) is 12% above the platform average. Customers love your fresh ingredients!',
      icon: 'trending-up',
    },
    {
      id: 'insight-2',
      type: 'warning',
      title: 'Peak Hour Preparation',
      description: 'Orders spike between 6-8 PM. Consider pre-preparing popular items during this window to reduce wait times.',
      action: 'View Peak Hours',
      icon: 'clock',
    },
    {
      id: 'insight-3',
      type: 'positive',
      title: 'Fast Response Time',
      description: 'Your 8-minute average response time is 33% faster than the platform average. Keep it up!',
      icon: 'zap',
    },
    {
      id: 'insight-4',
      type: 'warning',
      title: 'Packaging Feedback',
      description: '3 recent reviews mentioned packaging issues. Consider using sturdier containers for liquid items.',
      action: 'Read Reviews',
      icon: 'package',
    },
    {
      id: 'insight-5',
      type: 'positive',
      title: 'High Customer Retention',
      description: '76% of your customers order again within 30 days. Your quality keeps them coming back!',
      icon: 'users',
    },
  ],
  lastUpdated: new Date(),
};

export const useVendorPerformanceStore = create<VendorPerformanceState & VendorPerformanceActions>((set, get) => ({
  performance: null,
  isLoading: false,
  error: null,

  loadPerformance: async (vendorId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      const stored = await AsyncStorage.getItem(STORAGE_KEY_PERFORMANCE);
      const performance = stored
        ? {
            ...JSON.parse(stored),
            feedbackTrends: JSON.parse(stored).feedbackTrends.map((trend: any) => ({
              ...trend,
              date: new Date(trend.date),
            })),
            lastUpdated: new Date(JSON.parse(stored).lastUpdated),
          }
        : MOCK_PERFORMANCE;

      set({ performance, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to load performance data', isLoading: false });
    }
  },

  refreshPerformance: async (vendorId) => {
    set({ isLoading: true, error: null });
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Simulate updated data
      const updatedPerformance: VendorPerformance = {
        ...MOCK_PERFORMANCE,
        lastUpdated: new Date(),
      };

      await AsyncStorage.setItem(STORAGE_KEY_PERFORMANCE, JSON.stringify(updatedPerformance));
      set({ performance: updatedPerformance, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to refresh performance data', isLoading: false });
    }
  },
}));
