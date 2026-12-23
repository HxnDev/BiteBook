import * as local from "./store";
import * as remote from "./vercelStore";

/**
 * Single entry point for recipe data. Production uses the Vercel API; the
 * local IndexedDB implementation remains available as a reversible fallback.
 */
const impl = remote.isApiConfigured ? remote : local;

export const listRecipes = impl.listRecipes;
export const getRecipe = impl.getRecipe;
export const createRecipe = impl.createRecipe;
export const updateRecipe = impl.updateRecipe;
export const deleteRecipe = impl.deleteRecipe;
export const deleteRecipes = impl.deleteRecipes;
export const duplicateRecipe = impl.duplicateRecipe;
