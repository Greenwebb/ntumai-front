// @ts-nocheck
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';

export interface NavigationInstruction {
  id: string;
  text: string;
  distance: number; // meters
  type: 'turn' | 'continue' | 'arrive' | 'eta_update';
  triggered: boolean;
}

export interface VoiceSettings {
  enabled: boolean;
  language: string;
  pitch: number;
  rate: number;
  volume: number;
}

interface VoiceNavigationState {
  isNavigating: boolean;
  currentInstruction: NavigationInstruction | null;
  upcomingInstructions: NavigationInstruction[];
  settings: VoiceSettings;
  isSpeaking: boolean;
  distanceToDestination: number;
  estimatedTimeArrival: Date | null;
}

interface VoiceNavigationActions {
  startNavigation: (destination: { latitude: number; longitude: number }) => void;
  stopNavigation: () => void;
  updatePosition: (currentPosition: { latitude: number; longitude: number }) => void;
  speak: (text: string) => Promise<void>;
  updateSettings: (settings: Partial<VoiceSettings>) => Promise<void>;
  loadSettings: () => Promise<void>;
  announceETA: (minutes: number) => void;
  announceArrival: () => void;
}

const STORAGE_KEY_VOICE_SETTINGS = 'ntumai_voice_settings';

const DEFAULT_SETTINGS: VoiceSettings = {
  enabled: true,
  language: 'en-US',
  pitch: 1.0,
  rate: 0.9,
  volume: 1.0,
};

// Mock navigation instructions based on distance
const generateInstructions = (distanceToDestination: number): NavigationInstruction[] => {
  const instructions: NavigationInstruction[] = [];

  if (distanceToDestination > 1000) {
    instructions.push({
      id: 'inst-1',
      text: 'Continue straight for 800 meters',
      distance: 800,
      type: 'continue',
      triggered: false,
    });
  }

  if (distanceToDestination > 500) {
    instructions.push({
      id: 'inst-2',
      text: 'Turn left in 200 meters',
      distance: 200,
      type: 'turn',
      triggered: false,
    });
  }

  if (distanceToDestination > 100) {
    instructions.push({
      id: 'inst-3',
      text: 'You are approaching your destination',
      distance: 100,
      type: 'arrive',
      triggered: false,
    });
  }

  instructions.push({
    id: 'inst-4',
    text: 'You have arrived at your destination',
    distance: 20,
    type: 'arrive',
    triggered: false,
  });

  return instructions;
};

export const useVoiceNavigationStore = create<VoiceNavigationState & VoiceNavigationActions>((set, get) => ({
  isNavigating: false,
  currentInstruction: null,
  upcomingInstructions: [],
  settings: DEFAULT_SETTINGS,
  isSpeaking: false,
  distanceToDestination: 0,
  estimatedTimeArrival: null,

  startNavigation: (destination) => {
    const { settings } = get();
    
    // Simulate initial distance (in real app, calculate from current position)
    const initialDistance = 1500;
    const instructions = generateInstructions(initialDistance);

    set({
      isNavigating: true,
      distanceToDestination: initialDistance,
      upcomingInstructions: instructions,
      estimatedTimeArrival: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
    });

    if (settings.enabled) {
      get().speak('Navigation started. Follow the instructions.');
    }
  },

  stopNavigation: () => {
    const { settings } = get();
    
    if (settings.enabled) {
      Speech.stop();
    }

    set({
      isNavigating: false,
      currentInstruction: null,
      upcomingInstructions: [],
      distanceToDestination: 0,
      estimatedTimeArrival: null,
    });
  },

  updatePosition: (currentPosition) => {
    const { upcomingInstructions, settings, distanceToDestination } = get();

    // Simulate distance decrease (in real app, calculate actual distance)
    const newDistance = Math.max(0, distanceToDestination - 50);

    set({ distanceToDestination: newDistance });

    // Check if any instruction should be triggered
    upcomingInstructions.forEach((instruction) => {
      if (!instruction.triggered && newDistance <= instruction.distance) {
        instruction.triggered = true;
        set({ currentInstruction: instruction });

        if (settings.enabled) {
          get().speak(instruction.text);
        }
      }
    });

    // Update ETA (in real app, calculate based on speed and distance)
    if (newDistance > 0) {
      const minutesRemaining = Math.ceil(newDistance / 50); // Rough estimate
      set({ estimatedTimeArrival: new Date(Date.now() + minutesRemaining * 60 * 1000) });
    }

    // Announce arrival when very close
    if (newDistance <= 20 && settings.enabled) {
      get().announceArrival();
    }
  },

  speak: async (text) => {
    const { settings, isSpeaking } = get();

    if (!settings.enabled || isSpeaking) return;

    set({ isSpeaking: true });

    try {
      await Speech.speak(text, {
        language: settings.language,
        pitch: settings.pitch,
        rate: settings.rate,
        volume: settings.volume,
        onDone: () => {
          set({ isSpeaking: false });
        },
        onError: () => {
          set({ isSpeaking: false });
        },
      });
    } catch (error) {
      console.error('Speech error:', error);
      set({ isSpeaking: false });
    }
  },

  updateSettings: async (newSettings) => {
    set(state => {
      const updatedSettings = { ...state.settings, ...newSettings };
      AsyncStorage.setItem(STORAGE_KEY_VOICE_SETTINGS, JSON.stringify(updatedSettings));
      return { settings: updatedSettings };
    });
  },

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_VOICE_SETTINGS);
      if (stored) {
        set({ settings: JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load voice settings:', error);
    }
  },

  announceETA: (minutes) => {
    const text = minutes === 1
      ? 'You will arrive in 1 minute'
      : `You will arrive in ${minutes} minutes`;
    get().speak(text);
  },

  announceArrival: () => {
    get().speak('You have arrived at your destination');
    setTimeout(() => {
      get().stopNavigation();
    }, 2000);
  },
}));
