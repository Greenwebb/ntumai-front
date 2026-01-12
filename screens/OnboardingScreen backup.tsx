// @ts-nocheck
import AppText from '@/components/AppText';
import { useState } from 'react';
import { View, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useAuthContext } from '@/src/providers';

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

  // Clear any stale auth state/errors when landing on this screen
  clearError();

  const handleOptionSelect = (option: 'customer' | 'tasker' | 'vendor') => {
    setSelectedOption(option);
  };

  const handleContinue = () => {
    if (selectedOption) {
      switch (selectedOption) {
        case 'customer':
          // For customer, go to phone/email selection to start OTP flow
          router.push('/(auth)/SelectMethod');
          break;
        case 'tasker':
          // For tasker, go to phone/email selection to start OTP flow
          router.push('/(auth)/SelectMethod');
          break;
        case 'vendor':
          // For vendor, go to phone/email selection to start OTP flow
          router.push('/(auth)/SelectMethod');
          break;
      }
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="flex-1 px-6 py-12">
        {/* Header */}
        <View className="mb-8">
          <AppText className="text-4xl font-bold text-gray-900 mb-2">Welcome to NTUMAI!</AppText>
          <AppText className="text-lg text-gray-600">
            How would you like to use our platform?
          </AppText>
        </View>

        {/* Option Cards */}
        <View className="gap-4 mb-8">
          {/* Customer Option */}
          <TouchableOpacity
            onPress={() => handleOptionSelect('customer')}
            className={`border-2 rounded-2xl p-6 ${
              selectedOption === 'customer'
                ? 'border-green-600 bg-green-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <View className="flex-row items-start">
              <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mr-4">
                <Feather name="shopping-bag" size={32} color="#2563EB" />
              </View>
              <View className="flex-1">
                <AppText className="text-xl font-bold text-gray-900 mb-1">Get Started as Customer</AppText>
                <AppText className="text-gray-600 text-sm">
                  Order food, send packages, request tasks, and enjoy quick deliveries
                </AppText>
                <View className="flex-row gap-2 mt-3 flex-wrap">
                  <View className="bg-blue-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-blue-700 font-semibold">Order Food</AppText>
                  </View>
                  <View className="bg-blue-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-blue-700 font-semibold">P2P Delivery</AppText>
                  </View>
                  <View className="bg-blue-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-blue-700 font-semibold">Quick Tasks</AppText>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Tasker Option */}
          <TouchableOpacity
            onPress={() => handleOptionSelect('tasker')}
            className={`border-2 rounded-2xl p-6 ${
              selectedOption === 'tasker'
                ? 'border-green-600 bg-green-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <View className="flex-row items-start">
              <View className="w-16 h-16 bg-orange-100 rounded-full items-center justify-center mr-4">
                <Feather name="truck" size={32} color="#EA580C" />
              </View>
              <View className="flex-1">
                <AppText className="text-xl font-bold text-gray-900 mb-1">Register as gg Tasker</AppText>
                <AppText className="text-gray-600 text-sm">
                  Deliver orders, complete Tasks, and earn money on your own schedule
                </AppText>
                <View className="flex-row gap-2 mt-3 flex-wrap">
                  <View className="bg-orange-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-orange-700 font-semibold">Deliveries</AppText>
                  </View>
                  <View className="bg-orange-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-orange-700 font-semibold">Tasks</AppText>
                  </View>
                  <View className="bg-orange-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-orange-700 font-semibold">Earnings</AppText>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Vendor Option */}
          <TouchableOpacity
            onPress={() => handleOptionSelect('vendor')}
            className={`border-2 rounded-2xl p-6 ${
              selectedOption === 'vendor'
                ? 'border-green-600 bg-green-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <View className="flex-row items-start">
              <View className="w-16 h-16 bg-purple-100 rounded-full items-center justify-center mr-4">
                <Feather name="shopping-cart" size={32} color="#7C3AED" />
              </View>
              <View className="flex-1">
                <AppText className="text-xl font-bold text-gray-900 mb-1">Register as Vendor</AppText>
                <AppText className="text-gray-600 text-sm">
                  Sell your products/services and reach customers in your area
                </AppText>
                <View className="flex-row gap-2 mt-3 flex-wrap">
                  <View className="bg-purple-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-purple-700 font-semibold">Sell Online</AppText>
                  </View>
                  <View className="bg-purple-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-purple-700 font-semibold">Reach Customers</AppText>
                  </View>
                  <View className="bg-purple-100 rounded-full px-3 py-1">
                    <AppText className="text-xs text-purple-700 font-semibold">Grow Business</AppText>
                  </View>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Info Box */}
        <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <AppText className="text-blue-900 font-semibold mb-2">💡 Did you know?</AppText>
          <AppText className="text-blue-800 text-sm">
            You can switch between roles anytime! Start as a customer and become a tasker or vendor later, or vice versa.
          </AppText>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          onPress={handleContinue}
          disabled={!selectedOption}
          className={`rounded-lg py-4 flex-row items-center justify-center ${
            selectedOption ? 'bg-primary' : 'bg-gray-300'
          }`}
        >
          <AppText className="text-white text-lg font-bold">Continue</AppText>
        </TouchableOpacity>

        {/* Skip for now */}
        <TouchableOpacity
          onPress={() => router.push('/(customer)/(tabs)')}
          className="py-4"
        >
          <AppText className="text-center text-gray-600 font-semibold">Skip for now</AppText>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default OnboardingScreen;