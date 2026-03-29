import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Text, Card } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { userApi, BloodRequest } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { RequestMap } from "@/components/RequestMap";
import { useTheme } from "@/theme";
import { useAuth } from "@/contexts/AuthContext";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";

export function FindRequestsScreen({ navigation, route }: any) {
  const insets = useSafeAreaInsets();
  const { themeColors } = useTheme();
  const { state } = useAuth();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [ownedRequests, setOwnedRequests] = useState<BloodRequest[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [radiusKm, setRadiusKm] = useState(10);
  const [filter, setFilter] = useState<"ALL" | "MINE" | "CRITICAL" | "URGENT" | "STANDARD">("ALL");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"LIST" | "MAP">("LIST");
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);

  const loadRequests = async (isMounted: boolean) => {
    try {
      setLoading(true);
      const [feedData, allRequests] = await Promise.all([
        userApi.getDonorFeed(radiusKm),
        userApi.getRequests(true).catch(() => [] as BloodRequest[]),
      ]);
      const mine = allRequests.filter((item) => item.requester === state.user?.id);

      const mergedMap = new Map<number, BloodRequest>();
      mine.forEach((item) => mergedMap.set(item.id, item));
      feedData.forEach((item) => mergedMap.set(item.id, item));
      const merged = Array.from(mergedMap.values());

      if (isMounted) {
        setOwnedRequests(mine);
        setRequests(merged);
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
    loadRequests(isMounted);
    return () => {
      isMounted = false;
    };
  }, [radiusKm]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      void loadRequests(isMounted);
      return () => {
        isMounted = false;
      };
    }, [radiusKm, route?.params?.refreshTs])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const [feedData, allRequests] = await Promise.all([
        userApi.getDonorFeed(radiusKm),
        userApi.getRequests(true).catch(() => [] as BloodRequest[]),
      ]);
      const mine = allRequests.filter((item) => item.requester === state.user?.id);
      const mergedMap = new Map<number, BloodRequest>();
      mine.forEach((item) => mergedMap.set(item.id, item));
      feedData.forEach((item) => mergedMap.set(item.id, item));
      setOwnedRequests(mine);
      setRequests(Array.from(mergedMap.values()));
    } catch (err) {
      const msg = await buildApiErrorMessage(err);
      Alert.alert("Error", msg);
    } finally {
      setRefreshing(false);
    }
  };

  const filteredRequests = requests.filter((req) => {
    if (filter === "MINE") {
      const mineMatch = ownedRequests.some((mine) => mine.id === req.id);
      const bloodMatch = bloodGroupFilter === "ALL" ? true : req.blood_group_needed === bloodGroupFilter;
      return mineMatch && bloodMatch;
    }
    const urgencyMatches = filter === "ALL" ? true : req.urgency === filter;
    const bloodMatches = bloodGroupFilter === "ALL" ? true : req.blood_group_needed === bloodGroupFilter;
    return urgencyMatches && bloodMatches;
  });

  useEffect(() => {
    if (!filteredRequests.length) {
      setSelectedRequestId(null);
      return;
    }
    if (!selectedRequestId || !filteredRequests.some((item) => item.id === selectedRequestId)) {
      setSelectedRequestId(filteredRequests[0].id);
    }
  }, [filteredRequests, selectedRequestId]);

  const selectedRequest =
    filteredRequests.find((item) => item.id === selectedRequestId) || filteredRequests[0] || null;

  const mapCenter = selectedRequest?.location || { lat: 0, lng: 0 };

  function urgencyColor(urgency: string): string {
    switch (urgency) {
      case "CRITICAL":
        return "#e83b55";
      case "URGENT":
        return "#f59e0b";
      default:
        return "#3b82f6";
    }
  }

  const mapPoints = filteredRequests.map((item) => ({
    id: item.id,
    label: `${item.patient_name} (${item.blood_group_needed})`,
    lat: item.location.lat,
    lng: item.location.lng,
    color: urgencyColor(item.urgency),
    description: item.hospital_name,
  }));

  const renderRequest = ({ item }: { item: BloodRequest }) => (
    <Card
      style={[
        styles.requestCard,
        {
          backgroundColor: themeColors.surface,
          borderColor: themeColors.border,
        },
        selectedRequestId === item.id && styles.requestCardSelected,
      ]}
      onPress={() => {
        setSelectedRequestId(item.id);
        navigation.navigate("RequestDetail", { requestId: item.id });
      }}
    >
      <Card.Content>
        <View style={styles.requestHeader}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={[styles.patientName, { color: themeColors.text }]}>
              {item.patient_name}
            </Text>
            <Text variant="bodySmall" style={[styles.hospital, { color: themeColors.textSecondary }]}> 
              {item.hospital_name}
            </Text>
          </View>
          {item.requester === state.user?.id ? (
            <View style={styles.mineBadge}>
              <Text style={styles.mineBadgeText}>My Request</Text>
            </View>
          ) : null}
          <View style={[styles.urgencyBadge, { backgroundColor: urgencyColor(item.urgency) }]}>
            <Text style={styles.urgencyText}>{item.urgency}</Text>
          </View>
        </View>

        <View style={styles.requestDetails}>
          <Text style={[styles.detail, { color: themeColors.text }]}> 
            <Text style={[styles.detailLabel, { color: themeColors.text }]}>Blood: </Text>
            {item.blood_group_needed}
          </Text>
          <Text style={[styles.detail, { color: themeColors.text }]}> 
            <Text style={[styles.detailLabel, { color: themeColors.text }]}>Units: </Text>
            {item.units_fulfilled}/{item.units_required}
          </Text>
          <Text style={[styles.detail, { color: themeColors.text }]}> 
            <Text style={[styles.detailLabel, { color: themeColors.text }]}>Status: </Text>
            {item.status}
          </Text>
        </View>

        {item.description && (
          <Text style={[styles.description, { color: themeColors.textSecondary }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <Text style={[styles.requiredBy, { color: themeColors.textSecondary }]}>
          Required by: {new Date(item.required_by_datetime).toLocaleString()}
        </Text>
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
          <Text style={[styles.pageTitle, { color: themeColors.text }]}>Requests</Text>
        </View>
        <Text style={[styles.pageSub, { color: themeColors.textSecondary }]}>Nearby and your own created requests</Text>
      </View>

      <View style={[styles.filters, { borderBottomColor: themeColors.border }]}>
        <View style={styles.dropdownRow}>
          <BloodGroupDropdown
            value={bloodGroupFilter}
            options={["ALL", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
            compact
            onChange={setBloodGroupFilter}
          />
        </View>

        <View style={styles.viewModeRow}>
          {(["LIST", "MAP"] as const).map((mode) => (
            <TouchableOpacity
              key={mode}
              style={[
                styles.modeButton,
                {
                  borderColor: themeColors.border,
                  backgroundColor: themeColors.surface,
                },
                viewMode === mode && styles.modeButtonActive,
              ]}
              onPress={() => setViewMode(mode)}
            >
              <Text style={[styles.modeButtonText, { color: themeColors.textSecondary }, viewMode === mode && styles.modeButtonTextActive]}>
                {mode}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {(["ALL", "MINE", "CRITICAL", "URGENT", "STANDARD"] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.filterButton,
                { borderColor: themeColors.border, backgroundColor: themeColors.surface },
                filter === f && styles.filterButtonActive,
              ]}
              onPress={() => setFilter(f)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  { color: themeColors.textSecondary },
                  filter === f && styles.filterButtonTextActive,
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {viewMode === "MAP" && filteredRequests.length > 0 ? (
        <View style={styles.mapPane}>
          <RequestMap
            center={mapCenter}
            points={mapPoints}
            selectedPointId={selectedRequestId}
            radiusMeters={Math.max(radiusKm, 1) * 1000}
            onPointPress={(id) => setSelectedRequestId(Number(id))}
            height={280}
          />

          {selectedRequest ? (
            <Card
              style={[
                styles.selectedCard,
                {
                  backgroundColor: themeColors.surface,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={() => navigation.navigate("RequestDetail", { requestId: selectedRequest.id })}
            >
              <Card.Content>
                <Text variant="titleMedium" style={[styles.patientName, { color: themeColors.text }]}>{selectedRequest.patient_name}</Text>
                <Text variant="bodySmall" style={[styles.hospital, { color: themeColors.textSecondary }]}>{selectedRequest.hospital_name}</Text>
                <Text style={[styles.detail, { color: themeColors.text }]}>Blood: {selectedRequest.blood_group_needed}</Text>
                <Text style={[styles.detail, { color: themeColors.text }]}>Status: {selectedRequest.status}</Text>
              </Card.Content>
            </Card>
          ) : null}
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          renderItem={renderRequest}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text variant="bodyLarge" style={[styles.emptyText, { color: themeColors.textSecondary }]}> 
                {filter === "MINE" ? "You have no requests yet" : "No requests found nearby"}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  filters: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  pageHeader: {
    paddingHorizontal: 16,
    paddingBottom: 8,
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
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  pageSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "500",
  },
  dropdownRow: {
    alignItems: "flex-start",
    marginBottom: 10,
  },
  filterScroll: {
    flexGrow: 0,
  },
  viewModeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  modeButton: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#ffffff",
    alignItems: "center",
  },
  modeButtonActive: {
    backgroundColor: "#e83b55",
    borderColor: "#e83b55",
  },
  modeButtonText: {
    color: "#4b5563",
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  modeButtonTextActive: {
    color: "#ffffff",
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  filterButtonActive: {
    backgroundColor: "#e83b55",
    borderColor: "#e83b55",
  },
  filterButtonText: {
    color: "#666",
    fontWeight: "600",
  },
  filterButtonTextActive: {
    color: "white",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  requestCard: {
    marginBottom: 0,
    backgroundColor: "#f9fafb",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
  },
  requestCardSelected: {
    borderWidth: 1,
    borderColor: "#e83b55",
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  patientName: {
    fontWeight: "600",
    marginBottom: 4,
  },
  hospital: {
    color: "#666",
  },
  urgencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 6,
  },
  mineBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(200,16,46,0.35)",
    backgroundColor: "rgba(200,16,46,0.12)",
  },
  mineBadgeText: {
    color: "#F87171",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  urgencyText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  requestDetails: {
    marginBottom: 8,
  },
  detail: {
    fontSize: 13,
    color: "#374151",
    marginBottom: 4,
  },
  detailLabel: {
    fontWeight: "600",
    color: "#000",
  },
  description: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 8,
    fontStyle: "italic",
  },
  requiredBy: {
    fontSize: 12,
    color: "#999",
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
  mapPane: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  selectedCard: {
    backgroundColor: "#f9fafb",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
  },
});
