// @ts-nocheck

import { View, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { logger } from '@/src/utils/logger';

/**
 * Guest Dashboard
 *
 * This shows the dd.png image and when clicked, takes users to login page.
 */
const GuestDashboard = () => {
  const router = useRouter();

  // Log when the guest dashboard is loaded
  logger.logScreenView('GuestDashboard');

  const handleImagePress = () => {
    logger.logButtonPress('GuestDashboard Image', 'GuestDashboard');
    // Navigate to login page when image is pressed
    router.push('/(auth)/Login');
  };

  return (
    <View className="flex-1 bg-white">
      <TouchableOpacity
        className="flex-1"
        onPress={handleImagePress}
        activeOpacity={0.8}
      >
        <Image
          source={require('@/assets/dd.png')} // Using the dd.png image
          className="flex-1 w-full h-full"
          resizeMode="cover"
        />
      </TouchableOpacity>
    </View>
  );
};

export default GuestDashboard;