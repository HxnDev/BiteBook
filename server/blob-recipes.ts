import { del, list, put } from "@vercel/blob";
import { seedRecipes } from "./seed-recipes";

export type IngredientRow = {
  id: string;
  name: string;
  imageUrl?: string | null;
  quantity: number | null;
  unit: string;
  notes: string;
};

export type RecipeRow = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  image_url: string | null;
  ingredients: IngredientRow[];
  instructions: string[];
  notes: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  is_favorite: boolean;
  times_cooked: number;
  last_cooked_at: string | null;
  created_at: string;
  updated_at: string;
};

export type RecipeInputRow = Omit<
  RecipeRow,
  | "id"
  | "image_url"
  | "times_cooked"
  | "last_cooked_at"
  | "created_at"
  | "updated_at"
> & { image_url?: string | null };

export type PendingImage = {
  id: string;
  base64: string;
  contentType?: string;
};

const DATA_PREFIX = "bitebook-data/recipes-";

async function snapshots() {
  const result = await list({ prefix: DATA_PREFIX, limit: 100 });
  return result.blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));
}

export async function readRecipes(): Promise<RecipeRow[]> {
  const blobs = await snapshots();
  if (blobs.length === 0) {
    await writeRecipes(seedRecipes);
    return seedRecipes;
  }
  const response = await fetch(blobs[0].url, { cache: "no-store" });
  if (!response.ok)
    throw new Error(`Could not read recipe data (${response.status})`);
  return (await response.json()) as RecipeRow[];
}

export async function writeRecipes(recipes: RecipeRow[]): Promise<void> {
  const previous = await snapshots();
  const version = `${Date.now()}-${crypto.randomUUID()}`;
  await put(`${DATA_PREFIX}${version}.json`, JSON.stringify(recipes), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  if (previous.length > 0) {
    await del(previous.map((blob) => blob.url));
  }
}

export async function uploadBase64Image(
  base64: string,
  contentType: string | undefined,
  name: string,
): Promise<string> {
  const extension =
    contentType === "image/png"
      ? "png"
      : contentType === "image/webp"
        ? "webp"
        : "jpg";
  const blob = await put(
    `bitebook-images/${name}-${Date.now()}-${crypto.randomUUID()}.${extension}`,
    Buffer.from(base64, "base64"),
    {
      access: "public",
      addRandomSuffix: false,
      contentType: contentType || "image/jpeg",
    },
  );
  return blob.url;
}

export function toRecipeRow(
  input: RecipeInputRow,
  existing?: RecipeRow,
): RecipeRow {
  const now = new Date().toISOString();
  return {
    id: existing?.id ?? crypto.randomUUID(),
    title: input.title || "",
    description: input.description || "",
    category: input.category || "Other",
    tags: input.tags || [],
    image_url:
      "image_url" in input
        ? (input.image_url ?? null)
        : (existing?.image_url ?? null),
    ingredients: input.ingredients || [],
    instructions: input.instructions || [],
    notes: input.notes || "",
    calories: input.calories ?? null,
    protein: input.protein ?? null,
    carbs: input.carbs ?? null,
    fat: input.fat ?? null,
    is_favorite: Boolean(input.is_favorite),
    times_cooked: existing?.times_cooked ?? 0,
    last_cooked_at: existing?.last_cooked_at ?? null,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };
}
