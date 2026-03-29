import React, { useMemo, useState } from "react";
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
import { userApi, MedicalCenter } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { RequestMap } from "@/components/RequestMap";
import { useTheme } from "@/theme";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const PAK_CITY_POINTS = [
  { city: "Karachi", lat: 24.8607, lng: 67.0011 },
  { city: "Lahore", lat: 31.5204, lng: 74.3587 },
  { city: "Islamabad", lat: 33.6844, lng: 73.0479 },
  { city: "Rawalpindi", lat: 33.5651, lng: 73.0169 },
  { city: "Peshawar", lat: 34.0151, lng: 71.5249 },
  { city: "Quetta", lat: 30.1798, lng: 66.975 },
  { city: "Multan", lat: 30.1575, lng: 71.5249 },
  { city: "Faisalabad", lat: 31.4504, lng: 73.135 },
  { city: "Sargodha", lat: 32.0836, lng: 72.6711 },
  { city: "Gujranwala", lat: 32.1877, lng: 74.1945 },
];

function isValidCoordinate(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);
}

function distanceSq(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = lat1 - lat2;
  const dLng = lng1 - lng2;
  return dLat * dLat + dLng * dLng;
}

function inferNearestCity(lat: number, lng: number): string {
  let bestCity = "Lahore";
  let best = Number.POSITIVE_INFINITY;
  for (const point of PAK_CITY_POINTS) {
    const d = distanceSq(lat, lng, point.lat, point.lng);
    if (d < best) {
      best = d;
      bestCity = point.city;
    }
  }
  return bestCity;
}

