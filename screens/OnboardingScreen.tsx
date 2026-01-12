// @ts-nocheck

import AppText from '@/components/AppText';
import { useState } from 'react';
import { View, TouchableOpacity, ScrollView, Image, Pressable, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { ShoppingCart, Truck, ShoppingCart as StoreIcon } from 'lucide-react-native';
import { useAuthContext } from '@/src/providers';
import { logger } from '@/src/utils/logger';

import { LinearGradient } from 'expo-linear-gradient';
/**
 * Onboarding Screen
 * 
 * This is the main onboarding screen that appears after the splash screen.
 * It asks users whether they want to:
 * - Get started as a customer (order deliveries)
 * - Register as a tasker (deliver orders)
 * - Register as a vendor (sell products/services)
 */
const OnboardingScreen = () => {
  const router = useRouter();
  const { clearError } = useAuthContext();
  const [selectedOption, setSelectedOption] = useState<'customer' | 'tasker' | 'vendor' | null>(null);

  // Log when the onboarding screen is loaded and clear any stale auth state/errors
  logger.logScreenView('OnboardingScreen');
  clearError();

  const handleOptionSelect = (option: 'customer' | 'tasker' | 'vendor') => {
    logger.logUserInteraction('select', `OnboardingOption-${option}`, 'OnboardingScreen');
    setSelectedOption(option);
  };

  const handleContinue = () => {
    logger.logButtonPress('Continue', 'OnboardingScreen');
    if (selectedOption) {
      switch (selectedOption) {
        case 'customer':
          logger.logUserInteraction('navigate', 'SelectMethod-Customer', 'OnboardingScreen');
          // For customer, go to phone/email selection to start OTP flow
          router.push('/(auth)/SelectMethod');
          break;
        case 'tasker':
          logger.logUserInteraction('navigate', 'SelectMethod-Tasker', 'OnboardingScreen');
          // For tasker, go to phone/email selection to start OTP flow
          router.push('/(auth)/SelectMethod');
          break;
        case 'vendor':
          logger.logUserInteraction('navigate', 'SelectMethod-Vendor', 'OnboardingScreen');
          // For vendor, go to phone/email selection to start OTP flow
          router.push('/(auth)/SelectMethod');
          break;
      }
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="flex-1">
        <View className="flex-1 bg-white justify-center items-center p-6">
          <Image
            source={require('../assets/onboarding_image.png')}
            className="w-70 h-64 mb-6"
            resizeMode="contain"
          />
          <AppText className="text-teal-700 text-4xl font-bold text-left mb-4">
            Quick Deliveries at your fingertips
          </AppText>
          <AppText className="text-gray-600 text-base text-left mb-6">
            Find your favorite Meals at the best prices with exclusive deals only on alimnts app.
          </AppText>
        </View>
        <View className="relative h-1/4 bg-teal-600">
          <ImageBackground
            source={require('../assets/splash_style.png')}
            className="absolute top-0 left-0 w-full h-full"
            resizeMode="cover"
            style={{ opacity: 0.3 }}
          />
          <LinearGradient
            colors={['rgb(255, 255, 255)', 'transparent']}
            locations={[0, 1]}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '100%',
              zIndex: 1
            }}
          />

          <View className="flex-1 gap-2 p-6 justify-end z-10">
            <Pressable  onPress={() => router.push('Login')}
              className="text-black bg-white">Get started
            </Pressable>
            <Pressable
              className="bg-black w-full py-4 rounded-lg"
              onPress={() => router.push('SelectMethod')}
            >
              <AppText className="text-white text-center text-lg font-semibold">Become a vendor or tasker</AppText>
            </Pressable>
          </View>
        </View>

      </View>


    </ScrollView>
  );
};

export default OnboardingScreen;