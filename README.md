# BloodLink Donor Mobile App - Complete Implementation

## Overview

A fully-featured React Native mobile application for blood donors to:
- Create blood donation requests
- Find nearby blood requests
- Manage donor profile
- Accept/decline requests from hospitals (pings)
- View donation statistics

Built with Expo, React Navigation, TypeScript, and integrated with the Django backend.

## What's Included

### ✅ Complete Feature Set

| Feature | Status | Details |
|---------|--------|---------|
| Authentication | ✅ Complete | Login, SignUp, token refresh, auto-logout |
| Dashboard | ✅ Complete | Stats cards, quick action buttons |
| Find Requests | ✅ Complete | Filter by urgency, responsive list view |
| Create Request | ✅ Complete | Full form with date picker, location auto-detect |
| Manage Profile | ✅ Complete | Edit blood group, DOB, weight, location |
| Inbox/Pings | ✅ Complete | Accept/decline hospital requests |
| Navigation | ✅ Complete | Bottom tab + native stack navigation |
| Token Management | ✅ Complete | Auto-refresh, persistent storage |
| Error Handling | ✅ Complete | User-friendly error messages |
| Form Validation | ✅ Complete | Client-side validation on all inputs |
| Location Services | ✅ Complete | Auto-detect with expo-location |

## 📂 Project Structure

```
bdd-mobile/
├── src/
│   ├── App.tsx                     # Root component with AuthProvider
│   ├── api/
│   │   ├── client.ts               # Axios client with interceptors
│   │   ├── auth.ts                 # Login/register endpoints
│   │   ├── user.ts                 # Centralized user-facing API endpoints
│   │   ├── donor.ts                # Donor compatibility wrapper over user API
│   │   └── hospital.ts             # Hospital compatibility wrapper over user API
│   ├── contexts/
│   │   └── AuthContext.tsx         # Global auth state + actions
│   ├── navigation/
│   │   └── RootNavigator.tsx       # Tab navigator + auth flow
│   ├── screens/
│   │   ├── LoginScreen.tsx         # Email/password login
│   │   ├── SignUpScreen.tsx        # Registration form
│   │   ├── HomeScreen.tsx          # Stats dashboard
│   │   ├── ProfileScreen.tsx       # Edit profile + location
│   │   ├── FindRequestsScreen.tsx  # Browse requests with filter
│   │   ├── CreateRequestScreen.tsx # Post new request
│   │   └── InboxScreen.tsx         # Accept/decline pings
│   └── utils/
│       └── constants.ts            # Constants, helpers, formatters
├── index.js                        # Expo entry point
├── app.json                        # Expo configuration
├── package.json                    # Dependencies (26 packages)
├── tsconfig.json                   # TypeScript config
├── .env.example                    # Environment template
├── SETUP.md                        # Development guide
└── .gitignore                      # Git ignores
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd bdd-mobile
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env and set API_BASE_URL to your backend URL
```

### 3. Run Development Server
```bash
npm start
```

### 4. Test the App
- **Expo Go (Physical Device)**: Scan QR code with Expo Go app
- **iOS Simulator**: Press `i` in terminal
- **Android Emulator**: Press `a` in terminal

## 📱 Screen Details

### Login Screen
- Email and password inputs
- Email format validation
- Error alerts for failed login
- Link to SignUp screen
- Auto-login after signup

### SignUp Screen
- First name, last name, email, phone, password fields
- Password confirmation validation (8+ characters)
- Field-level validation
- Auto-navigates to dashboard after successful registration

### Home/Dashboard Screen
- **Statistics Cards:**
  - Nearby Requests: Count of requests within 10km
  - Eligible: Check if donor is eligible to donate
  - Total Donations: Lifetime donations count
  - Lives Impacted: People helped by donations
- **Quick Action Buttons:**
  - Find Requests (navigate to FindRequests tab)
  - Edit Profile (navigate to Profile tab)

