# BloodLink Mobile App - Design System Implementation Guide

## Overview
The mobile app has been fully integrated with the same modern design system used in the web app (bdd-portal). This includes a comprehensive theme system, color palette, typography, and reusable UI components.

## What's Been Implemented

### ✅ Theme System (Complete)
- **Color System**: Dark/light themes with semantic colors matching blood emergency app branding
- **Typography**: Modern font sizing and styling system
- **Design Tokens**: Spacing, border radius, and shadow constants
- **Theme Provider**: Global context for managing dark/light mode with persistence

### ✅ Core Components (Complete)
- **Header**: App header with BloodLink branding and blood drop icon
- **PrimaryButton**: Flexible button component with 4 variants (primary, secondary, ghost, danger)
- **Card**: Container component with optional elevation
- **Badge**: Color-coded badge/chip component with blood group support
- **Section**: Grouped content container with optional titles

### ✅ Updated Screens
1. **LoginScreen** - Full redesign with themed inputs and spacing
2. **HomeScreen** - Dashboard with KPI cards and action buttons
3. **ProfileScreen** - Profile form with structured sections and themed controls
4. **Navigation** - All screens inherit theme from RootNavigator

### ✅ App Integration
- ThemeProvider wraps entire application in App.tsx
- RootNavigator uses theme colors for tab bar and headers
- All navigation headers are theme-aware

---

## Quick Start - Using the New Design System

### 1. Import Theme Resources
```typescript
import { useTheme, Spacing, BorderRadius } from "@/theme";
import { PrimaryButton, Card, Badge, Section } from "@/components/CommonUI";
```

### 2. Use Theme Colors in Components
```typescript
const { themeColors } = useTheme();

<View style={[styles.container, { backgroundColor: themeColors.bg }]}>
  <Text style={{ color: themeColors.text }}>Hello</Text>
</View>
```

### 3. Use Reusable Components
```typescript
// Button
<PrimaryButton variant="primary" onPress={() => {}}>
  Sign In
</PrimaryButton>

// Card
<Card elevated>
  <Text>Card content</Text>
</Card>

// Badge
<Badge text="O+" variant="blood-group" bloodGroup="O+" />

// Section
<Section title="INFORMATION">
  <Text>Grouped content</Text>
</Section>
```

### 4. Use Spacing Constants
```typescript
style={{ marginBottom: Spacing.lg, paddingHorizontal: Spacing.md }}
```

---

## Screens Still Needing Updates

The following screens need to be updated to use the new theme system. They currently have hardcoded colors and styling:

### Donor Screens
- [ ] `FindRequestsScreen` - List of nearby blood requests
- [ ] `CreateRequestScreen` - Form to create personal blood request
- [ ] `InboxScreen` - List of pings received from hospitals

### Hospital Screens
- [ ] `HospitalDashboardScreen` - Hospital operations center
- [ ] `HospitalCreateRequestScreen` - Hospital request creation

### Auth Screens
- [ ] `SignUpScreen` - Registration form

### Detail Screens
- [ ] `RequestDetailScreen` - Detailed view of a request
- [ ] (Additional detail screens as needed)

---

## How to Update Remaining Screens

Each screen should follow this pattern:

### Step 1: Update Imports
Replace old imports with themed components:
```typescript
// OLD
import { Text, Card } from "react-native-paper";
import { TouchableOpacity } from "react-native";

// NEW
import { useTheme, Spacing, BorderRadius } from "@/theme";
import { PrimaryButton, Card, Section } from "@/components/CommonUI";
```

### Step 2: Get Theme in Component
```typescript
const { themeColors } = useTheme();
```

### Step 3: Apply Theme to Container
```typescript
<View style={[styles.container, { backgroundColor: themeColors.bg }]}>
  {/* Content */}
</View>
```

### Step 4: Apply Theme to Text
```typescript
<Text style={[styles.heading, { color: themeColors.text }]}>
  Heading
</Text>
<Text style={[styles.subtext, { color: themeColors.textSecondary }]}>
  Secondary text
</Text>
```

### Step 5: Replace Input/Border Colors
```typescript
<TextInput
  style={[
    styles.input,
    {
      backgroundColor: themeColors.surface,
      borderColor: themeColors.border,
      color: themeColors.text,
    },
  ]}
/>
```

### Step 6: Replace TouchableOpacity Buttons
```typescript
// OLD
<TouchableOpacity style={styles.button} onPress={handler}>
  <Text style={styles.buttonText}>Submit</Text>
</TouchableOpacity>

// NEW
<PrimaryButton variant="primary" fullWidth onPress={handler}>
  Submit
</PrimaryButton>
```

### Step 7: Use Spacing Constants
```typescript
// OLD
{marginBottom: 16, paddingHorizontal: 12}

// NEW
{marginBottom: Spacing.lg, paddingHorizontal: Spacing.md}
```

### Step 8: Use Card Component for Panels
```typescript
// OLD
<View style={styles.panel}>
  {/* Content */}
</View>

// NEW
<Card elevated>
  {/* Content */}
</Card>
```

---

## Color Reference

### Primary Colors
```typescript
Colors.primary.main      // #C8102E - Blood red
Colors.primary.light     // #E8192A - Light blood red
Colors.primary.dark      // #A20826 - Dark blood red
```

