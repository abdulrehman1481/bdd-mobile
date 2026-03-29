# Mobile App Setup & Development Guide

## Prerequisites

- Node.js (v16+)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Android Studio (for Android development) or Xcode (for iOS)
- Expo Go app on your phone (for quick testing)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Update `.env` with your backend API URL:
```
API_BASE_URL=http://192.168.x.x:8000/api  # Use your machine IP for physical device testing
```

## Running the App

### Development Server
```bash
npm start
```

This opens the Expo development menu. You can then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on physical device

### Android
```bash
npm run android
```

This command starts Metro only (no forced auto-open). Then:
- Press `a` in the terminal to open emulator, or
- Open Expo Go manually on device and scan QR.

If emulator launch is flaky, use tunnel mode:
```bash
npm run android:tunnel
```

### Run On Physical Android (No Expo Go)
Use this to install and run a native debug build directly on your phone over USB.

1. Enable on phone:
- Developer options
- USB debugging

2. Verify device:
```bash
adb devices
```

3. Build + install + launch native app:
```bash
npm run android:device
```

Notes:
- This uses `expo run:android --device` (native dev build), not Expo Go.
- On first run, Gradle sync/build can take several minutes.

### iOS
```bash
npm run ios
```

### Web (for testing UI, not all features work)
```bash
npm run web
```

## Project Structure

```
src/
├── api/
│   ├── client.ts          # Axios instance with token refresh interceptor
│   ├── auth.ts            # Authentication API calls
│   └── donor.ts           # Donor-specific API calls
├── contexts/
│   └── AuthContext.tsx    # Global auth state management
├── navigation/
│   └── RootNavigator.tsx  # Navigation structure (tabs + stacks)
├── screens/               # Screen components
│   ├── LoginScreen.tsx
│   ├── SignUpScreen.tsx
│   ├── HomeScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── FindRequestsScreen.tsx
│   ├── CreateRequestScreen.tsx
│   └── InboxScreen.tsx
├── utils/
│   └── constants.ts       # Constants, helpers, formatters
└── App.tsx               # Main app component
```

## Screens Overview

### 1. **LoginScreen** - Email & password authentication
- Form validation
- Error alerts
- Navigation to SignUp

### 2. **SignUpScreen** - User registration
- First name, last name, email, phone, password
- Password confirmation validation
- Automatic login after signup

### 3. **HomeScreen** (Dashboard) - Statistics & quick actions
- Nearby requests count
- Eligibility status
- Total donations
- Lives impacted stats
- Quick action buttons to Find Requests and Profile

### 4. **FindRequestsScreen** - Browse nearby blood requests
- Filter by urgency level
- List view with patient name, hospital, blood group, units needed
- Tap to view full request details

### 5. **CreateRequestScreen** - Post a new blood request
- Patient name, age, hospital
- Blood group needed
- Units required and urgency
- Required by date/time picker
- Location setting (auto-detect or manual)

### 6. **ProfileScreen** - Manage donor profile
- Blood group selection
- Date of birth
- Weight and gender
- Availability toggle
- Location management (auto-detect or manual coordinates)
- Automatic profile saving to backend

### 7. **InboxScreen** - Ping responses from hospitals
- List of hospital pings (blood requests for this donor)
- Accept/Decline with single tap
- Shows patient name, blood group, units, urgency, and deadline

## API Integration

All API calls go through `src/api/donor.ts` and `src/api/auth.ts`. The axios client (`src/api/client.ts`) handles:
- **Token refresh**: Automatically refreshes expired access tokens using refresh token
- **Error parsing**: Converts API error responses to user-friendly messages
- **Request/response interceptors**: For auth headers and error handling

## Authentication Flow

1. User enters email/password → `LoginScreen`
2. `AuthContext.signIn()` calls `authApi.login()`
3. Backend returns `access_token` and `refresh_token`
4. Tokens stored in `AsyncStorage`
5. Subsequent API requests include `Authorization: Bearer {access_token}` header
6. When token expires, axios interceptor automatically refreshes using refresh token

## Building for Production

### Android (Google Play)
```bash
eas build --platform android
eas submit --platform android
```

### iOS (App Store)
```bash
eas build --platform ios
eas submit --platform ios
```

## Troubleshooting

### Module not found errors
```bash
rm -rf node_modules
npm install
npm start
```

### Emulator/Device connection issues
- Ensure `API_BASE_URL` in `.env` uses your machine's IP (not localhost)
- Check firewall allows connection to port 8000
- For physical device, both phone and machine must be on same WiFi

### Android Expo launch error: "Failed talking with activity manager"
If you see this while opening `exp://...`:

If terminal says `adb is not recognized`, add Android platform-tools to PATH first.

Windows quick fix:
1. Find SDK path in Android Studio > Settings > Android SDK.
2. Add this folder to PATH:
	- `%LOCALAPPDATA%\Android\Sdk\platform-tools`
3. Open a new terminal and verify:
```bash
adb version
```

1. Restart ADB and reconnect emulator:
```bash
adb kill-server
adb start-server
adb devices
```

2. Cold boot emulator from Android Studio Device Manager.

3. Make sure emulator image includes Google Play and Expo Go is installed.

4. Start app without forced auto-open:
```bash
npm run android
```

5. If still failing, use:
```bash
npm run start:tunnel
```
Then open Expo Go manually and paste/scan the URL.

### Location permission denied
- Grant location permission on first app launch
- On Android: Settings → Apps → BloodLink Donor → Permissions → Location

### Token expiration issues
- Clear AsyncStorage: `AsyncStorage.clear()` in a dev screen
- Or uninstall and reinstall app

## Development Tips

- Use React DevTools browser extension for debugging (web only)
- Enable network tab in Expo DevTools for API monitoring
- Use `console.log()` in async functions to track promise flows
- Test on physical device before building for production (simulator GPS unreliable)

## Next Steps

- Set up push notifications (expo-notifications is configured)
- Implement request details view with map visualization
- Add search/filter refinement on FindRequests
- Add request history/past donations view
- Implement messaging between donors and hospitals
