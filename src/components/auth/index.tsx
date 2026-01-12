import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '@/lib/stores/auth-store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const { isAuthenticated, isGuest, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inGuestGroup = segments[0] === '(guest)';
    const inLaunchGroup = segments[0] === '(launch)';
    const inProtectedGroup = ['(customer)', '(tasker)', '(vendor)', '(shared)'].includes(segments[0] as string);

    // Allow guest to browse guest dashboard
    if (isGuest && inGuestGroup) {
      return;
    }

    // Redirect unauthenticated users trying to access protected routes
    if (!isAuthenticated && !isGuest && inProtectedGroup) {
      router.replace('/(auth)/phone-input');
    } else if (isAuthenticated && inAuthGroup) {
      // Redirect to appropriate dashboard if already authenticated
      const userRole = useAuthStore.getState().user?.role;
      if (userRole === 'customer') {
        router.replace('/(customer)/(tabs)');
      } else if (userRole === 'tasker') {
        router.replace('/(tasker)/dashboard');
      } else if (userRole === 'vendor') {
        router.replace('/(vendor)/dashboard');
      }
    }
  }, [isAuthenticated, isLoading, segments]);

  return <>{children}</>;
}
