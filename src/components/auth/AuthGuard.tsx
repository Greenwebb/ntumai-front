// @ts-nocheck

import { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import type { User } from '@/src/store/types';
import { useAuthStore } from '@/lib/stores/auth-store';
import { AuthLoadingSkeleton, FullScreenLoader } from '@/components/auth-loading-skeleton';
import { useColors } from '@/hooks/use-colors';

type UserRole = User['role'];

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
  allowedRoles?: UserRole[];
}

/**
 * AuthGuard - Simplified version that reads directly from Zustand store
 * 
 * This avoids the infinite loop issue caused by the AuthProvider context
 * syncing between domain state and store state. By reading directly from
 * the store, we get a stable reference that doesn't cause cascading updates.
 */
const AuthGuard: React.FC<AuthGuardProps> = ({ 
  children, 
  requireAuth = true, 
  redirectTo = '/(auth)/SelectMethod',
  allowedRoles,
}) => {
  const router = useRouter();
  const segments = useSegments();
  const colors = useColors();
  
  // Read directly from Zustand store for stable state
  const { user, isAuthenticated, isLoading } = useAuthStore();
  
  // Track if we've already navigated to prevent loops
  const hasNavigatedRef = useRef(false);
  const lastSegmentsRef = useRef<string[]>([]);
  
  // Local initialization state - only show loading briefly on mount
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Initialize auth state from storage on mount
  useEffect(() => {
    const init = async () => {
      await useAuthStore.getState().initializeAuth();
      setIsInitialized(true);
    };
    init();
  }, []);

  const hasRequiredRole =
    !allowedRoles?.length || (user && allowedRoles.includes(user.role as UserRole));

  // Reset navigation guard when route segments change
  useEffect(() => {
    const segmentsChanged = JSON.stringify(segments) !== JSON.stringify(lastSegmentsRef.current);
    if (segmentsChanged) {
      hasNavigatedRef.current = false;
      lastSegmentsRef.current = segments;
    }
  }, [segments]);

  // Handle navigation based on auth state
  useEffect(() => {
    // Don't navigate until initialized
    if (!isInitialized) return;
    
    // Don't navigate while loading
    if (isLoading) return;
    
    // Prevent multiple navigations
    if (hasNavigatedRef.current) return;
    
    // Use requestAnimationFrame to defer navigation to next frame
    // This prevents the infinite loop by ensuring state is settled
    const timeoutId = setTimeout(() => {
      if (hasNavigatedRef.current) return;
      
      if (requireAuth && !isAuthenticated) {
        // User needs to be authenticated but isn't
        hasNavigatedRef.current = true;
        router.replace(redirectTo);
      } else if (requireAuth && isAuthenticated && !hasRequiredRole) {
        // User is authenticated but doesn't have required role
        hasNavigatedRef.current = true;
        router.replace(redirectTo);
      } else if (!requireAuth && isAuthenticated) {
        // User is authenticated but on a public route
        hasNavigatedRef.current = true;
        router.replace('/Home');
      }
    }, 50); // Small delay to let React settle
    
    return () => clearTimeout(timeoutId);
  }, [
    isInitialized,
    isAuthenticated,
    isLoading,
    requireAuth,
    redirectTo,
    hasRequiredRole,
    router,
  ]);

  // Show skeleton during initialization
  if (!isInitialized) {
    return <AuthLoadingSkeleton />;
  }

  // Show loading spinner during auth operations
  if (isLoading) {
    return <FullScreenLoader message="Verifying your session..." />;
  }

  // For protected routes, only show children if authenticated
  if (requireAuth && !isAuthenticated) {
    // Return loading state while redirect happens
    return <AuthLoadingSkeleton />;
  }

  // Check role access
  if (requireAuth && isAuthenticated && !hasRequiredRole) {
    return (
      <View className="flex-1 justify-center items-center px-6 bg-background">
        <View className="w-16 h-16 rounded-full bg-warning/10 items-center justify-center mb-4">
          <Text className="text-3xl">🔒</Text>
        </View>
        <Text className="text-xl font-semibold text-foreground mb-2 text-center">
          Access Restricted
        </Text>
        <Text className="text-sm text-muted mb-6 text-center max-w-xs">
          Your account doesn't have permission to access this section.
        </Text>
        <TouchableOpacity
          onPress={() => {
            hasNavigatedRef.current = true;
            router.replace(redirectTo);
          }}
          className="bg-primary px-8 py-3 rounded-full"
          style={{ backgroundColor: colors.primary }}
        >
          <Text className="text-white font-semibold text-base">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // For public routes, only show children if not authenticated
  if (!requireAuth && isAuthenticated) {
    // Return loading state while redirect happens
    return <AuthLoadingSkeleton />;
  }

  return <>{children}</>;
};

export default AuthGuard;
