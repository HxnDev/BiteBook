import { StyleSheet, Text, View } from "react-native";
import { font, radius, plateColor } from "@/lib/theme";
import { useTheme } from "@/lib/theme-context";

export function CategoryPill({
  category,
  small,
}: {
  category: string;
  small?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: plateColor(colors, category) },
        small && styles.small,
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: colors.text },
          small && { fontSize: 10 },
        ]}
      >
        {category}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  small: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  label: {
    fontFamily: font.bold,
    fontSize: 11,
    letterSpacing: 0.3,
  },
});
