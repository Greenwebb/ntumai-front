// @ts-nocheck
/**
 * VendorMapScreen - Map view of all vendors/restaurants with clustering
 * Allows users to browse nearby vendors visually on a map
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';

import { ScreenContainer } from '@/components/screen-container';
import { Text } from '@/components/ui/text';
import { ClusteredMapView } from '@/components/ClusteredMapView';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';
import type { MarkerData } from '@/hooks/use-map-clustering';

interface Vendor {
  id: string;
  name: string;
  image: string;
  rating: number;
  deliveryTime: string;
  category: string;
  location: string;
  latitude: number;
  longitude: number;
  deliveryFee: number;
  minOrder: number;
  isOpen: boolean;
}

// Mock vendor data with coordinates (Lusaka area)
const mockVendors: Vendor[] = [
  {
    id: '1',
    name: 'Dewaxe Restaurant',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=250&fit=crop',
    rating: 4.5,
    deliveryTime: '25-35 min',
    category: 'African',
    location: 'Cairo Road, Lusaka',
    latitude: -15.4173,
    longitude: 28.2809,
    deliveryFee: 15,
    minOrder: 50,
    isOpen: true,
  },
  {
    id: '2',
    name: 'Mama Pork',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=250&fit=crop',
    rating: 4.8,
    deliveryTime: '20-30 min',
    category: 'BBQ',
    location: 'Manda Hill, Lusaka',
    latitude: -15.3926,
    longitude: 28.3076,
    deliveryFee: 0,
    minOrder: 30,
    isOpen: true,
  },
  {
    id: '3',
    name: 'Green Garden',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=250&fit=crop',
    rating: 4.6,
    deliveryTime: '30-40 min',
    category: 'Vegetarian',
    location: 'Woodlands, Lusaka',
    latitude: -15.4372,
    longitude: 28.3428,
    deliveryFee: 20,
    minOrder: 40,
    isOpen: true,
  },
  {
    id: '4',
    name: 'Spice Palace',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=250&fit=crop',
    rating: 4.7,
    deliveryTime: '25-35 min',
    category: 'Indian',
    location: 'Kabulonga, Lusaka',
    latitude: -15.3698,
    longitude: 28.3215,
    deliveryFee: 15,
    minOrder: 60,
    isOpen: false,
  },
  {
    id: '5',
    name: 'Ocean Breeze',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&h=250&fit=crop',
    rating: 4.9,
    deliveryTime: '35-45 min',
    category: 'Seafood',
    location: 'Longacres, Lusaka',
    latitude: -15.3952,
    longitude: 28.3189,
    deliveryFee: 25,
    minOrder: 80,
    isOpen: true,
  },
  {
    id: '6',
    name: 'Pizza Corner',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=250&fit=crop',
    rating: 4.4,
    deliveryTime: '20-30 min',
    category: 'Italian',
    location: 'Rhodes Park, Lusaka',
    latitude: -15.4127,
    longitude: 28.3342,
    deliveryFee: 10,
    minOrder: 35,
    isOpen: true,
  },
  {
    id: '7',
    name: 'Burger Hub',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=250&fit=crop',
    rating: 4.3,
    deliveryTime: '15-25 min',
    category: 'Fast Food',
    location: 'Levy Junction, Lusaka',
    latitude: -15.4285,
    longitude: 28.2947,
    deliveryFee: 5,
    minOrder: 25,
    isOpen: true,
  },
  {
    id: '8',
    name: 'Sushi Station',
    image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=250&fit=crop',
    rating: 4.8,
    deliveryTime: '30-40 min',
    category: 'Japanese',
    location: 'Arcades, Lusaka',
    latitude: -15.3847,
    longitude: 28.3124,
    deliveryFee: 20,
    minOrder: 70,
    isOpen: true,
  },
];

export default function VendorMapScreen() {
  const router = useRouter();
  const colors = useColors();
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Convert vendors to marker data
  const markers: MarkerData[] = mockVendors.map((vendor) => ({
    id: vendor.id,
    latitude: vendor.latitude,
    longitude: vendor.longitude,
    name: vendor.name,
    address: vendor.location,
    category: vendor.category,
    rating: vendor.rating,
    image: vendor.image,
    isOpen: vendor.isOpen,
  }));

  const handleMarkerPress = (marker: MarkerData) => {
    const vendor = mockVendors.find((v) => v.id === marker.id);
    if (vendor) {
      setSelectedVendor(vendor);
    }
  };

  const handleVendorPress = (vendorId: string) => {
    router.push(`/(customer)/VendorDetail?id=${vendorId}`);
  };

  return (
    <ScreenContainer className="bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        
        <Text className="text-lg font-bold text-foreground">Vendors Near You</Text>
        
        <Pressable
          onPress={() => {/* TODO: Open filters */}}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          className="w-10 h-10 rounded-full bg-surface items-center justify-center"
        >
          <Feather name="filter" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      {/* Map with Clustering */}
      <View className="flex-1">
        <ClusteredMapView
          markers={markers}
          initialRegion={{
            latitude: -15.3875,
            longitude: 28.3228,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          onMarkerPress={handleMarkerPress}
          height={selectedVendor ? 400 : 600}
          clusterRadius={60}
        />
      </View>

      {/* Selected Vendor Card */}
      {selectedVendor && (
        <View className="absolute bottom-0 left-0 right-0 bg-background border-t border-border rounded-t-3xl shadow-lg p-4">
          <Pressable
            onPress={() => handleVendorPress(selectedVendor.id)}
            style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
          >
            <View className="flex-row gap-3">
              {/* Vendor Image */}
              <Image
                source={{ uri: selectedVendor.image }}
                className="w-24 h-24 rounded-xl"
                resizeMode="cover"
              />

              {/* Vendor Info */}
              <View className="flex-1">
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="text-base font-bold text-foreground" numberOfLines={1}>
                    {selectedVendor.name}
                  </Text>
                  <View
                    className={cn(
                      'px-2 py-1 rounded-full',
                      selectedVendor.isOpen ? 'bg-success/20' : 'bg-error/20'
                    )}
                  >
                    <Text
                      className={cn(
                        'text-xs font-semibold',
                        selectedVendor.isOpen ? 'text-success' : 'text-error'
                      )}
                    >
                      {selectedVendor.isOpen ? 'Open' : 'Closed'}
                    </Text>
                  </View>
                </View>

                <Text className="text-sm text-muted mb-2">{selectedVendor.category}</Text>

                <View className="flex-row items-center gap-3">
                  <View className="flex-row items-center gap-1">
                    <Feather name="star" size={14} color={colors.warning} />
                    <Text className="text-sm text-foreground font-semibold">
                      {selectedVendor.rating}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-1">
                    <Feather name="clock" size={14} color={colors.muted} />
                    <Text className="text-sm text-muted">{selectedVendor.deliveryTime}</Text>
                  </View>

                  <View className="flex-row items-center gap-1">
                    <Feather name="truck" size={14} color={colors.muted} />
                    <Text className="text-sm text-muted">
                      {selectedVendor.deliveryFee === 0
                        ? 'Free'
                        : `K${selectedVendor.deliveryFee}`}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* View Details Button */}
            <Pressable
              onPress={() => handleVendorPress(selectedVendor.id)}
              style={({ pressed }) => [
                styles.viewButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
              ]}
              className="mt-3"
            >
              <Text className="text-sm font-semibold text-white text-center">
                View Menu
              </Text>
            </Pressable>
          </Pressable>

          {/* Close Button */}
          <Pressable
            onPress={() => setSelectedVendor(null)}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface items-center justify-center"
          >
            <Feather name="x" size={18} color={colors.foreground} />
          </Pressable>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  viewButton: {
    paddingVertical: 12,
    borderRadius: 12,
  },
});
