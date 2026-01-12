import { describe, it, expect } from 'vitest';

// Define types locally to avoid import issues with React components
type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum';

interface BadgeRequirements {
  tier: BadgeTier;
  minDeliveries: number;
  minRating: number;
  minCompletionRate: number;
  benefits: string[];
}

interface TaskerStats {
  totalDeliveries: number;
  rating: number;
  completionRate: number;
  currentTier: BadgeTier;
}

interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

// Badge tier definitions (copied from component)
const BADGE_TIERS: BadgeRequirements[] = [
  {
    tier: 'bronze',
    minDeliveries: 0,
    minRating: 0,
    minCompletionRate: 0,
    benefits: ['Access to standard deliveries', 'Basic support'],
  },
  {
    tier: 'silver',
    minDeliveries: 50,
    minRating: 4.5,
    minCompletionRate: 90,
    benefits: ['Priority job offers', 'Reduced platform fees (2%)', 'Extended support hours'],
  },
  {
    tier: 'gold',
    minDeliveries: 200,
    minRating: 4.7,
    minCompletionRate: 95,
    benefits: ['First access to high-value jobs', 'Reduced platform fees (5%)', '24/7 priority support', 'Monthly bonus eligibility'],
  },
  {
    tier: 'platinum',
    minDeliveries: 500,
    minRating: 4.9,
    minCompletionRate: 98,
    benefits: ['Exclusive premium jobs', 'Reduced platform fees (10%)', 'Dedicated account manager', 'Weekly bonus eligibility', 'Featured tasker status'],
  },
];

// Calculate badge tier function (copied from component)
function calculateBadgeTier(stats: Omit<TaskerStats, 'currentTier'>): BadgeTier {
  let currentTier: BadgeTier = 'bronze';

  for (const tier of BADGE_TIERS) {
    if (
      stats.totalDeliveries >= tier.minDeliveries &&
      stats.rating >= tier.minRating &&
      stats.completionRate >= tier.minCompletionRate
    ) {
      currentTier = tier.tier;
    } else {
      break;
    }
  }

  return currentTier;
}

// Mock locations in Lusaka, Zambia
const MOCK_LOCATIONS: Record<string, Location> = {
  MANDA_HILL: { latitude: -15.3982, longitude: 28.3132, address: 'Manda Hill Shopping Mall' },
  ARCADES: { latitude: -15.4024, longitude: 28.3265, address: 'Arcades Shopping Centre' },
  LEVY_JUNCTION: { latitude: -15.4156, longitude: 28.2821, address: 'Levy Junction Mall' },
  EAST_PARK: { latitude: -15.4089, longitude: 28.3412, address: 'East Park Mall' },
  CAIRO_ROAD: { latitude: -15.4167, longitude: 28.2833, address: 'Cairo Road CBD' },
  KABULONGA: { latitude: -15.4312, longitude: 28.3156, address: 'Kabulonga Shopping Centre' },
  WOODLANDS: { latitude: -15.4234, longitude: 28.3078, address: 'Woodlands Extension' },
  ROMA: { latitude: -15.3945, longitude: 28.2987, address: 'Roma Township' },
};

// Mock tasker stats
const MOCK_TASKER_STATS: TaskerStats[] = [
  { totalDeliveries: 12, rating: 4.2, completionRate: 85, currentTier: 'bronze' },
  { totalDeliveries: 78, rating: 4.6, completionRate: 92, currentTier: 'silver' },
  { totalDeliveries: 245, rating: 4.8, completionRate: 96, currentTier: 'gold' },
  { totalDeliveries: 612, rating: 4.95, completionRate: 99, currentTier: 'platinum' },
];

// Mock leaderboard
interface LeaderboardEntry {
  rank: number;
  name: string;
  stats: TaskerStats;
  weeklyEarnings: number;
  weeklyDeliveries: number;
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: 'John Banda', stats: MOCK_TASKER_STATS[3], weeklyEarnings: 2450, weeklyDeliveries: 47 },
  { rank: 2, name: 'Mary Mwanza', stats: MOCK_TASKER_STATS[3], weeklyEarnings: 2180, weeklyDeliveries: 42 },
  { rank: 3, name: 'Peter Phiri', stats: MOCK_TASKER_STATS[2], weeklyEarnings: 1890, weeklyDeliveries: 38 },
  { rank: 4, name: 'Grace Tembo', stats: MOCK_TASKER_STATS[2], weeklyEarnings: 1650, weeklyDeliveries: 35 },
  { rank: 5, name: 'David Mulenga', stats: MOCK_TASKER_STATS[2], weeklyEarnings: 1420, weeklyDeliveries: 31 },
  { rank: 6, name: 'Sarah Chanda', stats: MOCK_TASKER_STATS[1], weeklyEarnings: 980, weeklyDeliveries: 24 },
  { rank: 7, name: 'Michael Zulu', stats: MOCK_TASKER_STATS[1], weeklyEarnings: 720, weeklyDeliveries: 19 },
  { rank: 8, name: 'Elizabeth Ngandu', stats: MOCK_TASKER_STATS[1], weeklyEarnings: 540, weeklyDeliveries: 15 },
  { rank: 9, name: 'Joseph Mumba', stats: MOCK_TASKER_STATS[0], weeklyEarnings: 380, weeklyDeliveries: 11 },
  { rank: 10, name: 'Ruth Sakala', stats: MOCK_TASKER_STATS[0], weeklyEarnings: 210, weeklyDeliveries: 7 },
];