### Find Requests Screen
- **Urgency Filter**: ALL, CRITICAL, URGENT, STANDARD
- **Request List**:
  - Patient name, hospital name
  - Blood group needed
  - Units fulfilled/required
  - Request status
  - Required by date/time
  - Urgency badge (color-coded: red/orange/blue)
- **Pull-to-Refresh** to reload requests
- Empty state message when no requests found

### Create Request Screen
- Patient name (required)
- Hospital name (required)
- Patient age (optional)
- Blood group needed (dropdown grid)
- Units required (1-20, validated)
- Urgency level (STANDARD/URGENT/CRITICAL)
- Description (optional notes)
- Required by date/time (date picker, must be future)
- Location (manual input or auto-detect with button)
- Form validation before submission

### Profile Screen
- **Blood Group Selection**: 8 options (A+, A-, B+, B-, O+, O-, AB+, AB-)
- **Date of Birth**: Input field (YYYY-MM-DD)
- **Weight (kg)**: Numeric validation (30-300 kg)
- **Gender**: Male, Female, Other toggle
- **Location**:
  - Manual lat/lng input
  - "Detect My Location" button using expo-location
  - Permission handling
- **Availability Toggle**: Yes/No to donate
- **Save Button**: Updates profile on backend

### Inbox Screen
- **Ping List**: Hospital requests directed to this donor
- **Ping Card Shows**:
  - Hospital name
  - Patient name
  - Blood group needed
  - Units required
  - Urgency badge
  - Required by date/time
- **Action Buttons**:
  - **Accept** (green): Confirms donation
  - **Decline** (outline): Rejects request
- **Pull-to-Refresh**: Reload inbox
- Loading states during actions

## 🔐 Authentication & Security

### Token Management
1. **Login**: Email + password → receive access_token + refresh_token
2. **Storage**: Tokens saved in AsyncStorage (encrypted on native app)
3. **API Calls**: Access token sent with every request as `Authorization: Bearer {token}`
4. **Auto-Refresh**: When access token expires:
   - Axios interceptor detects 401 response
   - Automatically sends refresh token to backend
   - Gets new access token and retries original request
5. **Logout**: Clears tokens and returns to LoginScreen

### Error Handling
- API responses with validation errors are parsed and shown as alerts
- Network errors show user-friendly messages
- Form validation prevents invalid requests
- Try-catch in all async operations

## 📡 API Integration

### Authenticated Endpoints Used

#### Auth
- POST `/auth/token/` - Login with email/password
- POST `/auth/register/` - Create new account
- POST `/auth/logout/` - Sign out
- GET `/auth/me/` - Get current user info

#### Profiles
- GET `/profiles/donor/` - Fetch donor profile
- PUT `/profiles/donor/` - Update donor profile
- GET `/profiles/hospital/` - Fetch hospital profile
- PATCH `/profiles/hospital/` - Update hospital profile

#### Blood Requests
- POST `/requests/create/` - Create new request
- GET `/dashboard/donor/feed/` - Get nearby requests (with radius_km parameter)
- GET `/requests/` - Get requests (list, filter, pagination)
- GET `/requests/{id}/` - Request detail
- POST `/requests/{id}/actions/` - Respond to request (volunteer/support/flag)
- GET `/requests/{id}/comments/` - Request comments
- POST `/requests/{id}/comments/` - Add request comment
- DELETE `/requests/comments/{commentId}/` - Delete own request comment

#### Donor Stats
- GET `/profiles/donor/summary/` - Get donation statistics

#### Inbox
- GET `/profiles/donor/inbox/` - Get hospital pings (requests for this donor)
- POST `/profiles/donor/pings/{id}/respond/` - Accept/Decline ping

#### Hospital User Actions
- GET `/dashboard/hospital/summary/` - Hospital dashboard stats
- GET `/dashboard/hospital/pings/` - All sent pings
- DELETE `/dashboard/hospital/pings/{id}/` - Delete pending ping
- GET `/requests/{id}/pings/` - Ping status for a request
- POST `/requests/{id}/trigger-matching/` - Trigger donor matching

