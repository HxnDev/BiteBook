import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Check, CookingPot, Flame, Heart } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { sizedImage } from "@/lib/image";
import { per100g, fmt } from "@/lib/recipes/macros";
import type { Recipe } from "@/lib/recipes/types";
import { plateColor, font, radius, type Palette } from "@/lib/theme";
import { useTheme, useThemedStyles } from "@/lib/theme-context";

/** Compact editorial card shared by the grid and list layouts. */
export function RecipeCard({
  recipe,
  selectable,
  selected,
  onToggleSelect,
  layout = "grid",
  onToggleFavorite,
}: {
  recipe: Recipe;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  layout?: "grid" | "list";
  onToggleFavorite?: (recipe: Recipe) => void;
}) {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const macros = per100g(recipe);

  return (
    <Pressable
      onPress={() =>
        selectable
          ? onToggleSelect?.(recipe.id)
          : router.push({ pathname: "/recipe/[id]", params: { id: recipe.id } })
      }
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: plateColor(colors, recipe.id) },
        layout === "list" && styles.cardList,
        pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] },
        selectable && selected && styles.cardSelected,
      ]}
    >
      <View
        style={[styles.imageWrap, layout === "list" && styles.imageWrapList]}
      >
        {recipe.imageUrl ? (
          <Image
            source={{ uri: sizedImage(recipe.imageUrl, 800)! }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            cachePolicy="memory-disk"
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
            <CookingPot size={38} color={colors.primaryBorder} />
          </View>
        )}
      </View>
      {!selectable && (
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            onToggleFavorite?.(recipe);
          }}
          hitSlop={8}
          style={styles.favoriteButton}
          accessibilityLabel={
            recipe.isFavorite ? "Remove from favorites" : "Add to favorites"
          }
        >
          <Heart
            size={18}
            color={recipe.isFavorite ? colors.primary : colors.text}
            fill={recipe.isFavorite ? colors.primary : "transparent"}
          />
        </Pressable>
      )}

      {selectable && (
        <View style={[styles.selectBadge, selected && styles.selectBadgeOn]}>
          {selected && (
            <Check size={14} color={colors.onPrimary} strokeWidth={3} />
          )}
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>
        <View style={styles.metaRow}>
          {macros?.calories != null && (
            <View style={styles.meta}>
              <Flame size={12} color={colors.text} />
              <Text style={styles.metaText}>
                {fmt(macros.calories)} kcal/100g
              </Text>
            </View>
          )}
          {macros?.calories == null && (
            <Text style={styles.metaText}>{recipe.category}</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    card: {
      flexGrow: 1,
      padding: 10,
      borderRadius: radius.lg,
      alignItems: "center",
      gap: 10,
      borderWidth: 2,
      borderColor: "transparent",
    },
    cardList: { flexDirection: "row", paddingRight: 45 },
    imageWrap: {
      width: "69%",
      aspectRatio: 1,
      borderRadius: 999,
      overflow: "hidden",
      borderWidth: 3,
      borderColor: "rgba(255,255,255,.7)",
      backgroundColor: colors.card,
      elevation: 4,
    },
    imageWrapList: { width: 80 },
    cardSelected: {
      borderColor: colors.primary,
      borderWidth: 2,
    },
    placeholder: {
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.cardElevated,
    },
    selectBadge: {
      position: "absolute",
      top: 10,
      right: 10,
      width: 24,
      height: 24,
      borderRadius: radius.full,
      borderWidth: 2,
      borderColor: "rgba(243,237,226,0.8)",
      backgroundColor: "rgba(17,12,9,0.5)",
      alignItems: "center",
      justifyContent: "center",
    },
    selectBadgeOn: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    body: {
      flexGrow: 1,
      flexShrink: 1,
      alignSelf: "stretch",
      gap: 4,
      justifyContent: "center",
    },
    title: {
      color: colors.text,
      fontFamily: font.displaySemibold,
      letterSpacing: -0.6,
      fontSize: 17,
      lineHeight: 21,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    meta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    metaText: {
      color: colors.text,
      fontFamily: font.medium,
      fontSize: 12,
    },
    favoriteButton: {
      position: "absolute",
      right: 0,
      top: 0,
      width: 34,
      height: 34,
      borderRadius: radius.full,
      alignItems: "center",
      justifyContent: "center",
    },
  });