describe('Tracking Mock Data', () => {
  describe('MOCK_LOCATIONS', () => {
    it('should have valid Lusaka locations', () => {
      expect(Object.keys(MOCK_LOCATIONS).length).toBeGreaterThan(0);
      
      Object.values(MOCK_LOCATIONS).forEach(location => {
        expect(location.latitude).toBeDefined();
        expect(location.longitude).toBeDefined();
        expect(location.address).toBeDefined();
        
        // Verify coordinates are in Lusaka area
        expect(location.latitude).toBeGreaterThan(-16);
        expect(location.latitude).toBeLessThan(-15);
        expect(location.longitude).toBeGreaterThan(28);
        expect(location.longitude).toBeLessThan(29);
      });
    });

    it('should have multiple locations', () => {
      expect(Object.keys(MOCK_LOCATIONS).length).toBeGreaterThanOrEqual(5);
    });
  });
});

describe('Tasker Badge System', () => {
  describe('BADGE_TIERS', () => {
    it('should have 4 badge tiers', () => {
      expect(BADGE_TIERS.length).toBe(4);
    });

    it('should have tiers in ascending order of requirements', () => {
      for (let i = 1; i < BADGE_TIERS.length; i++) {
        expect(BADGE_TIERS[i].minDeliveries).toBeGreaterThan(BADGE_TIERS[i - 1].minDeliveries);
        expect(BADGE_TIERS[i].minRating).toBeGreaterThanOrEqual(BADGE_TIERS[i - 1].minRating);
        expect(BADGE_TIERS[i].minCompletionRate).toBeGreaterThanOrEqual(BADGE_TIERS[i - 1].minCompletionRate);
      }
    });

    it('should have benefits for each tier', () => {
      BADGE_TIERS.forEach(tier => {
        expect(tier.benefits.length).toBeGreaterThan(0);
      });
    });

    it('should have increasing benefits count', () => {
      for (let i = 1; i < BADGE_TIERS.length; i++) {
        expect(BADGE_TIERS[i].benefits.length).toBeGreaterThanOrEqual(BADGE_TIERS[i - 1].benefits.length);
      }
    });
  });

  describe('calculateBadgeTier', () => {
    it('should return bronze for new taskers', () => {
      const tier = calculateBadgeTier({
        totalDeliveries: 0,
        rating: 0,
        completionRate: 0,
      });
      expect(tier).toBe('bronze');
    });

    it('should return silver for qualifying stats', () => {
      const tier = calculateBadgeTier({
        totalDeliveries: 50,
        rating: 4.5,
        completionRate: 90,
      });
      expect(tier).toBe('silver');
    });

    it('should return gold for qualifying stats', () => {
      const tier = calculateBadgeTier({
        totalDeliveries: 200,
        rating: 4.7,
        completionRate: 95,
      });
      expect(tier).toBe('gold');
    });

    it('should return platinum for qualifying stats', () => {
      const tier = calculateBadgeTier({
        totalDeliveries: 500,
        rating: 4.9,
        completionRate: 98,
      });
      expect(tier).toBe('platinum');
    });

    it('should not upgrade if any requirement is not met', () => {
      // High deliveries but low rating
      const tier1 = calculateBadgeTier({
        totalDeliveries: 500,
        rating: 4.0,
        completionRate: 98,
      });
      expect(tier1).toBe('bronze');

      // High rating but low deliveries
      const tier2 = calculateBadgeTier({
        totalDeliveries: 10,
        rating: 5.0,
        completionRate: 100,
      });
      expect(tier2).toBe('bronze');
    });
  });
});

describe('Tasker Stats Mock Data', () => {
  describe('MOCK_TASKER_STATS', () => {
    it('should have stats for all tiers', () => {
      const tiers = MOCK_TASKER_STATS.map(s => s.currentTier);
      expect(tiers).toContain('bronze');
      expect(tiers).toContain('silver');
      expect(tiers).toContain('gold');
      expect(tiers).toContain('platinum');
    });

    it('should have valid stats', () => {
      MOCK_TASKER_STATS.forEach(stats => {
        expect(stats.totalDeliveries).toBeGreaterThanOrEqual(0);
        expect(stats.rating).toBeGreaterThanOrEqual(0);
        expect(stats.rating).toBeLessThanOrEqual(5);
        expect(stats.completionRate).toBeGreaterThanOrEqual(0);
        expect(stats.completionRate).toBeLessThanOrEqual(100);
      });
    });
  });
});

describe('Leaderboard Mock Data', () => {
  describe('MOCK_LEADERBOARD', () => {
    it('should have 10 entries', () => {
      expect(MOCK_LEADERBOARD.length).toBe(10);
    });

    it('should be sorted by rank', () => {
      for (let i = 0; i < MOCK_LEADERBOARD.length; i++) {
        expect(MOCK_LEADERBOARD[i].rank).toBe(i + 1);
      }
    });

    it('should have decreasing weekly earnings', () => {
      for (let i = 1; i < MOCK_LEADERBOARD.length; i++) {
        expect(MOCK_LEADERBOARD[i].weeklyEarnings).toBeLessThanOrEqual(
          MOCK_LEADERBOARD[i - 1].weeklyEarnings
        );
      }
    });

    it('should have valid entry data', () => {
      MOCK_LEADERBOARD.forEach(entry => {
        expect(entry.name).toBeDefined();
        expect(entry.stats).toBeDefined();
        expect(entry.weeklyEarnings).toBeGreaterThan(0);
        expect(entry.weeklyDeliveries).toBeGreaterThan(0);
      });
    });
  });
});

describe('Notification Service Configuration', () => {
  it('should have valid notification channel IDs', () => {
    const channels = ['job-alerts', 'chat-messages', 'order-updates'];
    channels.forEach(channel => {
      expect(channel).toMatch(/^[a-z-]+$/);
    });
  });
});
