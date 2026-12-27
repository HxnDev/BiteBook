import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { font, radius, type Palette } from "@/lib/theme";
import { useTheme, useThemedStyles } from "@/lib/theme-context";

export function Chip({
  tab = false,
  label,
  active,
  icon,
  onPress,
}: {
  tab?: boolean;
  label: string;
  active: boolean;
  icon?: ReactNode;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active && styles.active,
        tab && {
          borderWidth: 0,
          borderRadius: 0,
          borderBottomWidth: 3,
          borderColor: active ? colors.primary : "transparent",
          backgroundColor: "transparent",
          paddingHorizontal: 9,
        },
        pressed && { opacity: 0.8 },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.label,
          tab && { fontFamily: font.bold, color: colors.text, fontSize: 15 },
          active && { color: colors.primary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    chip: {
      flexShrink: 0,
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.full,
      paddingHorizontal: 14,
      paddingVertical: 8,
      backgroundColor: colors.card,
    },
    active: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primaryBorder,
    },
    label: {
      flexShrink: 0,
      color: colors.muted,
      fontFamily: font.semibold,
      fontSize: 13,
    },
  });
