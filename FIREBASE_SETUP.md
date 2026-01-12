# Firebase Setup Guide

## Problem
Your build failed because the `google-services.json` file is a **Service Account JSON** (for server-side), but Android builds need the **Android Client Configuration** file.

## Solution: Download the Correct google-services.json

### Step 1: Go to Firebase Console
1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **greenwebb-531d2**

### Step 2: Add Android App (if not already added)
1. Click the gear icon ⚙️ next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. If you don't see an Android app, click "Add app" → Select Android icon
5. Enter your package name: `space.manus.taapp.t20251231083532`
6. Click "Register app"

### Step 3: Download google-services.json
1. In the "Your apps" section, find your Android app
2. Click the "Download google-services.json" button
3. Save the file

### Step 4: Add to Your Project
**Option A: Via Git (Recommended)**
```bash
# Copy the downloaded file to your project root
cp ~/Downloads/google-services.json /path/to/your/taapp/

# Commit and push
git add google-services.json
git commit -m "Add correct Android google-services.json"
git push
```

**Option B: Upload to Sandbox**
1. Upload the `google-services.json` file in this chat
2. I'll place it in the correct location

### Step 5: Update app.config.ts
Once you have the correct file, add these lines back to `app.config.ts`:

```typescript
android: {
  // ... existing config
  googleServicesFile: "./google-services.json",  // Add this line
},
```

And in the `expo-build-properties` plugin:
```typescript
[
  "expo-build-properties",
  {
    android: {
      buildArchs: ["armeabi-v7a", "arm64-v8a"],
      googleServicesFile: "./google-services.json"  // Add this line
    },
  },
],
```

## What's the Difference?

### Service Account JSON (what you had)
```json
{
  "type": "service_account",
  "project_id": "greenwebb-531d2",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----...",
  ...
}
```
**Used for:** Server-side Firebase Admin SDK (backend)

### Android google-services.json (what you need)
```json
{
  "project_info": {
    "project_number": "...",
    "project_id": "greenwebb-531d2",
    "storage_bucket": "..."
  },
  "client": [
    {
      "client_info": {
        "mobilesdk_app_id": "...",
        "android_client_info": {
          "package_name": "space.manus.taapp.t20251231083532"
        }
      },
      ...
    }
  ]
}
```
**Used for:** Android client apps (your mobile app)

## Alternative: Use Expo's Push Notification Service (No Firebase Required)

If you don't need Firebase-specific features, you can use Expo's push notification service instead:

1. Remove all `googleServicesFile` references from `app.config.ts` (already done)
2. The app will use Expo's push notification service automatically
3. Push notifications will work without Firebase configuration

This is simpler and works great for most use cases!

## Next Steps

Choose one option:
1. **Download and add correct google-services.json** (for Firebase FCM)
2. **Use Expo push notifications** (no additional setup needed)

Let me know which option you prefer!
