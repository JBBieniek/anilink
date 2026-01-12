import React from "react";
import { View, Text, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { statusColors, colors } from "../../lib/constants";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "primary" | "success" | "warning" | "error";
  size?: "sm" | "md";
  style?: StyleProp<ViewStyle>;
}

export function Badge({ children, variant = "default", size = "md", style }: BadgeProps) {
  const variantStyles = {
    default: { bg: colors.gray[100], text: colors.gray[700] },
    primary: { bg: colors.primary[100], text: colors.primary[700] },
    success: { bg: colors.green[100], text: colors.green[600] },
    warning: { bg: colors.yellow[50], text: colors.yellow[600] },
    error: { bg: colors.red[50], text: colors.red[600] },
  };

  const sizeStyles = {
    sm: { paddingVertical: 2, paddingHorizontal: 6, fontSize: 10, borderRadius: 8 },
    md: { paddingVertical: 4, paddingHorizontal: 10, fontSize: 12, borderRadius: 12 },
  };

  const { bg, text } = variantStyles[variant];
  const sizeStyle = sizeStyles[size];

  return (
    <View style={[styles.badge, { backgroundColor: bg, paddingVertical: sizeStyle.paddingVertical, paddingHorizontal: sizeStyle.paddingHorizontal, borderRadius: sizeStyle.borderRadius }, style]}>
      <Text style={[styles.text, { color: text, fontSize: sizeStyle.fontSize }]}>{children}</Text>
    </View>
  );
}

interface StatusBadgeProps {
  status: string;
  style?: StyleProp<ViewStyle>;
}

export function StatusBadge({ status, style }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase().replace(/ /g, "_");
  const colorConfig = statusColors[normalizedStatus] || {
    bg: colors.gray[100],
    text: colors.gray[600],
  };

  const displayStatus = status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <View style={[styles.badge, { backgroundColor: colorConfig.bg }, style]}>
      <Text style={[styles.text, { color: colorConfig.text }]}>
        {displayStatus}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
