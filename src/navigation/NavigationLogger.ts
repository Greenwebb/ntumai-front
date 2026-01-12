// @ts-nocheck

// Navigation logger for Expo Router
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'expo-router';
import { logger } from '@/src/utils/logger';

// Hook to log navigation events automatically
export const useNavigationLogger = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Log screen view with path and parameters
    logger.logScreenView(pathname, {
      path: pathname,
      params: Object.fromEntries(searchParams.entries()),
      timestamp: new Date().toISOString(),
    });
  }, [pathname, searchParams]);
};

// Function to manually log navigation events
export const logNavigationEvent = (from: string, to: string, params?: any) => {
  logger.logInfo('Navigation Event', {
    from,
    to,
    params,
    timestamp: new Date().toISOString(),
  }, 'Navigation');
};

// Enhanced navigation helpers with logging
export const createLoggedNavigation = (baseNavigation: any) => {
  const loggedNavigation = {};

  // Log each navigation function
  Object.keys(baseNavigation).forEach(key => {
    if (typeof baseNavigation[key] === 'function') {
      loggedNavigation[key] = (...args) => {
        logger.logInfo(`Navigation: ${key}`, {
          destination: args[0] || 'unknown',
          args: args.length > 1 ? args.slice(1) : [],
          timestamp: new Date().toISOString(),
        }, 'Navigation');
        
        return baseNavigation[key](...args);
      };
    } else {
      loggedNavigation[key] = baseNavigation[key];
    }
  });

  return loggedNavigation;
};