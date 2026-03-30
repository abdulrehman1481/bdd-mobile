# BloodLink Mobile

Fast, native-first blood response app I built for on-the-go coordination.

This mobile app extends the BloodLink platform so donors and hospitals can act quickly from their phones. I focused on speed, clarity, and reliability in emergency-facing user flows.

## What I Built

- Secure login and signup with refresh-token session handling
- Role-aware navigation for donor and hospital users
- Request discovery, creation, and response workflows
- Inbox actions for accept and decline operations
- Profile management with location support
- API error handling and retry-friendly UX patterns

## Why It Stands Out

- Mobile-first architecture aligned with real-world urgency
- Shared API contract with the web portal for consistent behavior
- Practical UX focused on reducing action time during critical requests
- Clean separation of concerns across API, screens, and app state

## Tech Stack

- React Native + Expo
- TypeScript
- React Navigation
- AsyncStorage
- Axios interceptors
- Map integration for location-aware workflows

## Project Layout

bdd-mobile/
  src/
    api/                API and endpoint clients
    components/         Shared UI components
    contexts/           Auth and global state
    navigation/         Route orchestration
    screens/            Feature screens
    utils/              Helpers and constants
  android/              Native Android config
  scripts/              Dev/run helpers

## Quick Start

1. Install dependencies
   npm install

2. Create env file
   copy .env.example .env

3. Configure API base URL in .env using your local/LAN backend address

4. Start Metro
   npm start

## Run on Android

- Emulator: npm run android
- Physical device: npm run android:device
- Tunnel mode: npm run android:tunnel

## API Contract Used

The mobile app uses the same endpoint families as web:

- /api/auth/*
- /api/profiles/*
- /api/requests/*
- /api/dashboard/*
- /api/donors/*

## Functional Validation Checklist

Create Request:

- [ ] Required field validation
- [ ] Past date rejection
- [ ] Unit limit validation
- [ ] Location detection permission
- [ ] Successful submission

Profile:

- [ ] Blood group update
- [ ] Date of birth update
- [ ] Weight and gender update
- [ ] Auto-detect location
- [ ] Availability toggle and save

Inbox:

- [ ] View pings
- [ ] Accept action
- [ ] Decline action
- [ ] Pull-to-refresh behavior

## Build and Release

- I use EAS workflows for production build and submission
- I keep release credentials and signing details outside repository docs

## Troubleshooting

If adb is unavailable:

- Add Android SDK platform-tools to PATH
- Restart terminal and run adb devices

If app cannot connect to backend:

- Use LAN IP instead of localhost
- Ensure phone and dev machine share the same network
- Ensure backend service is reachable

If location is not available:

- Verify app-level location permission in device settings

## Security and Privacy

- Sensitive config values are intentionally not listed in this public README
- Environment files are required for local/private setup
- Production credentials and internal endpoints are excluded by design

## Ownership

I built this mobile client for production-style reliability, API parity with web, and fast execution under urgent use cases.
