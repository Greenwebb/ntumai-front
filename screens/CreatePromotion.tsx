
import { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import AppText from '@/components/AppText';

const CreatePromotion = () => {
  const router = useRouter();
  const [promotionType, setPromotionType] = useState<'store' | 'product'>(
    'store'
  );
  const [discountType, setDiscountType] = useState('Fixed Amount');
  const [fixedPrice, setFixedPrice] = useState('');
  const [code, setCode] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [promoImage, setPromoImage] = useState<string | null>(null);

  const handleBack = () => {
    router.replace('/(vendor)/ProductScreen');
  };

  const handleSave = () => {
    if (!fixedPrice) {
      Alert.alert('Error', 'Fixed Price is required');
      return;
    }

    Alert.alert('Success', 'Promotion created successfully!');
  };

  const handleImageUpload = () => {
    Alert.alert('Image Upload', 'Image upload functionality would go here');
  };

  return (
    <View className='flex-1 bg-white'>
      <StatusBar style='light' />

      <View className='bg-primary pt-12 pb-4'>
        <View className='flex-row items-center px-4'>
          <TouchableOpacity
            onPress={handleBack}
            className='flex-row items-center'
          >
            <Ionicons name='arrow-back' size={24} color='white' />
            <AppText className='text-white text-lg ml-2'>Back</AppText>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
        <View className='items-center mt-6 mb-6'>
          <AppText className='text-2xl font-bold text-[#909090]'>
            Create Promotion
          </AppText>
        </View>

        <View className='px-6 mb-6'>
          <View className='flex-row gap-3 rounded-full p-1'>
            <TouchableOpacity
              onPress={() => setPromotionType('store')}
              className={`flex-1 py-3 px-6 rounded-full ${
                promotionType === 'store'
                  ? 'bg-primary'
                  : 'bg-white border border-primary'
              }`}
            >
              <AppText
                className={`text-center font-medium ${
                  promotionType === 'store' ? 'text-white' : 'text-primary'
                }`}
              >
                Store Wide
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPromotionType('product')}
              className={`flex-1 py-3 px-6 rounded-full ${
                promotionType === 'product'
                  ? 'bg-primary'
                  : 'bg-white border border-primary'
              }`}
            >
              <AppText
                className={`text-center font-medium ${
                  promotionType === 'product' ? 'text-white' : 'text-primary'
                }`}
              >
                Product
              </AppText>
            </TouchableOpacity>
          </View>
        </View>

        <View className='mx-6 mb-6 '>
          <View className='bg-[#ededed] rounded-2xl p-6 shadow-sm'>
            <View className='mb-4'>
              <AppText className='text-sm text-gray-600 mb-2'>
                Discount Type
              </AppText>
              <TouchableOpacity className='flex-row bg-white items-center justify-between rounded-full p-4 border border-gray-200'>
                <View className='flex-row items-center'>
                  <Ionicons name='settings-outline' size={20} color='#666' />
                  <AppText className='text-gray-800 ml-3'>
                    {discountType}
                  </AppText>
                </View>
                <Ionicons name='chevron-down' size={20} color='#666' />
              </TouchableOpacity>
            </View>

            <View className='mb-4'>
              <View className='flex-row items-center mb-2'>
                <AppText className='text-sm text-gray-600'>Fixed Price</AppText>
                <AppText className='text-red-500 ml-1'>*</AppText>
              </View>
              <View className='flex-row bg-white items-center rounded-full py-1 px-2 border border-gray-200'>
                <Ionicons name='logo-usd' size={20} color='#666' />
                <TextInput
                  value={fixedPrice}
                  onChangeText={setFixedPrice}
                  placeholder='Enter fixed price'
                  className='flex-1 ml-3 text-gray-800'
                  keyboardType='numeric'
                />
              </View>
            </View>

            <View className='mb-4'>
              <AppText className='text-sm text-gray-600 mb-2'>Code</AppText>
              <View className='flex-row bg-white items-center rounded-full  py-1 px-2 border border-gray-200'>
                <Ionicons name='pricetag-outline' size={20} color='#666' />
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  placeholder='Enter promotion code'
                  className='flex-1 ml-3 text-gray-800'
                />
              </View>
            </View>

            <View className='mb-4'>
              <AppText className='text-sm text-gray-600 mb-2'>
                Start Date
              </AppText>
              <View className='flex-row bg-white items-center rounded-full  py-1 px-2 border border-gray-200'>
                <Ionicons name='calendar-outline' size={20} color='#666' />
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder='Select start date'
                  className='flex-1 ml-3 text-gray-800'
                />
              </View>
            </View>

            <View className='mb-4'>
              <AppText className='text-sm text-gray-600 mb-2'>End Date</AppText>
              <View className='flex-row items-center bg-white rounded-full  py-1 px-2 border border-gray-200'>
                <Ionicons name='calendar-outline' size={20} color='#666' />
                <TextInput
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder='Select end date'
                  className='flex-1 ml-3 text-gray-800'
                />
              </View>
            </View>

            <View className='mb-4'>
              <AppText className='text-sm text-gray-600 mb-2'>
                Add Promo Image
              </AppText>
              <TouchableOpacity
                onPress={handleImageUpload}
                className=' bg-white  rounded-xl p-8 items-center justify-center'
              >
                <Ionicons name='image-outline' size={48} color='#666' />
                <AppText className='text-gray-800 text-lg mt-2'>
                  Add Promo Image
                </AppText>
                <AppText className='text-gray-500 text-sm mt-1'>
                  Recommended size 800 x 400 pixel
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View className='h-20' />
      </ScrollView>

      <View className='absolute bottom-6 right-6'>
        <TouchableOpacity
          onPress={handleSave}
          className='bg-primary py-3 px-6 rounded-full'
          style={{ width: 120 }}
        >
          <AppText className='text-white text-center text-lg font-semibold'>
            Save
          </AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CreatePromotion;
