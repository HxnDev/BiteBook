import { Image } from "expo-image";

import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CookingPot,
  Copy,
  Flame,
  Heart,
  Utensils,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react-native";
import { useRef, useState, type ReactNode } from "react";
import {
  Alert,
  Pressable,
  Share,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IngredientList } from "@/components/recipe/ingredient-list";
import { sizedImage } from "@/lib/image";
import { MacroGrid } from "@/components/recipe/macro-grid";
import { MethodList } from "@/components/recipe/method-list";
import { Card, CategoryPill, Loading, SectionTitle } from "@/components/ui";
import {
  useDeleteRecipes,
  useDuplicateRecipe,
  useRecipe,
  useUpdateRecipe,
} from "@/hooks/use-recipes";
import { fmt, per100g } from "@/lib/recipes/macros";
import { plateColor, font, radius, type Palette } from "@/lib/theme";
import { useTheme, useThemedStyles } from "@/lib/theme-context";

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { data: recipe, isLoading } = useRecipe(id);

  const scroll = useRef<ScrollView>(null);
  const contentTop = useRef(0);
  const duplicate = useDuplicateRecipe();
  const remove = useDeleteRecipes();
  const updateRecipe = useUpdateRecipe();
  const [section, setSection] = useState<
    "ingredients" | "instructions" | "nutrition" | "notes"
  >("ingredients");

  if (isLoading || !recipe) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ headerTransparent: false, title: "" }} />
        {isLoading ? (
          <Loading />
        ) : (
          <Text style={styles.missing}>
            Recipe not found. It may have been deleted.
          </Text>
        )}
      </View>
    );
  }

  const macros = per100g(recipe);

  function toggleFavorite() {
    updateRecipe.mutate({
      id: recipe!.id,
      input: { ...recipe!, isFavorite: !recipe!.isFavorite },
    });
  }

  function shareRecipe() {
    void Share.share({
      title: recipe!.title,
      message: `${recipe!.title}\n\n${recipe!.description || "A recipe from BiteBook."}`,
    });
  }

  function confirmDelete() {
    Alert.alert(
      "Delete this recipe?",
      `"${recipe!.title}" will be permanently removed.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            remove.mutate([recipe!.id], { onSuccess: () => router.back() }),
        },
      ],
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Pressable
          accessibilityLabel="Back"
          onPress={() => router.back()}
          style={styles.heroButton}
        >
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        <View style={styles.brand}>
          <Text style={styles.logo}>BiteBook</Text>
          <Utensils size={20} color={colors.primary} />
        </View>
        <Pressable
          accessibilityLabel={
            recipe.isFavorite ? "Remove from favorites" : "Add to favorites"
          }
          onPress={toggleFavorite}
          style={styles.heroButton}
        >
          <Heart
            size={23}
            color={colors.primary}
            fill={recipe.isFavorite ? colors.primary : "transparent"}
          />
        </Pressable>
      </View>
      <ScrollView
        ref={scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Photo hero */}
        <View
          style={[
            styles.hero,
            { backgroundColor: plateColor(colors, recipe.id) },
          ]}
        >
          <View style={styles.plate}>
            {recipe.imageUrl ? (
              <Image
                source={{ uri: sizedImage(recipe.imageUrl, 1280)! }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={250}
                cachePolicy="memory-disk"
              />
            ) : (
              <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
                <CookingPot size={48} color={colors.primaryBorder} />
              </View>
            )}
          </View>
        </View>
        <View style={styles.heroBody}>
          <Animated.View
            entering={FadeInDown.duration(450)}
            style={styles.tagRow}
          >
            <CategoryPill category={recipe.category} />
            {recipe.tags.map((t) => (
              <View key={t} style={styles.tag}>
                <Text style={styles.tagText}>{t}</Text>
              </View>
            ))}
          </Animated.View>
          <Animated.Text
            entering={FadeInDown.duration(450).delay(60)}
            style={styles.title}
          >
            {recipe.title}
          </Animated.Text>
          {recipe.description ? (
            <Animated.Text
              entering={FadeInDown.duration(450).delay(120)}
              style={styles.description}
            >
              {recipe.description}
            </Animated.Text>
          ) : null}
          {macros?.calories != null && (
            <Animated.View
              entering={FadeInDown.duration(450).delay(140)}
              style={styles.heroMeta}
            >
              <Flame size={18} color={colors.primary} />
              <Text style={styles.heroMetaText}>
                {fmt(macros.calories)} kcal per 100g
              </Text>
            </Animated.View>
          )}
        </View>
        <View
          style={styles.content}
          onLayout={(event) => {
            contentTop.current = event.nativeEvent.layout.y;
          }}
        >
          <Animated.View
            entering={FadeInDown.duration(450).delay(200)}
            style={{ gap: 16 }}
          >
            <View style={styles.tabs}>
              <SectionTab
                label="Ingredients"
                active={section === "ingredients"}
                onPress={() => setSection("ingredients")}
              />
              <SectionTab
                label="Method"
                active={section === "instructions"}
                onPress={() => setSection("instructions")}
              />
              <SectionTab
                label="Nutrition"
                active={section === "nutrition"}
                onPress={() => setSection("nutrition")}
              />
              <SectionTab
                label="Notes"
                active={section === "notes"}
                onPress={() => setSection("notes")}
              />
            </View>
            <View
              style={{ display: section === "ingredients" ? "flex" : "none" }}
            >
              <IngredientList ingredients={recipe.ingredients} />
            </View>
            {section === "instructions" && (
              <>
                <SectionTitle>Instructions</SectionTitle>
                <MethodList steps={recipe.instructions} />
              </>
            )}
            {section === "nutrition" &&
              (macros ? (
                <MacroGrid macros={macros} />
              ) : (
                <Card>
                  <Text style={styles.notes}>
                    No nutrition information yet.
                  </Text>
                </Card>
              ))}
            {section === "notes" && (
              <>
                <SectionTitle>Notes</SectionTitle>
                <Card>
                  <Text style={styles.notes}>
                    {recipe.notes || "No notes yet."}
                  </Text>
                </Card>
              </>
            )}
          </Animated.View>

          <Animated.View
            entering={FadeInDown.duration(450).delay(150)}
            style={styles.actions}
          >
            <ActionButton
              onPress={() =>
                router.push({
                  pathname: "/edit/[id]",
                  params: { id: recipe.id },
                })
              }
              icon={<Pencil size={18} color={colors.muted} />}
              label="Edit"
            />
            <ActionButton
              onPress={() =>
                duplicate.mutate(recipe, {
                  onSuccess: (r) =>
                    router.replace({
                      pathname: "/recipe/[id]",
                      params: { id: r.id },
                    }),
                })
              }
              icon={<Copy size={18} color={colors.muted} />}
              label="Duplicate"
            />
            <ActionButton
              onPress={shareRecipe}
              icon={<Share2 size={18} color={colors.muted} />}
              label="Share"
            />
            <ActionButton
              onPress={confirmDelete}
              icon={<Trash2 size={18} color={colors.destructive} />}
              label="Delete"
            />
          </Animated.View>
        </View>
      </ScrollView>
      {section !== "instructions" && (
        <Pressable
          onPress={() => {
            setSection("instructions");
            requestAnimationFrame(() =>
              scroll.current?.scrollTo({
                y: contentTop.current,
                animated: true,
              }),
            );
          }}
          style={[
            styles.cookButton,
            { marginBottom: insets.bottom + 10, marginHorizontal: 18 },
          ]}
        >
          <CookingPot size={20} color={colors.onPrimary} />
          <Text style={styles.cookButtonText}>Start cooking</Text>
        </Pressable>
      )}
    </View>
  );
}

function SectionTab({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      onPress={onPress}
      style={[styles.tab, active && styles.tabActive]}
    >
      <Text style={[styles.tabText, active && styles.tabTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  onPress: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        pressed && { opacity: 0.75, transform: [{ scale: 0.97 }] },
      ]}
    >
      {icon}
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    missing: {
      color: colors.muted,
      fontFamily: font.regular,
      fontSize: 15,
      textAlign: "center",
      marginTop: 64,
      paddingHorizontal: 32,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 12,
      paddingBottom: 6,
    },
    brand: { flexDirection: "row", gap: 5, alignItems: "center" },
    logo: {
      fontFamily: font.displaySemibold,
      color: colors.text,
      fontSize: 23,
      letterSpacing: -1,
    },
    heroButton: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    hero: { alignItems: "center", paddingTop: 18, paddingBottom: 42 },
    plate: {
      width: "58%",
      maxWidth: 280,
      aspectRatio: 1,
      borderRadius: 999,
      overflow: "hidden",
      borderWidth: 4,
      borderColor: "rgba(255,255,255,.8)",
      elevation: 6,
    },
    placeholder: {
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.cardElevated,
    },
    heroBody: {
      marginTop: -24,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      backgroundColor: colors.background,
      paddingBottom: 0,
      padding: 20,
      gap: 10,
    },
    tagRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },

    tag: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.full,
      paddingHorizontal: 10,
      paddingVertical: 3,
      backgroundColor: colors.input,
    },
    tagText: {
      color: colors.textSecondary,
      fontFamily: font.medium,
      fontSize: 11,
    },
    title: {
      color: colors.text,
      fontFamily: font.displayLight,
      letterSpacing: -1.4,
      fontSize: 34,
      lineHeight: 43,
    },
    description: {
      color: colors.textSecondary,
      fontFamily: font.regular,
      fontSize: 16,
      lineHeight: 23,
    },
    heroMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 4,
    },
    heroMetaText: {
      color: colors.textSecondary,
      fontFamily: font.medium,
      fontSize: 14,
    },
    content: {
      padding: 20,
      gap: 16,
    },
    actions: {
      flexDirection: "row",
      gap: 8,
    },
    action: {
      flex: 1,
      alignItems: "center",
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingVertical: 14,
      backgroundColor: colors.card,
    },
    actionLabel: {
      color: colors.muted,
      fontFamily: font.semibold,
      fontSize: 11,
    },
    notes: {
      color: colors.textSecondary,
      fontFamily: font.regular,
      fontSize: 14,
      lineHeight: 22,
    },
    tabs: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tab: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 14,
      borderBottomWidth: 2,
      borderBottomColor: "transparent",
    },
    tabActive: { borderBottomColor: colors.primary },
    tabText: { color: colors.muted, fontFamily: font.medium, fontSize: 12 },
    tabTextActive: { color: colors.primary, fontFamily: font.semibold },
    cookButton: {
      minHeight: 58,
      borderRadius: radius.lg,
      backgroundColor: colors.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginTop: 8,
    },
    cookButtonText: {
      color: colors.onPrimary,
      fontFamily: font.bold,
      fontSize: 16,
    },
  });
