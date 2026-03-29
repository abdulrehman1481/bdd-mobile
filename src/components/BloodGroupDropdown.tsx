import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "react-native-paper";
import { useTheme } from "@/theme";

const DEFAULT_BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

interface BloodGroupDropdownProps {
  value: string;
  onChange: (next: string) => void;
  label?: string;
  options?: string[];
  compact?: boolean;
}

export function BloodGroupDropdown({
  value,
  onChange,
  label,
  options = DEFAULT_BLOOD_GROUPS,
  compact = false,
}: BloodGroupDropdownProps) {
  const { themeColors } = useTheme();
  const [visible, setVisible] = useState(false);

  const selected = useMemo(() => {
    if (options.includes(value)) return value;
    return options[0] || "O+";
  }, [options, value]);

  return (
    <View style={compact ? styles.compactWrap : styles.wrap}>
      {label ? <Text style={[styles.label, { color: themeColors.textSecondary }]}>{label}</Text> : null}

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setVisible(true)}
        style={[
          styles.trigger,
          compact && styles.triggerCompact,
          {
            backgroundColor: themeColors.surface,
            borderColor: themeColors.border,
          },
        ]}
      >
        <Text style={[styles.value, { color: themeColors.text }]}>{selected}</Text>
        <Text style={[styles.chevron, { color: themeColors.textSecondary }]}>v</Text>
      </TouchableOpacity>

      <Modal transparent animationType="fade" visible={visible} onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <View style={[styles.menu, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}>
            {options.map((group) => {
              const active = group === selected;
              return (
                <TouchableOpacity
                  key={group}
                  style={[
                    styles.item,
                    { borderBottomColor: themeColors.border },
                    active && styles.itemActive,
                  ]}
                  onPress={() => {
                    onChange(group);
                    setVisible(false);
                  }}
                >
                  <Text style={[styles.itemText, { color: active ? "#F87171" : themeColors.text }]}>{group}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
  },
  compactWrap: {
    minWidth: 94,
  },
  label: {
    marginBottom: 6,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  trigger: {
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  triggerCompact: {
    minHeight: 38,
    borderRadius: 999,
    paddingHorizontal: 10,
  },
  value: {
    fontSize: 14,
    fontWeight: "700",
  },
  chevron: {
    fontSize: 12,
    fontWeight: "700",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.35)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  menu: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  item: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
  itemActive: {
    backgroundColor: "rgba(200, 16, 46, 0.12)",
  },
  itemText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
