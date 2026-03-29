import React, { useState } from "react";
import {
  View,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from "react-native";
import { Text } from "react-native-paper";
import * as Location from "expo-location";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme, Spacing, BorderRadius } from "@/theme";
import { PrimaryButton, Section } from "@/components/CommonUI";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";
import { RequestMap } from "@/components/RequestMap";

function isValidCoordinate(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export function SignUpScreen({ navigation }: any) {
  const { signUp } = useAuth();
  const { themeColors } = useTheme();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);

  const latNum = Number(lat);
  const lngNum = Number(lng);
  const hasValidLocation = isValidCoordinate(latNum, lngNum);

  const detectLocation = async () => {
    try {
      setDetectingLocation(true);
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert("Permission Required", "Location permission is required to auto-fill your coordinates.");
        return;
      }

      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLat(current.coords.latitude.toFixed(6));
      setLng(current.coords.longitude.toFixed(6));
      Alert.alert("Location Added", "Your current location was fetched successfully.");
    } catch (error) {
      Alert.alert("Location Error", "Unable to fetch location. You can enter coordinates manually.");
    } finally {
      setDetectingLocation(false);
    }
  };

  const handleSignUp = async () => {
    if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters");
      return;
    }

    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
      Alert.alert("Error", "Please provide valid location coordinates (lat/lng).");
      return;
    }

    setLoading(true);
    try {
      await signUp({
        first_name: firstName,
        last_name: lastName,
        email,
        phone_number: phone,
        password,
        donorProfile: {
          blood_group: bloodGroup,
          location: { lat: latNum, lng: lngNum },
          is_available: true,
        },
      });
    } catch (error) {
      Alert.alert("Sign Up Error", error instanceof Error ? error.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: themeColors.bg }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageHeader}>
        <View style={styles.pageTitleRow}>
          <View style={styles.pageIconDot} />
          <Text style={[styles.pageTitle, { color: themeColors.text }]}>Create Account</Text>
        </View>
        <Text style={[styles.pageSub, { color: themeColors.textSecondary }]}>Join BloodLink as a donor</Text>
      </View>

      <View style={styles.header}>
        <Text variant="headlineLarge" style={[styles.title, { color: "#C8102E" }]}>
          CREATE ACCOUNT
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: themeColors.textSecondary }]}>
          Join BloodLink as a donor
        </Text>
      </View>

      <Section title="PERSONAL INFORMATION">
        <View style={[styles.form, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}> 
          <Text style={[styles.formLabel, { color: themeColors.text }]}>First Name</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Enter first name"
            placeholderTextColor={themeColors.textSecondary}
            value={firstName}
            onChangeText={setFirstName}
            editable={!loading}
          />

          <Text style={[styles.formLabel, { color: themeColors.text }]}>Last Name</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Enter last name"
            placeholderTextColor={themeColors.textSecondary}
            value={lastName}
            onChangeText={setLastName}
            editable={!loading}
          />

          <Text style={[styles.formLabel, { color: themeColors.text }]}>Email Address</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Enter email"
            placeholderTextColor={themeColors.textSecondary}
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={[styles.formLabel, { color: themeColors.text }]}>Phone Number</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Enter phone number"
            placeholderTextColor={themeColors.textSecondary}
            value={phone}
            onChangeText={setPhone}
            editable={!loading}
            keyboardType="phone-pad"
          />

          <Text style={[styles.formLabel, { color: themeColors.text }]}>Blood Group</Text>
          <BloodGroupDropdown
            value={bloodGroup}
            options={["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
            onChange={setBloodGroup}
          />
        </View>
      </Section>

      <Section title="LOCATION">
        <View style={[styles.form, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}> 
          <Text style={[styles.locationHint, { color: themeColors.textSecondary }]}>Use current location to match nearby requests accurately.</Text>

          <PrimaryButton
            fullWidth
            variant="secondary"
            onPress={detectLocation}
            disabled={detectingLocation || loading}
          >
            {detectingLocation ? <ActivityIndicator color="#C8102E" size="small" /> : "Detect My Location"}
          </PrimaryButton>

          <View style={styles.coordRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.formLabel, { color: themeColors.text }]}>Latitude</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: themeColors.surface,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="24.860700"
                placeholderTextColor={themeColors.textSecondary}
                value={lat}
                onChangeText={setLat}
                editable={!loading}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.formLabel, { color: themeColors.text }]}>Longitude</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: themeColors.surface,
                    borderColor: themeColors.border,
                    color: themeColors.text,
                  },
                ]}
                placeholder="67.001100"
                placeholderTextColor={themeColors.textSecondary}
                value={lng}
                onChangeText={setLng}
                editable={!loading}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.mapPreviewWrap}>
            <RequestMap
              center={hasValidLocation ? { lat: latNum, lng: lngNum } : { lat: 0, lng: 0 }}
              points={
                hasValidLocation
                  ? [
                      {
                        id: "signup-location",
                        label: "Signup location",
                        lat: latNum,
                        lng: lngNum,
                        color: "#C8102E",
                      },
                    ]
                  : []
              }
              radiusMeters={4000}
              height={190}
              onMapPress={(nextLat, nextLng) => {
                setLat(nextLat.toFixed(6));
                setLng(nextLng.toFixed(6));
              }}
            />
          </View>
        </View>
      </Section>

      <Section title="SECURITY">
        <View style={[styles.form, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}> 
          <Text style={[styles.formLabel, { color: themeColors.text }]}>Password</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Enter password (min 8 chars)"
            placeholderTextColor={themeColors.textSecondary}
            value={password}
            onChangeText={setPassword}
            editable={!loading}
            secureTextEntry
          />

          <Text style={[styles.formLabel, { color: themeColors.text }]}>Confirm Password</Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Confirm password"
            placeholderTextColor={themeColors.textSecondary}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            editable={!loading}
            secureTextEntry
          />

          <PrimaryButton
            fullWidth
            onPress={handleSignUp}
            disabled={loading}
            style={{ marginTop: Spacing.xl }}
          >
            {loading ? <ActivityIndicator color="white" /> : "Create Account"}
          </PrimaryButton>
        </View>
      </Section>

      <View style={styles.footer}>
        <Text style={{ color: themeColors.text }}>Already have an account?</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.linkText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  pageHeader: {
    marginBottom: Spacing.lg,
  },
  pageTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pageIconDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#C8102E",
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  pageSub: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "500",
  },
  header: {
    marginBottom: Spacing.xl,
    alignItems: "center",
  },
  title: {
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  form: {
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  locationHint: {
    fontSize: 12,
    marginBottom: 10,
  },
  coordRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  mapPreviewWrap: {
    marginTop: 12,
    borderRadius: 12,
    overflow: "hidden",
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.sm,
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
    fontSize: 14,
  },
  footer: {
    alignItems: "center",
    gap: 8,
  },
  linkText: {
    color: "#F87171",
    fontWeight: "700",
    fontSize: 14,
  },
});
