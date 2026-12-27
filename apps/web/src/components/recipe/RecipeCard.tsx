import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Heart } from "lucide-react";
import { RecipeImage, plateColor } from "./RecipeImage";
import { fmt, per100g } from "@/lib/recipes/macros";
import { fadeUp } from "@/lib/motion";
import type { Recipe } from "@/lib/recipes/types";
import { cn } from "@/lib/utils";

export function RecipeCard({
  recipe,
  selectable = false,
  selected = false,
  onToggleSelect,
  onToggleFavorite,
  layout = "grid",
}: {
  recipe: Recipe;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onToggleFavorite?: (recipe: Recipe) => void;
  layout?: "grid" | "list";
}) {
  const p100 = per100g(recipe);

  const list = layout === "list";
  const inner = (
    <>
      <div
        className={cn(
          "overflow-hidden rounded-full border-4 border-white/70 shadow-[0_10px_16px_-5px_rgba(20,30,15,.32)] transition-transform group-hover:rotate-3 group-hover:scale-105",
          list ? "size-20 shrink-0" : "mx-auto aspect-square w-[60%] max-w-60",
        )}
      >
        <RecipeImage src={recipe.imageUrl} alt="" />
      </div>
      <div className={cn("min-w-0", list ? "pr-10" : "mt-2")}>
        <h3 className="break-words font-display text-xl leading-tight md:text-2xl">
          {recipe.title}
        </h3>
        <p className="mt-1 text-sm font-medium">
          {recipe.category}
          {p100?.calories != null && ` · ${fmt(p100.calories)} kcal/100g`}
          {p100?.protein != null && ` · ${fmt(p100.protein, 1)} g protein/100g`}
        </p>
        {list && recipe.description && (
          <p className="mt-1 line-clamp-2 text-sm">{recipe.description}</p>
        )}
      </div>
    </>
  );
  const shell = cn(
    "group flex h-full w-full rounded-3xl p-5 text-left transition-transform hover:-translate-y-1",
    list ? "items-center gap-4" : "flex-col justify-between",
    selectable && selected && "ring-4 ring-primary",
  );
  const style = { backgroundColor: plateColor(recipe.id) };
  return (
    <motion.div variants={fadeUp} className="relative min-w-0">
      {selectable ? (
        <button
          type="button"
          className={shell}
          style={style}
          aria-pressed={selected}
          onClick={() => onToggleSelect?.(recipe.id)}
        >
          {inner}
          <span
            className={cn(
              "absolute right-4 top-4 grid size-7 place-items-center rounded-full border-2",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-current",
            )}
          >
            {selected && <Check size={18} />}
          </span>
        </button>
      ) : (
        <>
          <Link to={`/recipes/${recipe.id}`} className={shell} style={style}>
            {inner}
          </Link>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(recipe)}
              aria-pressed={recipe.isFavorite}
              aria-label={
                recipe.isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              className="absolute right-2 top-2 grid size-11 place-items-center rounded-full hover:bg-card/40"
            >
              <Heart
                className={cn(
                  "size-6",
                  recipe.isFavorite && "fill-primary text-primary",
                )}
              />
            </button>
          )}
        </>
      )}
    </motion.div>
  );
}
