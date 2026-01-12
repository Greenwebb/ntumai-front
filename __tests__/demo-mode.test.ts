// @ts-nocheck
import { describe, it, expect } from 'vitest';
import { isDemoMode, shouldUseMockData, getDataSource, DEMO_CONFIG, FEATURE_FLAGS } from '../lib/config/demo-mode';

describe('Demo Mode Configuration', () => {
  it('should read EXPO_PUBLIC_USAGE_DEMO environment variable', () => {
    const demoMode = isDemoMode();
    expect(typeof demoMode).toBe('boolean');
  });

  it('should have valid demo user credentials', () => {
    expect(DEMO_CONFIG.users.customer).toHaveProperty('email');
    expect(DEMO_CONFIG.users.customer).toHaveProperty('password');
    expect(DEMO_CONFIG.users.customer).toHaveProperty('role');
    expect(DEMO_CONFIG.users.customer.role).toBe('customer');

    expect(DEMO_CONFIG.users.tasker).toHaveProperty('email');
    expect(DEMO_CONFIG.users.tasker.role).toBe('tasker');

    expect(DEMO_CONFIG.users.vendor).toHaveProperty('email');
    expect(DEMO_CONFIG.users.vendor.role).toBe('vendor');
  });

  it('should use mock data for features without real APIs', () => {
    // Features without real APIs should always use mock data
    expect(shouldUseMockData('ORDERS', false)).toBe(true);
    expect(shouldUseMockData('CHAT', false)).toBe(true);
  });

  it('should respect USAGE_DEMO flag for features with real APIs', () => {
    const demoMode = isDemoMode();
    // If feature has real API, it should respect the demo mode flag
    expect(shouldUseMockData('SOME_FEATURE', true)).toBe(demoMode);
  });

  it('should return correct data source', () => {
    Object.keys(FEATURE_FLAGS).forEach((feature) => {
      const source = getDataSource(feature as keyof typeof FEATURE_FLAGS);
      expect(['mock', 'api']).toContain(source);
    });
  });

  it('should have valid simulation settings', () => {
    expect(DEMO_CONFIG.simulation.orderUpdateInterval).toBeGreaterThan(0);
    expect(DEMO_CONFIG.simulation.gpsUpdateInterval).toBeGreaterThan(0);
    expect(DEMO_CONFIG.simulation.apiDelay.min).toBeGreaterThan(0);
    expect(DEMO_CONFIG.simulation.apiDelay.max).toBeGreaterThan(DEMO_CONFIG.simulation.apiDelay.min);
    expect(DEMO_CONFIG.simulation.errorRate).toBeGreaterThanOrEqual(0);
    expect(DEMO_CONFIG.simulation.errorRate).toBeLessThanOrEqual(1);
  });

  it('should have all three role demo users', () => {
    expect(DEMO_CONFIG.users).toHaveProperty('customer');
    expect(DEMO_CONFIG.users).toHaveProperty('tasker');
    expect(DEMO_CONFIG.users).toHaveProperty('vendor');
  });

  it('should have unique email addresses for demo users', () => {
    const emails = [
      DEMO_CONFIG.users.customer.email,
      DEMO_CONFIG.users.tasker.email,
      DEMO_CONFIG.users.vendor.email,
    ];
    const uniqueEmails = new Set(emails);
    expect(uniqueEmails.size).toBe(3);
  });
});
