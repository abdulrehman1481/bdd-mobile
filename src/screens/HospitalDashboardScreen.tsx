import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Card, Text } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { userApi, BloodRequest, HospitalPingStatus, RadarDonor } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { useTheme } from "@/theme";
import { PrimaryButton } from "@/components/CommonUI";
import { RequestMap } from "@/components/RequestMap";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";

export function HospitalDashboardScreen({ navigation }: any) {
  const { themeColors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<{
    critical_open: number;
    active_requests: number;
    fulfilled_requests: number;
    expiring_within_6h: number;
  } | null>(null);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const [pingRows, setPingRows] = useState<HospitalPingStatus[]>([]);
  const [donors, setDonors] = useState<RadarDonor[]>([]);
  const [bloodGroupFilter, setBloodGroupFilter] = useState("ALL");

  const visibleRequests = useMemo(
    () => requests.filter((item) => bloodGroupFilter === "ALL" || item.blood_group_needed === bloodGroupFilter),
    [requests, bloodGroupFilter]
  );

  const selectedRequest = useMemo(
    () => visibleRequests.find((item) => item.id === selectedRequestId) || visibleRequests[0] || null,
    [visibleRequests, selectedRequestId]
  );

  const loadDashboard = async (isMounted: boolean) => {
    try {
      setLoading(true);
      const [summaryData, requestData] = await Promise.all([
        userApi.getHospitalSummary(),
        userApi.getRequests(true),
      ]);

      if (isMounted) {
        setSummary(summaryData);
        setRequests(requestData);
        if (requestData.length) {
          setSelectedRequestId((prev) => prev || requestData[0].id);
        }
      }
    } catch (error) {
      if (isMounted) {
        const msg = await buildApiErrorMessage(error);
        Alert.alert("Error", msg);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  const loadRequestExtras = async (isMounted: boolean) => {
    if (!selectedRequest) {
      setPingRows([]);
      setDonors([]);
      return;
    }

    try {
      const [pings, radar] = await Promise.all([
        userApi.getRequestPings(selectedRequest.id),
        userApi.getRadarDonors({
          blood_group: selectedRequest.blood_group_needed,
          radius_km: 10,
          lat: selectedRequest.location.lat,
          lon: selectedRequest.location.lng,
        }),
      ]);
      if (isMounted) {
        setPingRows(pings);
        setDonors(radar);
      }
    } catch (error) {
      if (isMounted) {
        const msg = await buildApiErrorMessage(error);
        Alert.alert("Error", msg);
      }
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      let isMounted = true;
      void loadDashboard(isMounted);
      return () => {
        isMounted = false;
      };
    }, [])
  );

  useEffect(() => {
    let isMounted = true;
    void loadRequestExtras(isMounted);
    return () => {
      isMounted = false;
    };
  }, [selectedRequest?.id]);

  const onPingDonor = async (donorId: number, donorName: string) => {
    if (!selectedRequest) return;
    try {
      setBusy(true);
      const result = await userApi.pingDonor(donorId, selectedRequest.id);
      Alert.alert("Ping sent", `${result.detail} (${donorName})`);
      await loadRequestExtras(true);
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      Alert.alert("Ping Error", msg);
    } finally {
      setBusy(false);
    }
  };

  const onTriggerMatching = async () => {
    if (!selectedRequest) return;
    try {
      setBusy(true);
      const result = await userApi.triggerMatching(selectedRequest.id);
      Alert.alert("Matching", result.detail);
      await loadRequestExtras(true);
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      Alert.alert("Matching Error", msg);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loaderWrap, { backgroundColor: themeColors.bg }] }>
        <ActivityIndicator size="large" color="#C8102E" />
      </View>
    );
  }

  const mapPoints = [
    ...visibleRequests.map((req) => ({
      id: req.id,
      label: `${req.patient_name} (${req.blood_group_needed})`,
      lat: req.location.lat,
      lng: req.location.lng,
      color: "#C8102E",
      description: req.hospital_name,
    })),
    ...donors.map((donor) => ({
      id: `donor-${donor.id}`,
      label: `${donor.display_name} (${donor.blood_group})`,
      lat: selectedRequest?.location.lat || 0,
      lng: selectedRequest?.location.lng || 0,
      color: "#63B3ED",
      description: `${donor.distance_km} km`,
    })),
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.bg }]} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <View style={styles.pageTitleRow}>
            <View style={styles.pageIconDot} />
            <Text variant="headlineSmall" style={[styles.title, { color: themeColors.text }]}>
              Hospital Dashboard
            </Text>
          </View>
          <Text style={[styles.headerSub, { color: themeColors.textSecondary }]}>Track requests, matching, and ping responses</Text>
        </View>
        <PrimaryButton
          variant="primary"
          size="sm"
          onPress={() => navigation.navigate("HospitalCreateRequest")}
        >
          Create Request
        </PrimaryButton>
      </View>

      <View style={styles.headerFilterRow}>
        <BloodGroupDropdown
          value={bloodGroupFilter}
          options={["ALL", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
          compact
          onChange={setBloodGroupFilter}
        />
      </View>

      {summary ? (
        <View style={styles.summaryGrid}>
          <Card style={[styles.summaryCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
            <Card.Content>
              <Text style={[styles.sumLabel, { color: themeColors.textSecondary }]}>Critical Open</Text>
              <Text style={[styles.sumValue, { color: themeColors.text }]}>{summary.critical_open}</Text>
            </Card.Content>
          </Card>
          <Card style={[styles.summaryCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
            <Card.Content>
              <Text style={[styles.sumLabel, { color: themeColors.textSecondary }]}>Active</Text>
              <Text style={[styles.sumValue, { color: themeColors.text }]}>{summary.active_requests}</Text>
            </Card.Content>
          </Card>
          <Card style={[styles.summaryCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
            <Card.Content>
              <Text style={[styles.sumLabel, { color: themeColors.textSecondary }]}>Fulfilled</Text>
              <Text style={[styles.sumValue, { color: themeColors.text }]}>{summary.fulfilled_requests}</Text>
            </Card.Content>
          </Card>
          <Card style={[styles.summaryCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
            <Card.Content>
              <Text style={[styles.sumLabel, { color: themeColors.textSecondary }]}>{"Expiring in 6h"}</Text>
              <Text style={[styles.sumValue, { color: themeColors.text }]}>{summary.expiring_within_6h}</Text>
            </Card.Content>
          </Card>
        </View>
      ) : null}

      <Card style={[styles.card, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
        <Card.Content>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: themeColors.text }]}>Requests</Text>
          {visibleRequests.length ? visibleRequests.map((req) => (
            <TouchableOpacity
              key={req.id}
              style={[
                styles.requestRow,
                { borderColor: themeColors.border, backgroundColor: themeColors.bg },
                selectedRequest?.id === req.id && styles.requestRowSelected,
              ]}
              onPress={() => setSelectedRequestId(req.id)}
            >
              <Text style={[styles.requestTitle, { color: themeColors.text }]}>{req.patient_name} ({req.blood_group_needed})</Text>
              <Text style={[styles.requestMeta, { color: themeColors.textSecondary }]}>{req.hospital_name} · {req.urgency} · {req.status}</Text>
            </TouchableOpacity>
          )) : <Text style={[styles.empty, { color: themeColors.textSecondary }]}>No requests found.</Text>}
        </Card.Content>
      </Card>

      {selectedRequest ? (
        <>
          <RequestMap
            center={selectedRequest.location}
            points={mapPoints}
            selectedPointId={selectedRequest.id}
            radiusMeters={10000}
            onPointPress={(id) => {
              if (typeof id === "number") setSelectedRequestId(id);
            }}
            height={250}
          />

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, busy && styles.disabled]} onPress={onTriggerMatching} disabled={busy}>
              <Text style={styles.actionText}>Trigger Matching</Text>
            </TouchableOpacity>
          </View>

          <Card style={[styles.card, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
            <Card.Content>
              <Text variant="titleMedium" style={[styles.sectionTitle, { color: themeColors.text }]}>Ping Donors ({donors.length})</Text>
              {donors.length ? donors.map((donor) => (
                <View key={donor.id} style={[styles.donorRow, { borderTopColor: themeColors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.requestTitle, { color: themeColors.text }]}>{donor.display_name}</Text>
                    <Text style={[styles.requestMeta, { color: themeColors.textSecondary }]}>{donor.blood_group} · {donor.distance_km} km</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.pingBtn, busy && styles.disabled]}
                    onPress={() => onPingDonor(donor.id, donor.display_name)}
                    disabled={busy}
                  >
                    <Text style={styles.pingText}>Ping</Text>
                  </TouchableOpacity>
                </View>
              )) : <Text style={[styles.empty, { color: themeColors.textSecondary }]}>No eligible donors in range.</Text>}
            </Card.Content>
          </Card>

          <Card style={[styles.card, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
            <Card.Content>
              <Text variant="titleMedium" style={[styles.sectionTitle, { color: themeColors.text }]}>Ping Responses</Text>
              {pingRows.length ? pingRows.map((row) => (
                <View key={row.id} style={[styles.pingRow, { borderTopColor: themeColors.border }]}>
                  <Text style={[styles.requestTitle, { color: themeColors.text }]}>{row.donor_name} ({row.blood_group})</Text>
                  <Text style={[styles.requestMeta, { color: themeColors.textSecondary }]}>{row.response_status} · {new Date(row.pinged_at).toLocaleString()}</Text>
                  {row.response_note ? <Text style={[styles.note, { color: themeColors.text }]}>{row.response_note}</Text> : null}
                </View>
              )) : <Text style={[styles.empty, { color: themeColors.textSecondary }]}>No pings for selected request.</Text>}
            </Card.Content>
          </Card>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 16, paddingVertical: 16, gap: 12 },
  loaderWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pageTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  pageIconDot: { width: 10, height: 10, borderRadius: 999, backgroundColor: "#C8102E" },
  headerSub: { marginTop: 2, fontSize: 12, fontWeight: "500" },
  headerFilterRow: { marginTop: 2, marginBottom: 4, alignItems: "flex-start" },
  title: { fontWeight: "800", letterSpacing: -0.3, fontSize: 24 },
  summaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  summaryCard: { width: "48%", backgroundColor: "#f9fafb", borderWidth: 1, borderRadius: 12 },
  sumLabel: { color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.8, fontSize: 10, fontWeight: "700" },
  sumValue: { fontSize: 24, fontWeight: "700", color: "#111827", marginTop: 4 },
  card: { backgroundColor: "#f9fafb", borderWidth: 1, borderRadius: 12 },
  sectionTitle: { fontWeight: "800", marginBottom: 8, fontSize: 16 },
  requestRow: { borderRadius: 10, borderWidth: 1, borderColor: "#e5e7eb", padding: 10, marginBottom: 8, backgroundColor: "#fff" },
  requestRowSelected: { borderColor: "#e83b55", backgroundColor: "#fff1f2" },
  requestTitle: { fontWeight: "700", color: "#111827", fontSize: 14 },
  requestMeta: { color: "#6b7280", fontSize: 12, marginTop: 2 },
  actionRow: { flexDirection: "row", gap: 8 },
  actionBtn: { backgroundColor: "#2563eb", borderRadius: 8, paddingVertical: 10, paddingHorizontal: 12 },
  actionText: { color: "#fff", fontWeight: "700" },
  donorRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#e5e7eb" },
  pingBtn: { backgroundColor: "#16a34a", borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  pingText: { color: "#fff", fontWeight: "700" },
  pingRow: { borderTopWidth: 1, borderTopColor: "#e5e7eb", paddingTop: 8, marginTop: 8 },
  note: { color: "#374151", marginTop: 2 },
  empty: { color: "#6b7280" },
  disabled: { opacity: 0.6 },
});
