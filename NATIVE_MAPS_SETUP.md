# Native Maps Setup for Development Build

This app currently uses **WebView-based Google Maps** which works in:
- ✅ Expo Go
- ✅ Web browsers
- ✅ Development builds

## Why Switch to Native Maps?

For production, you should use **native `react-native-maps`** because:
- 🚀 **Better performance** - Native rendering instead of WebView
- 🎨 **Smoother animations** - Hardware-accelerated map gestures
- 🔋 **Lower battery usage** - More efficient than WebView
- 📍 **Better offline support** - Native map tile caching
- 🗺️ **Advanced features** - Clustering, heatmaps, custom overlays

## How to Switch to Native Maps

### Step 1: Update SmartMapView Component

Edit `components/SmartMapView.tsx`:

```typescript
// UNCOMMENT THIS LINE:
import { NativeMapView } from './NativeMapView';

// COMMENT OUT THIS LINE:
// import { DriverTrackingMap as WebViewMap } from './WebViewMap';

// CHANGE THIS TO true:
const USE_NATIVE_MAPS = true;
```

### Step 2: Add Google Maps API Key

Edit `app.config.ts` and add your Google Maps API key:

```typescript
ios: {
  supportsTablet: true,
  bundleIdentifier: env.iosBundleId,
  config: {
    googleMapsApiKey: "YOUR_GOOGLE_MAPS_API_KEY_HERE"
  }
},
android: {
  adaptiveIcon: {
    // ... existing config
  },
  config: {
    googleMaps: {
      apiKey: "YOUR_GOOGLE_MAPS_API_KEY_HERE"
    }
  }
}
```

### Step 3: Build Development Client

```bash
# For iOS
eas build --profile development --platform ios

# For Android  
eas build --profile development --platform android
```

### Step 4: Install and Test

1. Install the development build on your device
2. Run `npx expo start --dev-client`
3. Scan the QR code with your development build app
4. Test the maps - they should now use native rendering!

## Features Implemented

### Native Maps (NativeMapView)
- ✅ Custom markers for driver, pickup, and destination
- ✅ Animated driver marker with pulse effect
- ✅ Route drawing with `react-native-maps-directions`
- ✅ Auto-fit map to show all markers
- ✅ Draggable markers for address selection
- ✅ Platform-specific providers (Google Maps)

### WebView Maps (Current Default)
- ✅ Works in Expo Go and web
- ✅ Basic markers and route drawing
- ✅ Location selection
- ✅ No native dependencies required

## Troubleshooting

### Maps not showing after switch?
- Make sure you added the Google Maps API key
- Rebuild your development client (step 3)
- Check that you enabled Maps SDK for iOS/Android in Google Cloud Console

### Still seeing WebView maps?
- Verify `USE_NATIVE_MAPS = true` in `SmartMapView.tsx`
- Check that the `NativeMapView` import is uncommented
- Clear Metro cache: `npx expo start --clear`

### Route not drawing?
- Verify your Google Maps API key has Directions API enabled
- Check the API key in `components/NativeMapView.tsx` (line 9)
- Look for errors in console about API quota

## API Keys Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable these APIs:
   - Maps SDK for Android
   - Maps SDK for iOS  
   - Directions API
4. Create API keys (one for iOS, one for Android)
5. Add restrictions to prevent unauthorized use

## Cost Considerations

Google Maps Platform pricing (as of 2024):
- **Maps SDK**: $7 per 1,000 loads
- **Directions API**: $5 per 1,000 requests
- **Free tier**: $200 credit per month

For a delivery app with 1,000 daily active users:
- ~30,000 map loads/month = ~$210/month
- ~10,000 direction requests/month = ~$50/month
- **Total**: ~$60/month after free tier

Consider caching routes and using map load optimization to reduce costs.
