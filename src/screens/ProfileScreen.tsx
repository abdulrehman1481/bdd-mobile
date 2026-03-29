import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import { Text } from "react-native-paper";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import * as Location from "expo-location";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { userApi, DonorProfile } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { useTheme, Spacing, BorderRadius } from "@/theme";
import { RequestMap } from "@/components/RequestMap";
import { PrimaryButton, Section, Badge, Card } from "@/components/CommonUI";
import { useAuth } from "@/contexts/AuthContext";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { themeColors, mode, setThemeMode } = useTheme();
  const { state, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<DonorProfile | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [form, setForm] = useState({
    blood_group: "O+",
    date_of_birth: "1998-01-01",
    weight_kg: "60",
    gender: "O" as "M" | "F" | "O",
    is_available: true,
    lat: "",
    lng: "",
  });

  const loadProfile = async () => {
    try {
      setLoading(true);
      const prof = await userApi.getDonorProfile();
      setProfile(prof);
      setForm({
        blood_group: prof.blood_group,
        date_of_birth: prof.date_of_birth || "1998-01-01",
        weight_kg: String(prof.weight_kg || 60),
        gender: (prof.gender as "M" | "F" | "O") || "O",
        is_available: prof.is_available,
        lat: String(prof.location?.lat || ""),
        lng: String(prof.location?.lng || ""),
      });
    } catch (err) {
      const msg = await buildApiErrorMessage(err);
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const detectLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required");
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const lat = location.coords.latitude.toFixed(6);
      const lng = location.coords.longitude.toFixed(6);
      setForm((prev) => ({ ...prev, lat, lng }));
      Alert.alert("✓ Success", `Location detected: ${lat}, ${lng}`);
    } catch (err) {
      Alert.alert("Error", "Unable to detect location");
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split("T")[0];
      setForm((prev) => ({ ...prev, date_of_birth: dateStr }));
    }
  };

  const openDatePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: new Date(form.date_of_birth || "1998-01-01"),
        onChange: handleDateChange,
        mode: "date",
      });
    } else {
      setShowDatePicker(true);
    }
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      const weight = Number(form.weight_kg);

      if (!Number.isFinite(weight) || weight < 30 || weight > 300) {
        Alert.alert("Error", "Weight must be between 30 kg and 300 kg");
        return;
      }

      if (!form.lat || !form.lng) {
        Alert.alert("Error", "Please set your location");
        return;
      }

      await userApi.upsertDonorProfile({
        blood_group: form.blood_group,
        date_of_birth: form.date_of_birth,
        weight_kg: weight,
        gender: form.gender,
        is_available: form.is_available,
        location: { lat: Number(form.lat), lng: Number(form.lng) },
      });

      Alert.alert("✓ Success", "Profile updated successfully");
      await loadProfile();
    } catch (err) {
      const msg = await buildApiErrorMessage(err);
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: themeColors.bg, paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color="#C8102E" />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: themeColors.bg, paddingTop: insets.top }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.pageHeader}>
        <View style={styles.pageTitleRow}>
          <View style={styles.pageIconDot} />
          <Text style={[styles.pageTitle, { color: themeColors.text }]}>Profile</Text>
        </View>
        <Text style={[styles.pageSub, { color: themeColors.textSecondary }]}>Manage donation readiness and personal details</Text>
      </View>

      <Card style={[styles.profileHero, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {(state.user?.first_name || "D").slice(0, 1).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.profileName, { color: themeColors.text }]}>
          {state.user?.first_name || "Donor"}
        </Text>
        <View style={styles.heroBadgeWrap}>
          <Badge text={form.blood_group} variant="blood-group" bloodGroup={form.blood_group} size="md" />
          <Text style={[styles.heroBadgeLabel, { color: themeColors.textSecondary }]}>Blood Type</Text>
        </View>
      </Card>

      <View style={styles.profileStatsRow}>
        <Card style={[styles.profileStatCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
          <Text style={[styles.profileStatValue, { color: themeColors.text }]}>{profile?.is_eligible_to_donate ? "Yes" : "No"}</Text>
          <Text style={[styles.profileStatLabel, { color: themeColors.textSecondary }]}>Eligible</Text>
        </Card>
        <Card style={[styles.profileStatCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
          <Text style={[styles.profileStatValue, { color: themeColors.text }]}>{profile?.last_donation_date ? "1" : "0"}</Text>
          <Text style={[styles.profileStatLabel, { color: themeColors.textSecondary }]}>Donations</Text>
        </Card>
        <Card style={[styles.profileStatCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
          <Text style={[styles.profileStatValue, { color: "#2ECC71" }]}>{form.is_available ? "On" : "Off"}</Text>
          <Text style={[styles.profileStatLabel, { color: themeColors.textSecondary }]}>Availability</Text>
        </Card>
      </View>

      {/* PERSONAL INFORMATION SECTION */}
      <Section title="PERSONAL INFORMATION">
        <View style={styles.section}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Blood Group
          </Text>
          <BloodGroupDropdown
            value={form.blood_group}
            options={BLOOD_GROUPS}
            onChange={(next) => setForm((prev) => ({ ...prev, blood_group: next }))}
          />
          <Text style={[styles.fieldHint, { color: themeColors.textSecondary }]}>Use your latest blood group from medical record.</Text>
        </View>

        <View style={styles.section}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Date of Birth
          </Text>
          <PrimaryButton
            variant={form.date_of_birth ? "secondary" : "ghost"}
            onPress={openDatePicker}
            fullWidth
          >
            📅 {form.date_of_birth || "Select Date"}
          </PrimaryButton>
          {showDatePicker && Platform.OS === "ios" && (
            <DateTimePicker
              value={new Date(form.date_of_birth || "1998-01-01")}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Weight (kg)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
                color: themeColors.text,
              },
            ]}
            placeholder="Enter weight in kg"
            placeholderTextColor={themeColors.textSecondary}
            value={form.weight_kg}
            onChangeText={(text) => setForm((prev) => ({ ...prev, weight_kg: text }))}
            editable={!saving}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.section}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Gender
          </Text>
          <View style={styles.genderContainer}>
            {(["M", "F", "O"] as const).map((g) => (
              <PrimaryButton
                key={g}
                variant={form.gender === g ? "primary" : "ghost"}
                onPress={() => setForm((prev) => ({ ...prev, gender: g }))}
                size="sm"
              >
                {g === "M" ? "👨 Male" : g === "F" ? "👩 Female" : "🧑 Other"}
              </PrimaryButton>
            ))}
          </View>
        </View>
      </Section>

      <Section title="APP APPEARANCE">
        <View style={styles.themeRow}>
          <PrimaryButton
            variant={mode === "dark" ? "primary" : "ghost"}
            size="sm"
            onPress={() => setThemeMode("dark")}
            style={styles.themeBtn}
          >
            Dark
          </PrimaryButton>
          <PrimaryButton
            variant={mode === "light" ? "primary" : "ghost"}
            size="sm"
            onPress={() => setThemeMode("light")}
            style={styles.themeBtn}
          >
            Light
          </PrimaryButton>
        </View>
      </Section>

      <Section title="ACCOUNT">
        <PrimaryButton
          fullWidth
          variant="danger"
          onPress={signOut}
        >
          Log Out
        </PrimaryButton>
      </Section>

      {/* LOCATION INFORMATION SECTION */}
      <Section title="LOCATION INFORMATION">
        <View style={styles.section}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Current Location
          </Text>
          <View style={[styles.locationInfo, { backgroundColor: themeColors.surfaceAlt, borderColor: themeColors.border }]}>
            <Text style={[styles.locationText, { color: themeColors.textSecondary }]}>
              Lat: {form.lat || "0"} | Lng: {form.lng || "0"}
            </Text>
          </View>
          <PrimaryButton
            variant="secondary"
            fullWidth
            onPress={detectLocation}
            style={{ marginTop: Spacing.md }}
          >
            📍 Auto Detect Location
          </PrimaryButton>
        </View>

        <View style={styles.section}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Manual Location Input
          </Text>
          <View style={styles.locationContainer}>
            <TextInput
              style={[
                styles.locationInput,
                {
                  backgroundColor: themeColors.surface,
                  borderColor: themeColors.border,
                  color: themeColors.text,
                },
              ]}
              placeholder="Latitude"
              placeholderTextColor={themeColors.textSecondary}
              value={form.lat}
              onChangeText={(text) => setForm((prev) => ({ ...prev, lat: text }))}
              editable={!saving}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={[
                styles.locationInput,
                {
                  backgroundColor: themeColors.surface,
                  borderColor: themeColors.border,
                  color: themeColors.text,
                },
              ]}
              placeholder="Longitude"
              placeholderTextColor={themeColors.textSecondary}
              value={form.lng}
              onChangeText={(text) => setForm((prev) => ({ ...prev, lng: text }))}
              editable={!saving}
              keyboardType="decimal-pad"
            />
          </View>
        </View>
      </Section>

      {/* DONATION STATUS SECTION */}
      <Section title="DONATION STATUS">
        <View style={[styles.toggleRow, { borderBottomColor: themeColors.border, borderBottomWidth: 1, paddingBottom: Spacing.lg }]}>
          <Text variant="labelLarge" style={{ color: themeColors.text }}>
            Available to Donate
          </Text>
          <PrimaryButton
            variant={form.is_available ? "primary" : "ghost"}
            size="sm"
            onPress={() => setForm((prev) => ({ ...prev, is_available: !prev.is_available }))}
          >
            {form.is_available ? "✓ Yes" : "✗ No"}
          </PrimaryButton>
        </View>
      </Section>

      {/* SAVE BUTTON */}
      <PrimaryButton
        fullWidth
        onPress={saveProfile}
        disabled={saving}
        style={{ marginBottom: Spacing.xxl }}
      >
        {saving ? <ActivityIndicator color="white" /> : "💾 Save Profile Changes"}
      </PrimaryButton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  pageHeader: {
    marginBottom: 10,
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
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  pageSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "500",
  },
  profileHero: {
    alignItems: "center",
    borderRadius: 18,
    marginBottom: Spacing.md,
  },
  avatarLarge: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: "#C8102E",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  avatarLargeText: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  heroBadgeWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  heroBadgeLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  profileStatsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: Spacing.lg,
  },
  profileStatCard: {
    flex: 1,
    borderRadius: 14,
    alignItems: "center",
  },
  profileStatValue: {
    fontWeight: "800",
    fontSize: 22,
    marginBottom: 4,
  },
  profileStatLabel: {
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  fieldHint: {
    marginTop: 8,
    fontSize: 12,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  label: {
    marginBottom: Spacing.md,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 14,
  },
  bloodGroupContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  bloodGroupButton: {
    flex: 1,
    minWidth: "30%",
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  themeRow: {
    flexDirection: "row",
    gap: 10,
  },
  themeBtn: {
    flex: 1,
  },
  genderContainer: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  locationContainer: {
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  locationInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 14,
  },
  locationInfo: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
  },
  locationText: {
    fontSize: 12,
    fontWeight: "500",
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: Spacing.lg,
  },
});
