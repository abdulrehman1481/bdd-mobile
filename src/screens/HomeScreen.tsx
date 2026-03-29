import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { Text } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { userApi, DonorSummary, DonorProfile, BloodRequest } from "@/api/user";
import { buildApiErrorMessage } from "@/api/client";
import { useTheme, Spacing, BorderRadius } from "@/theme";
import { Card, Badge, PrimaryButton, Section } from "@/components/CommonUI";
import { useAuth } from "@/contexts/AuthContext";
import { BloodGroupDropdown } from "@/components/BloodGroupDropdown";

export function HomeScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { themeColors } = useTheme();
  const { state } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<DonorSummary | null>(null);
  const [profile, setProfile] = useState<DonorProfile | null>(null);
  const [nearbyRequests, setNearbyRequests] = useState<BloodRequest[]>([]);
  const [myRequests, setMyRequests] = useState<BloodRequest[]>([]);
  const [bloodGroupFilter, setBloodGroupFilter] = useState("ALL");
  const [error, setError] = useState<string | null>(null);

  const loadData = async (isMounted: boolean) => {
    try {
      setLoading(true);
      const [s, p] = await Promise.all([
        userApi.getDonorSummary(10),
        userApi.getDonorProfile(),
      ]);
      const feed = await userApi.getDonorFeed(10);
      let own: BloodRequest[] = [];
      try {
        const allRequests = await userApi.getRequests(true);
        own = allRequests.filter((item) => item.requester === state.user?.id);
      } catch {
        own = feed.filter((item) => item.requester === state.user?.id);
      }
      if (isMounted) {
        setSummary(s);
        setProfile(p);
        setNearbyRequests(feed);
        setMyRequests(own);
        setError(null);
      }
    } catch (err) {
      if (isMounted) {
        const msg = await buildApiErrorMessage(err);
        setError(msg);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  const handleRetry = () => {
    loadData(true);
  };

  useEffect(() => {
    let isMounted = true;
    loadData(isMounted);
    return () => {
      isMounted = false;
    };
  }, []);

  const urgentNearby = useMemo(
    () => nearbyRequests.filter((item) => {
      const urgencyMatch = item.urgency === "URGENT" || item.urgency === "CRITICAL";
      const bloodMatch = bloodGroupFilter === "ALL" || item.blood_group_needed === bloodGroupFilter;
      return urgencyMatch && bloodMatch;
    }),
    [nearbyRequests, bloodGroupFilter]
  );

  const visibleMyRequests = useMemo(
    () => myRequests.filter((item) => bloodGroupFilter === "ALL" || item.blood_group_needed === bloodGroupFilter),
    [myRequests, bloodGroupFilter]
  );

  const displayName = state.user?.first_name?.trim() || "Donor";

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: themeColors.bg, paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color="#C8102E" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: themeColors.bg, paddingTop: insets.top }]}>
        <Text style={[styles.error, { color: themeColors.text }]}>{error}</Text>
        <PrimaryButton onPress={handleRetry}>Retry</PrimaryButton>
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
          <Text style={[styles.pageTitle, { color: themeColors.text }]}>Home</Text>
        </View>
        <Text style={[styles.pageSub, { color: themeColors.textSecondary }]}>Dashboard and nearby urgent requests</Text>
      </View>

      <View style={styles.headerTop}>
        <View>
          <Text style={[styles.greetingHint, { color: themeColors.textSecondary }]}>Good day,</Text>
          <Text style={[styles.greeting, { color: themeColors.text }]}>{displayName}</Text>
        </View>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatarText}>{displayName.slice(0, 1).toUpperCase()}</Text>
          {urgentNearby.length ? <View style={styles.alertDot} /> : null}
        </View>
      </View>

      <View style={styles.headerDropdownRow}>
        <BloodGroupDropdown
          value={bloodGroupFilter}
          options={["ALL", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
          compact
          onChange={setBloodGroupFilter}
        />
      </View>

      <TouchableOpacity
        style={[styles.alertBanner, { borderColor: "rgba(200,16,46,0.35)", backgroundColor: "rgba(200,16,46,0.12)" }]}
        onPress={() => navigation.navigate("FindRequests")}
        activeOpacity={0.85}
      >
        <View style={styles.alertIconWrap}>
          <Text style={styles.alertIcon}>!</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.alertTitle, { color: themeColors.text }]}>{urgentNearby.length} urgent request(s) near you</Text>
          <Text style={[styles.alertSubtitle, { color: themeColors.textSecondary }]}>Tap to respond faster</Text>
        </View>
        <Text style={[styles.alertArrow, { color: themeColors.textSecondary }]}>{">"}</Text>
      </TouchableOpacity>

      {summary && (
        <Section title="QUICK STATS">
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <View>
                <Text variant="labelSmall" style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Nearby Requests
                </Text>
                <Text variant="headlineMedium" style={[styles.statValue, { color: "#F87171" }]}>
                  {summary.nearby_open_requests}
                </Text>
              </View>
            </Card>

            <Card style={styles.statCard}>
              <View>
                <Text variant="labelSmall" style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Eligible
                </Text>
                <Text
                  variant="headlineMedium"
                  style={[
                    styles.statValue,
                    { color: summary.is_eligible ? "#2ECC71" : "#FF6B35" },
                  ]}
                >
                  {summary.is_eligible ? "Yes" : "No"}
                </Text>
              </View>
            </Card>

            <Card style={styles.statCard}>
              <View>
                <Text variant="labelSmall" style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  Total Donations
                </Text>
                <Text variant="headlineMedium" style={[styles.statValue, { color: "#63B3ED" }]}>
                  {summary.total_donations}
                </Text>
              </View>
            </Card>

            <Card style={styles.statCard}>
              <View>
                <Text variant="labelSmall" style={[styles.statLabel, { color: themeColors.textSecondary }]}>
                  My Requests
                </Text>
                <Text variant="headlineMedium" style={[styles.statValue, { color: "#f59e0b" }]}>
                  {visibleMyRequests.length}
                </Text>
              </View>
            </Card>
          </View>
        </Section>
      )}

      <Section title="MY REQUESTS">
        {visibleMyRequests.length ? (
          <View style={styles.requestCards}>
            {visibleMyRequests.slice(0, 3).map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.requestCard, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}
                onPress={() => navigation.navigate("RequestDetail", { requestId: item.id })}
                activeOpacity={0.85}
              >
                <View style={styles.requestCardLeft}>
                  <Text style={styles.bloodText}>{item.blood_group_needed}</Text>
                </View>
                <View style={styles.requestCardBody}>
                  <View style={styles.requestCardTopRow}>
                    <Text style={[styles.requestTitle, { color: themeColors.text }]} numberOfLines={1}>
                      {item.patient_name}
                    </Text>
                    <Badge
                      text={item.status}
                      variant={item.status === "FULFILLED" ? "fulfilled" : item.urgency === "CRITICAL" ? "urgent" : "pending"}
                      size="sm"
                    />
                  </View>
                  <Text style={[styles.requestMeta, { color: themeColors.textSecondary }]} numberOfLines={1}>
                    {item.hospital_name}
                  </Text>
                  <Text style={[styles.requestMeta, { color: themeColors.textSecondary }]}>Units: {item.units_fulfilled}/{item.units_required}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <Card>
            <Text style={{ color: themeColors.textSecondary }}>
              You have not created a request yet.
            </Text>
          </Card>
        )}
      </Section>

      <Section title="QUICK ACTIONS">
        <View style={styles.quickActions}>
          <PrimaryButton
            fullWidth
            onPress={() => navigation.navigate("FindRequests")}
          >
            Find Requests
          </PrimaryButton>

          <PrimaryButton
            fullWidth
            variant="secondary"
            onPress={() => navigation.navigate("Profile")}
          >
            My Profile
          </PrimaryButton>
        </View>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  pageHeader: {
    marginBottom: 8,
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
  headerTop: {
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerDropdownRow: {
    alignItems: "flex-start",
    marginBottom: 10,
  },
  greetingHint: {
    fontSize: 12,
    marginBottom: 2,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  avatarWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#C8102E",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
  alertDot: {
    position: "absolute",
    top: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#F87171",
    borderWidth: 2,
    borderColor: "#0B0C0E",
  },
  alertBanner: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  alertIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(200,16,46,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  alertIcon: {
    color: "#F87171",
    fontSize: 18,
    fontWeight: "800",
  },
  alertTitle: {
    fontWeight: "700",
    fontSize: 14,
    marginBottom: 2,
  },
  alertSubtitle: {
    fontSize: 12,
  },
  alertArrow: {
    fontSize: 16,
    fontWeight: "700",
  },
  statsGrid: {
    marginBottom: Spacing.xxl,
    gap: Spacing.sm,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  statCard: {
    marginBottom: 0,
    width: "48.7%",
    borderRadius: 14,
  },
  statLabel: {
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  statValue: {
    fontWeight: "700",
    fontSize: 28,
  },
  requestCards: {
    gap: 10,
    marginBottom: Spacing.md,
  },
  requestCard: {
    borderWidth: 1,
    borderRadius: 14,
    flexDirection: "row",
    overflow: "hidden",
  },
  requestCardLeft: {
    width: 58,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(200,16,46,0.12)",
  },
  bloodText: {
    color: "#F87171",
    fontWeight: "800",
    fontSize: 18,
  },
  requestCardBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  requestCardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  requestTitle: {
    fontWeight: "700",
    fontSize: 14,
    flex: 1,
  },
  requestMeta: {
    fontSize: 12,
  },
  quickActions: {
    gap: Spacing.md,
  },
  error: {
    textAlign: "center",
    marginVertical: Spacing.lg,
    fontSize: 16,
  },
});
