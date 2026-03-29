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
import { userApi, BloodRequest, RequestAction } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/theme";
import { RequestMap } from "@/components/RequestMap";

export function RequestDetailScreen({ route }: any) {
  const { state } = useAuth();
  const { themeColors } = useTheme();
  const requestId = Number(route?.params?.requestId);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [request, setRequest] = useState<BloodRequest | null>(null);
  const [actions, setActions] = useState<RequestAction[]>([]);

  const isOwner = useMemo(() => {
    if (!request || !state.user) return false;
    return request.requester === state.user.id;
  }, [request, state.user]);

  const loadData = async (isMounted: boolean) => {
    try {
      setLoading(true);
      const [req, actionRows] = await Promise.all([
        userApi.getRequestById(requestId),
        userApi.getRequestActions(requestId),
      ]);
      if (isMounted) {
        setRequest(req);
        setActions(actionRows);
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

  useEffect(() => {
    let isMounted = true;
    void loadData(isMounted);
    return () => {
      isMounted = false;
    };
  }, [requestId]);

  const submitAction = async (actionType: "VOLUNTEER" | "SUPPORT" | "FLAG") => {
    try {
      setActionLoading(true);
      await userApi.createRequestAction(requestId, { action_type: actionType });
      await loadData(true);
      Alert.alert("Success", `${actionType} action submitted.`);
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      Alert.alert("Action Error", msg);
    } finally {
      setActionLoading(false);
    }
  };

  const markStatus = async (status: "FULFILLED" | "CLOSED") => {
    try {
      setActionLoading(true);
      await userApi.updateRequestStatus(requestId, { status });
      await loadData(true);
      Alert.alert("Success", `Request marked ${status}.`);
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      Alert.alert("Update Error", msg);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !request) {
    return (
      <View style={[styles.loaderWrap, { backgroundColor: themeColors.bg }]}>
        <ActivityIndicator size="large" color="#e83b55" />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.bg }]} contentContainerStyle={styles.content}>
      <View style={[styles.heroWrap, { borderColor: "rgba(200,16,46,0.32)", backgroundColor: "rgba(200,16,46,0.08)" }]}>
        <View style={[styles.heroBloodCircle, { borderColor: "rgba(200,16,46,0.35)" }]}>
          <Text style={styles.heroBloodText}>{request.blood_group_needed}</Text>
          <Text style={[styles.heroBloodHint, { color: themeColors.textSecondary }]}>blood type</Text>
        </View>
        <Text style={[styles.heroName, { color: themeColors.text }]}>{request.patient_name}</Text>
        <View style={styles.heroBadgesRow}>
          <View style={[styles.heroStatusBadge, { backgroundColor: request.urgency === "CRITICAL" ? "rgba(232,59,85,0.2)" : "rgba(255,107,53,0.2)" }]}>
            <Text style={[styles.heroStatusText, { color: request.urgency === "CRITICAL" ? "#f87171" : "#FFB37D" }]}>{request.urgency}</Text>
          </View>
          <View style={[styles.heroStateBadge, { backgroundColor: "rgba(46,204,113,0.15)" }]}>
            <Text style={[styles.heroStateText, { color: request.status === "FULFILLED" ? "#2ECC71" : "#A0A9B8" }]}>{request.status}</Text>
          </View>
        </View>
      </View>

      <Card style={[styles.card, { backgroundColor: themeColors.surface, borderColor: themeColors.border, borderWidth: 1 }]}> 
        <Card.Content>
          <Text variant="titleMedium" style={[styles.sectionHeader, { color: themeColors.textSecondary }]}>REQUEST INFO</Text>
          <Text style={[styles.field, { color: themeColors.text }]}><Text style={[styles.label, { color: themeColors.textSecondary }]}>Hospital: </Text>{request.hospital_name}</Text>
          <Text style={[styles.field, { color: themeColors.text }]}><Text style={[styles.label, { color: themeColors.textSecondary }]}>Required by: </Text>{new Date(request.required_by_datetime).toLocaleString()}</Text>
          <Text style={[styles.field, { color: themeColors.text }]}><Text style={[styles.label, { color: themeColors.textSecondary }]}>Units: </Text>{request.units_fulfilled}/{request.units_required}</Text>
          {request.description ? <Text style={[styles.desc, { color: themeColors.textSecondary }]}>{request.description}</Text> : null}
        </Card.Content>
      </Card>

      <RequestMap
        center={request.location}
        points={[
          {
            id: request.id,
            label: `${request.patient_name} (${request.blood_group_needed})`,
            lat: request.location.lat,
            lng: request.location.lng,
            color: "#e83b55",
            description: request.hospital_name,
          },
        ]}
        selectedPointId={request.id}
        radiusMeters={6000}
        height={250}
      />

      {!isOwner ? (
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.volunteerBtn, actionLoading && styles.disabled]}
            onPress={() => submitAction("VOLUNTEER")}
            disabled={actionLoading}
          >
            <Text style={styles.actionBtnText}>Volunteer</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.supportBtn, actionLoading && styles.disabled]}
            onPress={() => submitAction("SUPPORT")}
            disabled={actionLoading}
          >
            <Text style={styles.actionBtnText}>Support</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.flagBtn, actionLoading && styles.disabled]}
            onPress={() => submitAction("FLAG")}
            disabled={actionLoading}
          >
            <Text style={styles.actionBtnText}>Flag</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.supportBtn, actionLoading && styles.disabled]}
            onPress={() => markStatus("FULFILLED")}
            disabled={actionLoading}
          >
            <Text style={styles.actionBtnText}>Mark Fulfilled</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.flagBtn, actionLoading && styles.disabled]}
            onPress={() => markStatus("CLOSED")}
            disabled={actionLoading}
          >
            <Text style={styles.actionBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
      )}

      <Card style={[styles.card, { backgroundColor: themeColors.surface, borderColor: themeColors.border, borderWidth: 1 }]}>
        <Card.Content>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: themeColors.text }]}>Activity</Text>
          {actions.length ? (
            actions.map((action) => (
              <View key={action.id} style={[styles.activityRow, { borderTopColor: themeColors.border }]}>
                <Text style={[styles.activityType, { color: themeColors.text }]}>{action.action_type}</Text>
                <Text style={[styles.activityMeta, { color: themeColors.textSecondary }]}>{action.actor_email} · {new Date(action.created_at).toLocaleString()}</Text>
                {action.note ? <Text style={[styles.activityNote, { color: themeColors.textSecondary }]}>{action.note}</Text> : null}
              </View>
            ))
          ) : (
            <Text style={[styles.empty, { color: themeColors.textSecondary }]}>No activity yet.</Text>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  loaderWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  heroWrap: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
    alignItems: "center",
  },
  heroBloodCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(200,16,46,0.06)",
    marginBottom: 10,
  },
  heroBloodText: { color: "#F87171", fontWeight: "800", fontSize: 30, lineHeight: 32 },
  heroBloodHint: { fontSize: 10, marginTop: 2 },
  heroName: { fontSize: 20, fontWeight: "800", marginBottom: 8 },
  heroBadgesRow: { flexDirection: "row", gap: 8 },
  heroStatusBadge: { borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  heroStatusText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5, textTransform: "uppercase" },
  heroStateBadge: { borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  heroStateText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase" },
  card: { backgroundColor: "#f9fafb", borderRadius: 14 },
  title: { fontWeight: "700", marginBottom: 4 },
  sectionHeader: { fontWeight: "700", fontSize: 11, letterSpacing: 1, marginBottom: 10 },
  hospital: { color: "#6b7280", marginBottom: 8 },
  field: { color: "#111827", marginBottom: 8 },
  label: { fontWeight: "700" },
  desc: { marginTop: 4, color: "#374151", fontStyle: "italic" },
  actionsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  actionBtn: { paddingVertical: 12, paddingHorizontal: 12, borderRadius: 12 },
  volunteerBtn: { backgroundColor: "#16a34a" },
  supportBtn: { backgroundColor: "#2563eb" },
  flagBtn: { backgroundColor: "#dc2626" },
  actionBtnText: { color: "#fff", fontWeight: "700" },
  disabled: { opacity: 0.6 },
  sectionTitle: { fontWeight: "700", marginBottom: 8 },
  activityRow: { borderTopWidth: 1, borderTopColor: "#e5e7eb", paddingTop: 8, marginTop: 8 },
  activityType: { fontWeight: "700", color: "#111827" },
  activityMeta: { color: "#6b7280", fontSize: 12, marginTop: 2 },
  activityNote: { color: "#374151", marginTop: 2 },
  empty: { color: "#6b7280" },
});