### Semantic Colors
```typescript
Colors.urgent       // #FF6B35 - Orange for urgent items
Colors.fulfilled    // #2ECC71 - Green for success/completed
Colors.pending      // #F59E0B - Amber for pending state
Colors.declined     // #EF4444 - Red for declined/rejected
Colors.info         // #63B3ED - Blue for information
```

### Theme-Specific Colors (use themeColors object)
```typescript
themeColors.bg           // Background color
themeColors.surface      // Primary surface (cards, panels)
themeColors.surfaceAlt   // Alternative surface
themeColors.text         // Primary text
themeColors.textSecondary// Secondary text
themeColors.border       // Border color for dividers, inputs
```

### Blood Group Colors
```typescript
Colors.bloodGroupColors['A+']   // #E8192A
Colors.bloodGroupColors['B+']   // #FF6B35
Colors.bloodGroupColors['O+']   // #2ECC71
Colors.bloodGroupColors['AB+']  // #63B3ED
// ... and for each blood type
```

---

## Spacing Scale

```typescript
Spacing.xs    = 4px   // Extra small (gaps, tiny padding)
Spacing.sm    = 8px   // Small (input padding, small gaps)
Spacing.md    = 12px  // Medium (field spacing, standard padding)
Spacing.lg    = 16px  // Large (section padding, standard gap)
Spacing.xl    = 20px  // Extra large (section spacing)
Spacing.xxl   = 24px  // 2x large (section separation)
Spacing.xxxl  = 32px  // 3x large (major separations)
```

---

## Component Variants

### PrimaryButton
```typescript
<PrimaryButton variant="primary">Primary (Blood Red)</PrimaryButton>
<PrimaryButton variant="secondary">Secondary (Outlined)</PrimaryButton>
<PrimaryButton variant="ghost">Ghost (Transparent)</PrimaryButton>
<PrimaryButton variant="danger">Danger (Red)</PrimaryButton>

<PrimaryButton size="sm">Small</PrimaryButton>
<PrimaryButton size="md">Medium (default)</PrimaryButton>
<PrimaryButton size="lg">Large</PrimaryButton>

<PrimaryButton fullWidth>Full Width</PrimaryButton>
<PrimaryButton disabled>Disabled</PrimaryButton>
```

### Badge
```typescript
<Badge text="O+" variant="blood-group" bloodGroup="O+" />
<Badge text="Urgent" variant="urgent" />
<Badge text="Done" variant="fulfilled" />
<Badge text="Pending" variant="pending" />
```

---

## API Integration

The mobile app uses the same Vercel backend as the web app:
- All API calls go through `@/api/user`, `@/api/client`
- Auth tokens are handled in AuthContext
- No changes needed to backend integration

---

## Dark/Light Mode

### Implementation
- Theme defaults to 'dark' mode on app startup
- User preference is saved to AsyncStorage
- Can be toggled with `useTheme().toggleTheme()`
- All colors automatically adapt based on `themeColors`

### Adding Theme Toggle (Optional)
```typescript
const { toggleTheme } = useTheme();

<PrimaryButton variant="secondary" onPress={toggleTheme}>
  Toggle Theme
</PrimaryButton>
```

---

## Testing Checklist

After updating screens, verify:

- [ ] App compiles without TypeScript errors
- [ ] Screen layout looks correct on mobile device
- [ ] Colors match the dark theme
- [ ] Text is readable with proper contrast
- [ ] Buttons are responsive and styled correctly
- [ ] Cards have proper spacing and elevation
- [ ] Forms display with themed inputs
- [ ] API calls still work properly
- [ ] Navigation headers display correctly
- [ ] TabBar shows correct colors and icons

---

## File Structure

```
src/
├── theme/
│   ├── colors.ts              # Color palette
│   ├── typography.ts          # Typography scale
│   ├── styles.ts              # Spacing, shadows, helpers
│   ├── ThemeProvider.tsx       # Theme context and provider
│   └── index.ts               # Exports
├── components/
│   ├── Header.tsx             # App header with logo
│   └── CommonUI.tsx           # Reusable components
├── screens/
│   ├── LoginScreen.tsx        # UPDATED
│   ├── HomeScreen.tsx         # UPDATED
│   ├── ProfileScreen.tsx      # UPDATED
│   ├── FindRequestsScreen.tsx # TODO
│   ├── CreateRequestScreen.tsx# TODO
│   ├── InboxScreen.tsx        # TODO
│   ├── RequestDetailScreen.tsx# TODO
│   └── ...
├── App.tsx                    # UPDATED - includes ThemeProvider
└── navigation/
    └── RootNavigator.tsx      # UPDATED - theme-aware styling
```

---

## Support & Notes

- All theme colors are automatically applied based on mode (dark/light)
- No additional imports needed beyond what's shown in examples
- Spacing constants prevent hardcoded pixel values
- Border colors always use themeColors.border for consistency
- Text colors should use themeColors.text or themeColors.textSecondary
- All UI components handle disabled states appropriately

---

## Next Phase

Once all screens are updated:
1. Test end-to-end dark/light mode switching
2. Verify app works with actual backend (Vercel)
3. Test on real mobile devices (Android + iOS)
4. Gather user feedback on design/UX
5. Fine-tune spacing and sizing if needed
