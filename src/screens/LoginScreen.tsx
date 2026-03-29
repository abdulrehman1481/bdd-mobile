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
import { useAuth } from "@/contexts/AuthContext";
import { useTheme, Spacing, BorderRadius } from "@/theme";
import { PrimaryButton } from "@/components/CommonUI";

export function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const { themeColors } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password;

    if (!normalizedEmail || !normalizedPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await signIn(normalizedEmail, normalizedPassword);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed";
      Alert.alert(
        "Login Error",
        `${message}\n\nIf this persists, verify the same credentials on web first and ensure backend is running on port 8000.`
      );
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
          <Text style={[styles.pageTitle, { color: themeColors.text }]}>Welcome Back</Text>
        </View>
        <Text style={[styles.pageSub, { color: themeColors.textSecondary }]}>Sign in to continue helping patients</Text>
      </View>

      <View style={styles.header}>
        <Text variant="headlineLarge" style={[styles.title, { color: "#C8102E" }]}>
          BLOODLINK
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: themeColors.textSecondary }]}>
          Pakistan Blood Donation Network
        </Text>
      </View>

      <View style={[styles.form, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}> 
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
          placeholder="Enter your email"
          placeholderTextColor={themeColors.textSecondary}
          value={email}
          onChangeText={setEmail}
          editable={!loading}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={[styles.formLabel, { color: themeColors.text, marginTop: Spacing.lg }]}>
          Password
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
          placeholder="Enter your password"
          placeholderTextColor={themeColors.textSecondary}
          value={password}
          onChangeText={setPassword}
          editable={!loading}
          secureTextEntry
        />

        <PrimaryButton
          fullWidth
          onPress={handleLogin}
          disabled={loading}
          style={{ marginTop: Spacing.lg }}
        >
          {loading ? <ActivityIndicator color="white" /> : "Sign In"}
        </PrimaryButton>
      </View>

      <View style={styles.footer}>
        <Text style={{ color: themeColors.text }}>Don't have an account?</Text>
        <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
          <Text style={styles.linkText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xxxl,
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