export function CreateRequestScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { themeColors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [centersLoading, setCentersLoading] = useState(false);
  const [centerLoadError, setCenterLoadError] = useState<string>("");
  const [showHospitalDropdown, setShowHospitalDropdown] = useState(false);
  const [hospitalQuery, setHospitalQuery] = useState("");
  const [centers, setCenters] = useState<MedicalCenter[]>([]);
  const [selectedCenterId, setSelectedCenterId] = useState<string>("");
  const [form, setForm] = useState({
    patient_name: "",
    description: "",
    patient_age: "",
    blood_group_needed: "O+",
    units_required: "1",
    urgency: "URGENT" as "STANDARD" | "URGENT" | "CRITICAL",
    required_by_datetime: new Date(),
    hospital_name: "",
    lat: "",
    lng: "",
  });

  React.useEffect(() => {
    void loadProfile();
  }, []);

  const loadNearbyCenters = async (lat?: number, lng?: number, cityHint?: string) => {
    setCentersLoading(true);
    setCenterLoadError("");

    try {
      const targetCity = cityHint || (isValidCoordinate(Number(lat), Number(lng)) ? inferNearestCity(Number(lat), Number(lng)) : undefined);
      const centerData = await userApi.getMedicalCenters({
        city: targetCity,
        compact: true,
        limit: 60,
      });
      const rows = (centerData.items || []).filter((item) =>
        isValidCoordinate(Number(item.location?.lat), Number(item.location?.lng))
      );
      setCenters(rows);

      // If city-scoped query returns nothing, fetch a broader list.
      if (!rows.length) {
        const fallback = await userApi.getMedicalCenters({ compact: true, limit: 60 });
        const fallbackRows = (fallback.items || []).filter((item) =>
          isValidCoordinate(Number(item.location?.lat), Number(item.location?.lng))
        );
        setCenters(fallbackRows);
      }
    } catch (error) {
      setCenters([]);
      const msg = await buildApiErrorMessage(error);
      setCenterLoadError(msg);

      try {
        const fallback = await userApi.getMedicalCenters({ compact: true, limit: 40 });
        const fallbackRows = (fallback.items || []).filter((item) =>
          isValidCoordinate(Number(item.location?.lat), Number(item.location?.lng))
        );
        setCenters(fallbackRows);
        if (fallbackRows.length) {
          setCenterLoadError("");
        }
      } catch {
        // Keep original error message.
      }
    } finally {
      setCentersLoading(false);
    }
  };

  const loadProfile = async () => {
    try {
      const prof = await userApi.getDonorProfile();
      const profileLat = Number(prof.location?.lat);
      const profileLng = Number(prof.location?.lng);

      if (typeof prof.location?.lat === "number" && typeof prof.location?.lng === "number") {
        const cityHint = isValidCoordinate(profileLat, profileLng)
          ? inferNearestCity(profileLat, profileLng)
          : undefined;
        await loadNearbyCenters(profileLat, profileLng, cityHint);
      } else {
        await loadNearbyCenters();
      }

      setForm((prev) => ({
        ...prev,
        lat: String(prof.location?.lat || ""),
        lng: String(prof.location?.lng || ""),
      }));
    } catch (err) {
      await loadNearbyCenters();
    }
  };

  const createRequest = async () => {
    try {
      const patientName = form.patient_name.trim();
      const hospitalName = form.hospital_name.trim();

      if (!patientName) {
        Alert.alert("Error", "Patient name is required");
        return;
      }

      if (!hospitalName) {
        Alert.alert("Error", "Hospital name is required");
        return;
      }

      if (!form.lat || !form.lng) {
        Alert.alert("Error", "Location is required");
        return;
      }

      const latNum = Number(form.lat);
      const lngNum = Number(form.lng);
      if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
        Alert.alert("Error", "Enter valid coordinates (lat -90 to 90, lng -180 to 180)");
        return;
      }

      const minFuture = Date.now() + 60_000;
      if (form.required_by_datetime.getTime() <= minFuture) {
        Alert.alert("Error", "Required by date must be at least 1 minute in the future");
        return;
      }

      const units = Number(form.units_required);
      if (!Number.isInteger(units) || units <= 0 || units > 20) {
        Alert.alert("Error", "Units must be between 1 and 20");
        return;
      }

      const patientAge = form.patient_age ? Number(form.patient_age) : undefined;
      if (typeof patientAge === "number" && (!Number.isInteger(patientAge) || patientAge < 0 || patientAge > 130)) {
        Alert.alert("Error", "Patient age must be a valid number between 0 and 130");
        return;
      }

      setLoading(true);

      const payload = {
        patient_name: patientName,
        description: form.description.trim() || undefined,
        patient_age: patientAge,
        blood_group_needed: form.blood_group_needed,
        units_required: units,
        urgency: form.urgency,
        required_by_datetime: form.required_by_datetime.toISOString(),
        hospital_name: hospitalName,
        location: { lat: latNum, lng: lngNum },
      };

      try {
        await userApi.createRequest(payload);
      } catch (firstError) {
        const firstMessage = await buildApiErrorMessage(firstError);
        if (!firstMessage.toLowerCase().includes("network error")) {
          throw firstError;
        }
        // Single retry for transient network issues.
        await userApi.createRequest(payload);
      }

      Alert.alert("Success", "Request created successfully!", [
        {
          text: "OK",
          onPress: () => navigation.navigate("FindRequests", { refreshTs: Date.now() }),
        },
      ]);
    } catch (err) {
      const msg = await buildApiErrorMessage(err);
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  const detectMyLocationAndCenters = async () => {
    try {
      setDetectingLocation(true);

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert("Permission Required", "Location permission is needed to find nearby hospitals.");
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const lat = Number(current.coords.latitude.toFixed(6));
      const lng = Number(current.coords.longitude.toFixed(6));
      const cityHint = inferNearestCity(lat, lng);

      setSelectedCenterId("");
      setForm((prev) => ({
        ...prev,
        lat: String(lat),
        lng: String(lng),
      }));

      await loadNearbyCenters(lat, lng, cityHint);

      Alert.alert("Success", `Location detected near ${cityHint}. Hospitals refreshed.`);
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      Alert.alert(
        "Location Error",
        msg || "Unable to detect current location. Make sure location services are enabled."
      );
    } finally {
      setDetectingLocation(false);
    }
  };

  const openDatePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: form.required_by_datetime,
        mode: "date",
        is24Hour: false,
        minimumDate: new Date(),
        onChange: (_event, selectedDate) => {
          if (!selectedDate) return;
          DateTimePickerAndroid.open({
            value: selectedDate,
            mode: "time",
            is24Hour: false,
            onChange: (_timeEvent, selectedTime) => {
              if (!selectedTime) return;
              const merged = new Date(selectedDate);
              merged.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
              setForm((prev) => ({ ...prev, required_by_datetime: merged }));
            },
          });
        },
      });
      return;
    }

    setShowDatePicker(true);
  };

  const hospitalMapPoints = centers
    .filter((center) => isValidCoordinate(Number(center.location?.lat), Number(center.location?.lng)))
    .map((center) => ({
      id: String(center.id),
      label: center.name,
      lat: center.location.lat,
      lng: center.location.lng,
      color: "#3b82f6",
      description: `${center.city || ""} ${center.area || ""}`.trim(),
    }));

  const myLat = Number(form.lat);
  const myLng = Number(form.lng);
  const myLocationPoint = isValidCoordinate(myLat, myLng)
    ? [
        {
          id: "__me",
          label: "Your location",
          lat: myLat,
          lng: myLng,
          color: "#16a34a",
          description: "Detected or selected request location",
        },
      ]
    : [];
  const mapPoints = [...hospitalMapPoints, ...myLocationPoint];

  const centerFromSelection = centers.find((item) => String(item.id) === selectedCenterId) || null;

  const filteredCenters = useMemo(() => {
    const query = hospitalQuery.trim().toLowerCase();
    if (!query) return centers;
    return centers.filter((center) => {
      const haystack = `${center.name} ${center.city || ""} ${center.area || ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [centers, hospitalQuery]);

  const mapCenter = centerFromSelection
    ? centerFromSelection.location
    : {
        lat: Number(form.lat) || 0,
        lng: Number(form.lng) || 0,
      };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top, backgroundColor: themeColors.bg }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.pageHeader}>
        <View style={styles.pageTitleRow}>
          <View style={styles.pageIconDot} />
          <Text variant="headlineSmall" style={[styles.title, { color: themeColors.text }]}> 
            Create Blood Request
          </Text>
        </View>
        <Text style={[styles.pageSub, { color: themeColors.textSecondary }]}>Share verified patient details to reach donors faster</Text>
      </View>

      <View style={styles.section}>
        <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
          Patient Name *
        </Text>
        <TextInput
          style={[styles.input, { backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="Enter patient full name"
          placeholderTextColor={themeColors.textSecondary}
          value={form.patient_name}
          onChangeText={(text) => setForm((prev) => ({ ...prev, patient_name: text }))}
          editable={!loading}
        />
      </View>

      <View style={styles.section}>
        <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
          Description
        </Text>
        <TextInput
          style={[styles.input, { height: 80, backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="Any additional details"
          placeholderTextColor={themeColors.textSecondary}
          value={form.description}
          onChangeText={(text) => setForm((prev) => ({ ...prev, description: text }))}
          editable={!loading}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.section, { flex: 1 }]}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Patient Age
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}
            placeholder="Age"
            placeholderTextColor={themeColors.textSecondary}
            value={form.patient_age}
            onChangeText={(text) => setForm((prev) => ({ ...prev, patient_age: text }))}
            editable={!loading}
            keyboardType="number-pad"
          />
        </View>

        <View style={[styles.section, { flex: 1 }]}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Blood Group *
          </Text>
          <BloodGroupDropdown
            value={form.blood_group_needed}
            options={BLOOD_GROUPS}
            onChange={(next) => setForm((prev) => ({ ...prev, blood_group_needed: next }))}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.section, { flex: 1 }]}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Units Required *
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}
            placeholder="Number of units"
            placeholderTextColor={themeColors.textSecondary}
            value={form.units_required}
            onChangeText={(text) => setForm((prev) => ({ ...prev, units_required: text }))}
            editable={!loading}
            keyboardType="number-pad"
          />
        </View>

        <View style={[styles.section, { flex: 1 }]}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Urgency *
          </Text>
          <BloodGroupDropdown
            value={form.urgency}
            options={["STANDARD", "URGENT", "CRITICAL"]}
            onChange={(next) => setForm((prev) => ({ ...prev, urgency: next as "STANDARD" | "URGENT" | "CRITICAL" }))}
          />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.rowBetween}>
          <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
            Hospital Name *
          </Text>
          <View style={styles.dropdownActions}>
            <TouchableOpacity onPress={() => setShowHospitalDropdown((prev) => !prev)}>
              <Text style={styles.dropdownToggle}>{showHospitalDropdown ? "Hide" : "Show"} list</Text>
            </TouchableOpacity>
            {centerLoadError && (
              <TouchableOpacity 
                onPress={() => {
                  const latNum = Number(form.lat);
                  const lngNum = Number(form.lng);
                  const cityHint = isValidCoordinate(latNum, lngNum)
                    ? inferNearestCity(latNum, lngNum)
                    : undefined;
                  void loadNearbyCenters(latNum, lngNum, cityHint);
                }}
              >
                <Text style={styles.dropdownToggle} >Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        <TextInput
          style={[styles.input, { backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}
          placeholder="Search/select hospital"
          placeholderTextColor={themeColors.textSecondary}
          value={hospitalQuery || form.hospital_name}
          onFocus={() => setShowHospitalDropdown(true)}
          onChangeText={(text) => {
            setHospitalQuery(text);
            setSelectedCenterId("");
            setForm((prev) => ({ ...prev, hospital_name: text }));
          }}
          editable={!loading}
        />

        {showHospitalDropdown ? (
          <ScrollView style={[styles.dropdownList, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]} nestedScrollEnabled>
            {centersLoading ? (
              <View style={styles.dropdownRowMuted}>
                <ActivityIndicator size="small" color="#e83b55" />
                <Text style={[styles.dropdownMutedText, { color: themeColors.textSecondary }]}> Loading hospitals...</Text>
              </View>
            ) : null}

            {!centersLoading && centerLoadError ? (
              <View style={styles.dropdownRowMuted}>
                <Text style={styles.dropdownErrorText}>Could not load hospitals: {centerLoadError}</Text>
              </View>
            ) : null}

            {!centersLoading && !centerLoadError && filteredCenters.length === 0 ? (
              <View style={styles.dropdownRowMuted}>
                <Text style={[styles.dropdownMutedText, { color: themeColors.textSecondary }]}>No hospitals found</Text>
              </View>
            ) : null}

            {filteredCenters.map((center) => (
              <TouchableOpacity
                key={center.id}
                style={[
                  styles.dropdownRow,
                  { borderBottomColor: themeColors.border },
                  selectedCenterId === String(center.id) && styles.dropdownRowActive,
                ]}
                onPress={() => {
                  setSelectedCenterId(String(center.id));
                  setHospitalQuery(center.name);
                  setForm((prev) => ({
                    ...prev,
                    hospital_name: center.name,
                    lat: String(center.location.lat),
                    lng: String(center.location.lng),
                  }));
                  setShowHospitalDropdown(false);
                }}
              >
                <Text style={[styles.dropdownName, { color: themeColors.text }]}>{center.name}</Text>
                <Text style={[styles.dropdownMeta, { color: themeColors.textSecondary }]}>{[center.city, center.area].filter(Boolean).join(" • ")}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
          Required By *
        </Text>
        <TouchableOpacity onPress={openDatePicker}>
          <Text style={[styles.dateInput, { backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}> 
            {form.required_by_datetime.toLocaleString()}
          </Text>
        </TouchableOpacity>
        {Platform.OS === "ios" && showDatePicker && (
          <DateTimePicker
            value={form.required_by_datetime}
            mode="datetime"
            display="default"
            onChange={(event, date) => {
              setShowDatePicker(false);
              if (date) {
                setForm((prev) => ({ ...prev, required_by_datetime: date }));
              }
            }}
            minimumDate={new Date()}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text variant="labelLarge" style={[styles.label, { color: themeColors.text }]}>
          Location *
        </Text>
        <TouchableOpacity
          style={[styles.detectButton, detectingLocation && styles.detectButtonDisabled]}
          onPress={detectMyLocationAndCenters}
          disabled={detectingLocation}
        >
          <Text style={styles.detectButtonText}>
            {detectingLocation ? "Detecting location..." : "Detect my location + nearby hospitals"}
          </Text>
        </TouchableOpacity>

        <View style={styles.locationContainer}>
          <TextInput
            style={[styles.locationInput, { backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}
            placeholder="Latitude"
            placeholderTextColor={themeColors.textSecondary}
            value={form.lat}
            onChangeText={(text) => setForm((prev) => ({ ...prev, lat: text }))}
            editable={!loading}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={[styles.locationInput, { backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.text }]}
            placeholder="Longitude"
            placeholderTextColor={themeColors.textSecondary}
            value={form.lng}
            onChangeText={(text) => setForm((prev) => ({ ...prev, lng: text }))}
            editable={!loading}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.mapWrap}>
          <RequestMap
            center={mapCenter}
            points={mapPoints}
            selectedPointId={selectedCenterId || null}
            radiusMeters={10000}
            onPointPress={(id) => {
              if (String(id) === "__me") return;
              const selected = centers.find((item) => String(item.id) === String(id));
              if (!selected) return;
              setSelectedCenterId(String(selected.id));
              setForm((prev) => ({
                ...prev,
                hospital_name: selected.name,
                lat: String(selected.location.lat),
                lng: String(selected.location.lng),
              }));
            }}
            onMapPress={(lat, lng) => {
              setSelectedCenterId("");
              setForm((prev) => ({ ...prev, lat: lat.toFixed(6), lng: lng.toFixed(6) }));
            }}
            height={260}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.createButton, { opacity: loading ? 0.6 : 1 }]}
        onPress={createRequest}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.createButtonText}>Create Request</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 2,
  },
  title: {
    fontWeight: "800",
    marginBottom: 2,
    letterSpacing: -0.3,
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
  pageSub: {
    fontSize: 12,
    fontWeight: "500",
  },
  section: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 8,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: "#000",
  },
  dateInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: "#000",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  dropdownActions: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  dropdownToggle: {
    color: "#0284c7",
    fontWeight: "600",
  },
  bloodGroupContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  bloodGroupButton: {
    flex: 1,
    minWidth: "22%",
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    alignItems: "center",
  },
  bloodGroupButtonActive: {
    backgroundColor: "#e83b55",
    borderColor: "#e83b55",
  },
  bloodGroupButtonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 12,
  },
  bloodGroupButtonTextActive: {
    color: "white",
  },
  urgencyContainer: {
    flexDirection: "row",
    gap: 8,
  },
  urgencyButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    alignItems: "center",
  },
  urgencyButtonActive: {
    backgroundColor: "#e83b55",
    borderColor: "#e83b55",
  },
  urgencyButtonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 12,
  },
  urgencyButtonTextActive: {
    color: "white",
  },
  locationContainer: {
    gap: 8,
    marginTop: 12,
  },
  detectButton: {
    backgroundColor: "#0284c7",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  detectButtonDisabled: {
    opacity: 0.65,
  },
  detectButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  locationInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: "#000",
  },
  dropdownList: {
    marginTop: 8,
    maxHeight: 220,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  dropdownRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  dropdownRowActive: {
    backgroundColor: "#fff1f2",
  },
  dropdownName: {
    color: "#111827",
    fontWeight: "600",
  },
  dropdownMeta: {
    color: "#6b7280",
    fontSize: 12,
    marginTop: 2,
  },
  dropdownRowMuted: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownMutedText: {
    color: "#6b7280",
  },
  dropdownErrorText: {
    color: "#b91c1c",
  },
  mapWrap: {
    marginTop: 12,
  },
  createButton: {
    backgroundColor: "#e83b55",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  createButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