## 🛠️ Technologies Used

| Tech | Purpose | Version |
|------|---------|---------|
| **Expo** | Native app framework | ^51.0.0 |
| **React Native** | Mobile UI framework | ^0.73.4 |
| **React Navigation** | App navigation | ^6.x |
| **TypeScript** | Type safety | ^5.3.3 |
| **Axios** | HTTP client | ^1.6.5 |
| **AsyncStorage** | Token persistence | ^1.21.0 |
| **React Native Paper** | UI components | ^5.12.0 |
| **DateTimePicker** | Date/time selection | ^7.6.1 |
| **expo-location** | GPS location | ^16.5.5 |
| **expo-notifications** | Push notifications | ^0.27.7 |

## 🧪 Testing the App

### Manual Testing Checklist

**Authentication Flow**
- [ ] Login with valid credentials
- [ ] SignUp with new account
- [ ] Auto-login after signup
- [ ] Logout and return to login

**Dashboard**
- [ ] View all stat cards
- [ ] Tap "Find Requests" button
- [ ] Tap "Edit Profile" button

**Find Requests**
- [ ] View list of nearby requests
- [ ] Filter by urgency levels
- [ ] Pull-to-refresh requests
- [ ] See empty state when no results

**Create Request**
- [ ] Fill all required fields
- [ ] Try date in past (should show error)
- [ ] Try invalid units > 20 (should show error)
- [ ] Detect location (grant permission if prompted)
- [ ] Submit and confirm success

**Profile**
- [ ] Select blood group
- [ ] Edit date of birth
- [ ] Enter weight
- [ ] Select gender
- [ ] Use auto-detect location
- [ ] Toggle availability
- [ ] Save changes

**Inbox**
- [ ] View hospital pings
- [ ] Accept a ping (removes from list)
- [ ] Decline a ping
- [ ] Pull-to-refresh

## 📋 Configuration

### .env File
```
API_BASE_URL=http://192.168.1.100:8000/api
```
- Replace 192.168.1.100 with your backend server's IP
- Use IP address (not localhost) for physical device testing

### app.json
- iOS Bundle ID: `com.bloodlink.donor`
- Android Package: `com.bloodlink.donor`
- Permissions configured: location, notifications

## 🐛 Troubleshooting

### "Module not found" errors
```bash
rm -rf node_modules && npm install
```

### Can't connect to backend
- Check backend is running: `python manage.py runserver 0.0.0.0:8000`
- Update API_BASE_URL with correct IP address
- Verify both phone and server on same WiFi

### Location permission issues
- Grant permission when prompted
- Or: Settings → Apps → BloodLink Donor → Permissions → Location

### Forms not submitting
- Check browser console for errors
- Ensure all required fields are filled
- Verify date is in future (for CreateRequest)

## 📦 Building for Production

### Create EAS Account
```bash
eas login
```

### Build for Android
```bash
eas build --platform android
eas submit --platform android
```

### Build for iOS
```bash
eas build --platform ios
eas submit --platform ios
```

## 🔮 Future Enhancements

- [ ] Push notifications for new pings
- [ ] Request details view with full activity timeline
- [ ] Map visualization of nearby requests
- [ ] Search and advanced filtering
- [ ] Donation history view
- [ ] In-app messaging with hospitals
- [ ] Review/rating system
- [ ] Offline capability with sync
- [ ] Dark mode support
- [ ] Multiple language support

## 📝 Notes

- All form data is validated client-side before API submission
- Access token auto-refreshes when expired
- Location services require permission grant
- Backend endpoints match web dashboard API
- Navigation uses native stack for nested screens, bottom tabs for main sections

## Getting Help

1. Check SETUP.md for development guide
2. Review API endpoints in src/api/donor.ts
3. Check screen components for UI patterns
4. Review console logs with `npm start` terminal output
