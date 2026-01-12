// @ts-nocheck
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useUserStore } from '@/lib/stores/user-store';
import type { 
  AuthContextType, 
  AuthProviderProps, 
  LoginCredentials, 
  RegisterData, 
  AuthResult, 
  VerificationResult,
  AuthChallengePurpose,
  User 
} from './types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const { user: storeUser, setUser: setStoreUser, clearUser: clearStoreUser } = useUserStore();
  
  const [user, setUser] = useState<User | null>(storeUser);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<'email' | 'phone' | undefined>();
  const [verificationValue, setVerificationValue] = useState<string | undefined>();

  const isAuthenticated = !!user && !!token;

  // Sync with store
  useEffect(() => {
    setUser(storeUser);
  }, [storeUser]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const retryInitialization = useCallback(() => {
    setInitializationError(null);
    setIsInitializing(true);
    // TODO: Implement retry logic
    setIsInitializing(false);
  }, []);

  const validateCredentials = useCallback((credentials: LoginCredentials) => {
    const errors: string[] = [];
    
    if (!credentials.email && !credentials.phone) {
      errors.push('Email or phone is required');
    }
    
    if (credentials.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
      errors.push('Invalid email format');
    }
    
    if (credentials.phone && !/^\+?[1-9]\d{1,14}$/.test(credentials.phone.replace(/\s/g, ''))) {
      errors.push('Invalid phone format');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }, []);

  const sendOtp = useCallback(async (credentials: LoginCredentials, purpose: AuthChallengePurpose = 'login'): Promise<AuthResult> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const validation = validateCredentials(credentials);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.errors.join(', '),
        };
      }

      // TODO: Implement actual API call
      const method = credentials.email ? 'email' : 'phone';
      const value = credentials.email || credentials.phone || '';
      
      setRequiresVerification(true);
      setVerificationMethod(method);
      setVerificationValue(value);
      
      return {
        success: true,
        requiresVerification: true,
        verificationMethod: method,
        verificationValue: value,
      };
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send OTP';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  }, [validateCredentials]);

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthResult> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const validation = validateCredentials(credentials);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.errors.join(', '),
        };
      }

      // TODO: Implement actual API call
      const mockUser: User = {
        id: '1',
        phone: credentials.phone,
        email: credentials.email,
        role: 'customer',
        isVerified: false,
      };
      
      const mockToken = 'mock-token-' + Date.now();
      
      setUser(mockUser);
      setToken(mockToken);
      setStoreUser(mockUser);
      
      return {
        success: true,
        user: mockUser,
        token: mockToken,
      };
    } catch (err: any) {
      const errorMessage = err.message || 'Login failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  }, [validateCredentials, setStoreUser]);

  const register = useCallback(async (userData: RegisterData): Promise<AuthResult> => {
    setIsLoading(true);
    setError(null);
    
    try {
      if (!userData.acceptTerms) {
        return {
          success: false,
          error: 'You must accept the terms and conditions',
        };
      }

      // TODO: Implement actual API call
      const mockUser: User = {
        id: '1',
        phone: userData.phone,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: 'customer',
        isVerified: false,
      };
      
      const mockToken = 'mock-token-' + Date.now();
      
      setUser(mockUser);
      setToken(mockToken);
      setStoreUser(mockUser);
      
      return {
        success: true,
        user: mockUser,
        token: mockToken,
      };
    } catch (err: any) {
      const errorMessage = err.message || 'Registration failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  }, [setStoreUser]);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      // TODO: Implement actual API call
      setUser(null);
      setToken(null);
      clearStoreUser();
      setRequiresVerification(false);
      setVerificationMethod(undefined);
      setVerificationValue(undefined);
      router.replace('/(launch)/splash');
    } catch (err: any) {
      setError(err.message || 'Logout failed');
    } finally {
      setIsLoading(false);
    }
  }, [clearStoreUser, router]);

  const verifyOtp = useCallback(async (otp: string): Promise<VerificationResult> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // TODO: Implement actual API call
      if (user) {
        const updatedUser = { ...user, isVerified: true };
        setUser(updatedUser);
        setStoreUser(updatedUser);
      }
      
      setRequiresVerification(false);
      
      return {
        success: true,
      };
    } catch (err: any) {
      const errorMessage = err.message || 'Verification failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsLoading(false);
    }
  }, [user, setStoreUser]);

  const resendOtp = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // TODO: Implement actual API call
      // Success - no action needed
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAuthSuccess = useCallback((result: AuthResult) => {
    if (result.requiresVerification) {
      router.push('/(auth)/otp-verification');
    } else if (result.user) {
      // Navigate based on role
      switch (result.user.role) {
        case 'customer':
          router.replace('/(customer)/(tabs)');
          break;
        case 'tasker':
          router.replace('/(tasker)/(tabs)');
          break;
        case 'vendor':
          router.replace('/(vendor)/dashboard');
          break;
        default:
          router.replace('/(guest)/dashboard');
      }
    }
  }, [router]);

  const completeVerification = useCallback(() => {
    if (user) {
      // Navigate based on role
      switch (user.role) {
        case 'customer':
          router.replace('/(customer)/(tabs)');
          break;
        case 'tasker':
          router.replace('/(tasker)/(tabs)');
          break;
        case 'vendor':
          router.replace('/(vendor)/dashboard');
          break;
        default:
          router.replace('/(guest)/dashboard');
      }
    }
  }, [user, router]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated,
      isLoading,
      isInitializing,
      error,
      initializationError,
      requiresVerification,
      verificationMethod,
      verificationValue,
      sendOtp,
      login,
      register,
      logout,
      verifyOtp,
      resendOtp,
      clearError,
      retryInitialization,
      validateCredentials,
      handleAuthSuccess,
      completeVerification,
    }),
    [
      user,
      token,
      isAuthenticated,
      isLoading,
      isInitializing,
      error,
      initializationError,
      requiresVerification,
      verificationMethod,
      verificationValue,
      sendOtp,
      login,
      register,
      logout,
      verifyOtp,
      resendOtp,
      clearError,
      retryInitialization,
      validateCredentials,
      handleAuthSuccess,
      completeVerification,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
