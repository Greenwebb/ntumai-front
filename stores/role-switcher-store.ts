import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'customer' | 'tasker' | 'vendor';

interface RoleSwitcherState {
  currentRole: UserRole;
  availableRoles: UserRole[];
  isLoading: boolean;
  
  // Actions
  switchRole: (role: UserRole) => Promise<void>;
  loadRole: () => Promise<void>;
  addRole: (role: UserRole) => void;
}

const ROLE_STORAGE_KEY = '@ntumai_current_role';
const AVAILABLE_ROLES_KEY = '@ntumai_available_roles';

export const useRoleSwitcherStore = create<RoleSwitcherState>((set, get) => ({
  currentRole: 'customer',
  availableRoles: ['customer'],
  isLoading: false,

  switchRole: async (role: UserRole) => {
    const { availableRoles } = get();
    
    if (!availableRoles.includes(role)) {
      console.warn(`Role ${role} is not available for this user`);
      return;
    }

    set({ isLoading: true });
    
    try {
      await AsyncStorage.setItem(ROLE_STORAGE_KEY, role);
      set({ currentRole: role });
    } catch (error) {
      console.error('Failed to switch role:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  loadRole: async () => {
    set({ isLoading: true });
    
    try {
      const [storedRole, storedAvailableRoles] = await Promise.all([
        AsyncStorage.getItem(ROLE_STORAGE_KEY),
        AsyncStorage.getItem(AVAILABLE_ROLES_KEY),
      ]);

      const currentRole = (storedRole as UserRole) || 'customer';
      const availableRoles = storedAvailableRoles 
        ? JSON.parse(storedAvailableRoles) 
        : ['customer'];

      set({ currentRole, availableRoles });
    } catch (error) {
      console.error('Failed to load role:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  addRole: async (role: UserRole) => {
    const { availableRoles } = get();
    
    if (availableRoles.includes(role)) {
      return;
    }

    const newAvailableRoles = [...availableRoles, role];
    
    try {
      await AsyncStorage.setItem(
        AVAILABLE_ROLES_KEY,
        JSON.stringify(newAvailableRoles)
      );
      set({ availableRoles: newAvailableRoles });
    } catch (error) {
      console.error('Failed to add role:', error);
    }
  },
}));
