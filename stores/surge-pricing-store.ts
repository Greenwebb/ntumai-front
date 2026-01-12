// @ts-nocheck
import { create } from 'zustand';

export interface SurgeZone {
  id: string;
  name: string;
  multiplier: number;
  reason: string;
  estimatedWaitTime: number; // in minutes
  expiresAt: Date;
}

export interface SurgePricing {
  isActive: boolean;
  currentMultiplier: number;
  reason: string;
  estimatedWaitTime: number;
  peakHours: { start: number; end: number }[];
  zones: SurgeZone[];
}

interface SurgePricingState {
  pricing: SurgePricing;
  isLoading: boolean;
}

interface SurgePricingActions {
  loadSurgePricing: () => Promise<void>;
  calculateSurgePrice: (basePrice: number) => number;
  getSurgeForZone: (zoneId: string) => SurgeZone | undefined;
  isPeakHour: () => boolean;
  getEstimatedWaitTime: () => number;
}

const PEAK_HOURS = [
  { start: 7, end: 9 },   // Morning rush
  { start: 12, end: 14 }, // Lunch rush
  { start: 17, end: 20 }, // Evening rush
];

const MOCK_SURGE_ZONES: SurgeZone[] = [
  {
    id: 'zone-001',
    name: 'Kabulonga',
    multiplier: 1.5,
    reason: 'High demand',
    estimatedWaitTime: 15,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  },
  {
    id: 'zone-002',
    name: 'Woodlands',
    multiplier: 1.3,
    reason: 'Limited taskers',
    estimatedWaitTime: 20,
    expiresAt: new Date(Date.now() + 45 * 60 * 1000),
  },
  {
    id: 'zone-003',
    name: 'Roma',
    multiplier: 1.2,
    reason: 'Peak hours',
    estimatedWaitTime: 10,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  },
];

export const useSurgePricingStore = create<SurgePricingState & SurgePricingActions>((set, get) => ({
  pricing: {
    isActive: false,
    currentMultiplier: 1.0,
    reason: '',
    estimatedWaitTime: 5,
    peakHours: PEAK_HOURS,
    zones: [],
  },
  isLoading: false,

  loadSurgePricing: async () => {
    set({ isLoading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const now = new Date();
      const currentHour = now.getHours();
      
      // Check if it's peak hour
      const isPeak = PEAK_HOURS.some(
        period => currentHour >= period.start && currentHour < period.end
      );

      // Simulate surge based on time and random factors
      const demandFactor = Math.random();
      let multiplier = 1.0;
      let reason = '';
      let estimatedWaitTime = 5;

      if (isPeak) {
        multiplier = 1.2 + (demandFactor * 0.3); // 1.2x to 1.5x during peak
        reason = 'Peak hours - higher demand';
        estimatedWaitTime = 10 + Math.floor(demandFactor * 10);
      } else if (demandFactor > 0.7) {
        multiplier = 1.1 + (demandFactor * 0.2); // 1.1x to 1.3x occasionally
        reason = 'High demand in your area';
        estimatedWaitTime = 8 + Math.floor(demandFactor * 7);
      }

      // Filter active zones (not expired)
      const activeZones = MOCK_SURGE_ZONES.filter(
        zone => new Date(zone.expiresAt) > now
      );

      set({
        pricing: {
          isActive: multiplier > 1.0,
          currentMultiplier: Math.round(multiplier * 10) / 10,
          reason,
          estimatedWaitTime,
          peakHours: PEAK_HOURS,
          zones: activeZones,
        },
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  calculateSurgePrice: (basePrice: number) => {
    const { pricing } = get();
    if (!pricing.isActive) return basePrice;
    return Math.round(basePrice * pricing.currentMultiplier);
  },

  getSurgeForZone: (zoneId: string) => {
    const { pricing } = get();
    return pricing.zones.find(z => z.id === zoneId);
  },

  isPeakHour: () => {
    const currentHour = new Date().getHours();
    return PEAK_HOURS.some(
      period => currentHour >= period.start && currentHour < period.end
    );
  },

  getEstimatedWaitTime: () => {
    const { pricing } = get();
    return pricing.estimatedWaitTime;
  },
}));
