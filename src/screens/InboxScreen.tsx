import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Text, Card } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { userApi, DonorInboxPing } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { useTheme } from "@/theme";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";

export function InboxScreen() {
  const insets = useSafeAreaInsets();
  const { themeColors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [pings, setPings] = useState<DonorInboxPing[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [respondingId, setRespondingId] = useState<number | null>(null);
  const [bloodGroupFilter, setBloodGroupFilter] = useState("ALL");

  const loadInbox = async (isMounted: boolean) => {
    try {
      setLoading(true);
      const data = await userApi.getDonorInbox();
      if (isMounted) {
        setPings(data);
      }
    } catch (err) {
      if (isMounted) {
        const msg = await buildApiErrorMessage(err);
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
    loadInbox(isMounted);
    return () => {
      isMounted = false;
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      let isMounted = true;
      void loadInbox(isMounted);
      return () => {
        isMounted = false;
      };
    }, [])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await userApi.getDonorInbox();
      setPings(data);
    } catch (err) {
      const msg = await buildApiErrorMessage(err);
      Alert.alert("Error", msg);
    } finally {
      setRefreshing(false);
    }
  };

  const respondToPing = async (pingId: number, action: "ACCEPTED" | "DECLINED") => {
    try {
      setRespondingId(pingId);
      await userApi.respondDonorPing(pingId, {
        response_status: action,
      });

      Alert.alert("Success", `Ping ${action.toLowerCase()} successfully`);
      setPings((prev) => prev.filter((p) => p.id !== pingId));
    } catch (err) {
      const msg = await buildApiErrorMessage(err);
      Alert.alert("Error", msg);
    } finally {
      setRespondingId(null);
    }
  };

  const renderPing = ({ item }: { item: DonorInboxPing }) => (
    <Card style={[styles.pingCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border, borderWidth: 1 }]}>
      <Card.Content>
        <View style={styles.pingHeader}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={[styles.hospitalName, { color: themeColors.text }]}>
              {item.hospital_name || "Hospital"}
            </Text>
            <Text variant="bodySmall" style={[styles.patientName, { color: themeColors.textSecondary }]}>
              Patient: {item.patient_name}
            </Text>
          </View>
          <View
            style={[
              styles.urgencyBadge,
              {
                backgroundColor:
                  item.urgency === "CRITICAL" ? "#e83b55" : item.urgency === "URGENT" ? "#f59e0b" : "#3b82f6",
              },
            ]}
          >
            <Text style={styles.urgencyText}>{item.urgency}</Text>
          </View>
        </View>

        <View style={styles.pingDetails}>
          <Text style={[styles.detail, { color: themeColors.text }] }>
            <Text style={[styles.detailLabel, { color: themeColors.text }]}>Blood Group: </Text>
            {item.blood_group_needed}
          </Text>
          <Text style={[styles.detail, { color: themeColors.text }] }>
            <Text style={[styles.detailLabel, { color: themeColors.text }]}>Required By: </Text>
            {new Date(item.required_by_datetime).toLocaleString()}
          </Text>
        </View>

        {item.response_status === "PENDING" ? (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.acceptButton,
                { opacity: respondingId === item.id ? 0.6 : 1 },
              ]}
              onPress={() => respondToPing(item.id, "ACCEPTED")}
              disabled={respondingId === item.id}
            >
              {respondingId === item.id ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={styles.acceptButtonText}>Accept</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.declineButton,
                { opacity: respondingId === item.id ? 0.6 : 1 },
              ]}
              onPress={() => respondToPing(item.id, "DECLINED")}
              disabled={respondingId === item.id}
            >
              {respondingId === item.id ? (
                <ActivityIndicator color="#C8102E" size="small" />
              ) : (
                <Text style={styles.declineButtonText}>Decline</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.statusPill, item.response_status === "ACCEPTED" ? styles.statusAccepted : styles.statusDeclined]}>
            <Text style={styles.statusPillText}>Already {item.response_status.toLowerCase()}</Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, backgroundColor: themeColors.bg }]}>
        <ActivityIndicator size="large" color="#e83b55" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: themeColors.bg }]}>
      <View style={styles.pageHeader}>
        <View style={styles.pageTitleRow}>
          <View style={styles.pageIconDot} />
          <Text style={[styles.pageTitle, { color: themeColors.text }]}>Inbox Alerts</Text>
        </View>
        <Text style={[styles.pageSub, { color: themeColors.textSecondary }]}>Respond to hospital requests quickly</Text>
        <View style={styles.headerDropdownRow}>
          <BloodGroupDropdown
            value={bloodGroupFilter}
            options={["ALL", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
            compact
            onChange={setBloodGroupFilter}
          />
        </View>
      </View>
      <FlatList
        data={pings.filter((item) => bloodGroupFilter === "ALL" || item.blood_group_needed === bloodGroupFilter)}
        renderItem={renderPing}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text variant="bodyLarge" style={[styles.emptyText, { color: themeColors.textSecondary }]}>
              No pending pings
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 10,
  },
  pageHeader: {
    paddingHorizontal: 16,
    paddingBottom: 10,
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
  headerDropdownRow: {
    marginTop: 8,
    alignItems: "flex-start",
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  pageSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "500",
  },
  pingCard: {
    marginBottom: 0,
    backgroundColor: "#f9fafb",
    borderRadius: 14,
  },
  pingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  hospitalName: {
    fontWeight: "700",
    marginBottom: 4,
    fontSize: 15,
  },
  patientName: {
    color: "#666",
  },
  urgencyBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  urgencyText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  pingDetails: {
    marginBottom: 12,
  },
  detail: {
    fontSize: 13,
    color: "#333",
    marginBottom: 5,
  },
  detailLabel: {
    fontWeight: "600",
    color: "#000",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  statusPill: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "flex-start",
  },
  statusAccepted: {
    backgroundColor: "rgba(34,197,94,0.18)",
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.35)",
  },
  statusDeclined: {
    backgroundColor: "rgba(232,59,85,0.16)",
    borderWidth: 1,
    borderColor: "rgba(232,59,85,0.35)",
  },
  statusPillText: {
    color: "#E5E7EB",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  acceptButton: {
    backgroundColor: "#22c55e",
  },
  acceptButtonText: {
    color: "white",
    fontWeight: "600",
  },
  declineButton: {
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e83b55",
  },
  declineButtonText: {
    color: "#e83b55",
    fontWeight: "600",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    color: "#999",
  },
});
