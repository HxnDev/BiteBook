import {
  readRecipes,
  toRecipeRow,
  uploadBase64Image,
  writeRecipes,
  type PendingImage,
  type RecipeInputRow,
} from "../server/blob-recipes";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: corsHeaders });
}

function writeAuthorized(body: Record<string, unknown>) {
  const expected =
    process.env.BITEBOOK_API_SECRET ||
    process.env.VITE_BITEBOOK_API_SECRET ||
    process.env.EXPO_PUBLIC_BITEBOOK_API_SECRET;
  return Boolean(expected && body.secret === expected);
}

async function mergeIngredientImages(
  recipeId: string,
  ingredients: RecipeInputRow["ingredients"],
  images: PendingImage[],
) {
  if (!images.length) return ingredients;
  const uploaded = new Map<string, string>();
  await Promise.all(
    images.map(async (image) => {
      uploaded.set(
        image.id,
        await uploadBase64Image(
          image.base64,
          image.contentType,
          `${recipeId}-ingredient-${image.id}`,
        ),
      );
    }),
  );
  return ingredients.map((ingredient) => ({
    ...ingredient,
    imageUrl: uploaded.get(ingredient.id) ?? ingredient.imageUrl ?? null,
  }));
}

async function handleGet(request: Request) {
  const url = new URL(request.url);
  const action = url.searchParams.get("action") ?? "list";
  const recipes = await readRecipes();
  if (action === "list") {
    return json(
      [...recipes].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)),
    );
  }
  if (action === "get") {
    return json(
      recipes.find((recipe) => recipe.id === url.searchParams.get("id")) ??
        null,
    );
  }
  return json({ error: `Unknown action: ${action}` }, 400);
}

async function handlePost(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  if (!writeAuthorized(body)) return json({ error: "Forbidden" }, 403);

  const action = String(body.action ?? "");
  const recipes = await readRecipes();

  if (action === "delete") {
    const ids = new Set(Array.isArray(body.ids) ? body.ids.map(String) : []);
    await writeRecipes(recipes.filter((recipe) => !ids.has(recipe.id)));
    return json({ deleted: ids.size });
  }

  if (action !== "create" && action !== "update") {
    return json({ error: `Unknown action: ${action}` }, 400);
  }

  const input = body.input as RecipeInputRow | undefined;
  if (!input?.title?.trim())
    return json({ error: "A recipe title is required" }, 400);

  const index =
    action === "update"
      ? recipes.findIndex((recipe) => recipe.id === body.id)
      : -1;
  if (action === "update" && index < 0)
    return json({ error: "Recipe not found" }, 404);

  const recipe = toRecipeRow(input, index >= 0 ? recipes[index] : undefined);
  if (typeof body.imageBase64 === "string" && body.imageBase64) {
    recipe.image_url = await uploadBase64Image(
      body.imageBase64,
      typeof body.imageContentType === "string"
        ? body.imageContentType
        : undefined,
      recipe.id,
    );
  }
  recipe.ingredients = await mergeIngredientImages(
    recipe.id,
    recipe.ingredients,
    Array.isArray(body.ingredientImages)
      ? (body.ingredientImages as PendingImage[])
      : [],
  );

  if (index >= 0) recipes[index] = recipe;
  else recipes.push(recipe);
  await writeRecipes(recipes);
  return json(recipe);
}

export default {
  async fetch(request: Request) {
    try {
      if (request.method === "OPTIONS")
        return new Response(null, { status: 204, headers: corsHeaders });
      if (request.method === "GET") return await handleGet(request);
      if (request.method === "POST") return await handlePost(request);
      return json({ error: "Method not allowed" }, 405);
    } catch (error) {
      console.error(error);
      return json(
        {
          error:
            error instanceof Error ? error.message : "Unexpected server error",
        },
        500,
      );
    }
  },
};
