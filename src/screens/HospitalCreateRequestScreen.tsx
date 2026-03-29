import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Text } from "react-native-paper";
import { userApi } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { RequestMap } from "@/components/RequestMap";
import { useTheme } from "@/theme";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export function HospitalCreateRequestScreen({ navigation }: any) {
  const { themeColors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [form, setForm] = useState({
    patient_name: "",
    description: "",
    patient_age: "",
    blood_group_needed: "O+",
    units_required: "1",
    urgency: "URGENT" as "STANDARD" | "URGENT" | "CRITICAL",
    required_by_datetime: new Date(Date.now() + 3600_000),
    hospital_name: "",
    lat: "",
    lng: "",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await userApi.getHospitalProfile();
        setForm((prev) => ({
          ...prev,
          hospital_name: profile.facility_name || prev.hospital_name,
          lat: String(profile.location?.lat ?? prev.lat),
          lng: String(profile.location?.lng ?? prev.lng),
        }));
      } catch {
        // Keep screen usable even if profile fetch fails.
      }
    };

    void loadProfile();
  }, []);

  const createRequest = async () => {
    try {
      const units = Number(form.units_required);
      const lat = Number(form.lat);
      const lng = Number(form.lng);

      if (!form.patient_name.trim() || !form.hospital_name.trim()) {
        Alert.alert("Error", "Patient name and hospital name are required.");
        return;
      }
      if (!Number.isInteger(units) || units <= 0 || units > 20) {
        Alert.alert("Error", "Units must be between 1 and 20.");
        return;
      }
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        Alert.alert("Error", "Please enter valid coordinates.");
        return;
      }
      if (form.required_by_datetime <= new Date()) {
        Alert.alert("Error", "Required by time must be in the future.");
        return;
      }

      setLoading(true);
      await userApi.createRequest({
        patient_name: form.patient_name.trim(),
        description: form.description.trim() || undefined,
        patient_age: form.patient_age ? Number(form.patient_age) : undefined,
        blood_group_needed: form.blood_group_needed,
        units_required: units,
        urgency: form.urgency,
        required_by_datetime: form.required_by_datetime.toISOString(),
        hospital_name: form.hospital_name.trim(),
        location: { lat, lng },
      });

      Alert.alert("Success", "Request created successfully.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      Alert.alert("Create Request Error", msg);
    } finally {
      setLoading(false);
    }
  };

  const mapCenter = { lat: Number(form.lat) || 0, lng: Number(form.lng) || 0 };

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.bg }]} contentContainerStyle={styles.content}>
      <View style={styles.pageTitleRow}>
        <View style={styles.pageIconDot} />
        <Text variant="headlineSmall" style={[styles.title, { color: themeColors.text }]}>Create Request</Text>
      </View>
      <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>Publish a verified blood request for your facility</Text>

      <Text style={[styles.sectionLabel, { color: themeColors.textSecondary }]}>PATIENT DETAILS</Text>

      <TextInput style={[styles.input, { borderColor: themeColors.border, backgroundColor: themeColors.surface, color: themeColors.text }]} placeholder="Patient Name" placeholderTextColor={themeColors.textSecondary} value={form.patient_name} onChangeText={(text) => setForm((p) => ({ ...p, patient_name: text }))} />
      <TextInput style={[styles.input, { borderColor: themeColors.border, backgroundColor: themeColors.surface, color: themeColors.text }]} placeholder="Hospital Name" placeholderTextColor={themeColors.textSecondary} value={form.hospital_name} onChangeText={(text) => setForm((p) => ({ ...p, hospital_name: text }))} />
      <TextInput style={[styles.input, { borderColor: themeColors.border, backgroundColor: themeColors.surface, color: themeColors.text }]} placeholder="Description" placeholderTextColor={themeColors.textSecondary} value={form.description} onChangeText={(text) => setForm((p) => ({ ...p, description: text }))} />

      <View style={styles.row}>
        <TextInput style={[styles.input, styles.flex, { borderColor: themeColors.border, backgroundColor: themeColors.surface, color: themeColors.text }]} placeholder="Patient Age" placeholderTextColor={themeColors.textSecondary} keyboardType="number-pad" value={form.patient_age} onChangeText={(text) => setForm((p) => ({ ...p, patient_age: text }))} />
        <TextInput style={[styles.input, styles.flex, { borderColor: themeColors.border, backgroundColor: themeColors.surface, color: themeColors.text }]} placeholder="Units" placeholderTextColor={themeColors.textSecondary} keyboardType="number-pad" value={form.units_required} onChangeText={(text) => setForm((p) => ({ ...p, units_required: text }))} />
      </View>

      <Text style={[styles.sectionLabel, { color: themeColors.textSecondary }]}>BLOOD GROUP</Text>
      <BloodGroupDropdown
        value={form.blood_group_needed}
        options={BLOOD_GROUPS}
        onChange={(next) => setForm((p) => ({ ...p, blood_group_needed: next }))}
      />

      <Text style={[styles.sectionLabel, { color: themeColors.textSecondary }]}>URGENCY</Text>
      <View style={styles.chipWrap}>
        {(["STANDARD", "URGENT", "CRITICAL"] as const).map((u) => (
          <TouchableOpacity key={u} style={[styles.chip, form.urgency === u && styles.chipActive]} onPress={() => setForm((p) => ({ ...p, urgency: u }))}>
            <Text style={form.urgency === u ? styles.chipTextActive : [styles.chipText, { color: themeColors.textSecondary }]}>{u}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.sectionLabel, { color: themeColors.textSecondary }]}>REQUIRED TIME</Text>
      <TouchableOpacity style={[styles.dateBtn, { borderColor: themeColors.border, backgroundColor: themeColors.surface }]} onPress={() => setShowDatePicker(true)}>
        <Text style={[styles.dateText, { color: themeColors.text }]}>Required by: {form.required_by_datetime.toLocaleString()}</Text>
      </TouchableOpacity>
      {showDatePicker ? (
        <DateTimePicker
          value={form.required_by_datetime}
          mode="datetime"
          display="default"
          minimumDate={new Date()}
          onChange={(_, date) => {
            setShowDatePicker(false);
            if (date) setForm((p) => ({ ...p, required_by_datetime: date }));
          }}
        />
      ) : null}

      <Text style={[styles.sectionLabel, { color: themeColors.textSecondary }]}>REQUEST LOCATION</Text>
      <View style={styles.row}>
        <TextInput style={[styles.input, styles.flex, { borderColor: themeColors.border, backgroundColor: themeColors.surface, color: themeColors.text }]} placeholder="Latitude" placeholderTextColor={themeColors.textSecondary} keyboardType="decimal-pad" value={form.lat} onChangeText={(text) => setForm((p) => ({ ...p, lat: text }))} />
        <TextInput style={[styles.input, styles.flex, { borderColor: themeColors.border, backgroundColor: themeColors.surface, color: themeColors.text }]} placeholder="Longitude" placeholderTextColor={themeColors.textSecondary} keyboardType="decimal-pad" value={form.lng} onChangeText={(text) => setForm((p) => ({ ...p, lng: text }))} />
      </View>

      <RequestMap
        center={mapCenter}
        points={form.lat && form.lng ? [{ id: "draft", lat: Number(form.lat), lng: Number(form.lng), label: form.hospital_name || "Draft request", color: "#e83b55" }] : []}
        onMapPress={(lat, lng) => setForm((p) => ({ ...p, lat: lat.toFixed(6), lng: lng.toFixed(6) }))}
        radiusMeters={8000}
        height={250}
      />

      <TouchableOpacity style={[styles.submitBtn, loading && styles.disabled]} onPress={createRequest} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Create Request</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16, gap: 10, paddingBottom: 24 },
  pageTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  pageIconDot: { width: 10, height: 10, borderRadius: 999, backgroundColor: "#C8102E" },
  title: { fontWeight: "800", marginBottom: 2, letterSpacing: -0.4 },
  subtitle: { fontSize: 12, marginBottom: 8 },
  sectionLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.9, marginTop: 6, marginBottom: 2 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, backgroundColor: "#fff", fontSize: 14 },
  row: { flexDirection: "row", gap: 8 },
  flex: { flex: 1 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: "#d1d5db", backgroundColor: "#fff" },
  chipActive: { backgroundColor: "#e83b55", borderColor: "#e83b55" },
  chipText: { color: "#374151", fontWeight: "600" },
  chipTextActive: { color: "#fff", fontWeight: "700" },
  dateBtn: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11 },
  dateText: { color: "#111827" },
  submitBtn: { backgroundColor: "#e83b55", borderRadius: 12, paddingVertical: 13, alignItems: "center", marginTop: 8 },
  submitText: { color: "#fff", fontWeight: "700" },
  disabled: { opacity: 0.6 },
});
