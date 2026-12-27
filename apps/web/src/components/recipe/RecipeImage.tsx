import { UtensilsCrossed } from "lucide-react";
import { sizedImage } from "@/lib/image";
import { cn } from "@/lib/utils";

export function plateColor(seed: string) {
  let h = 0;
  for (const char of seed) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return `var(--plate-${h % 5})`;
}

export function RecipeImage({
  src,
  alt,
  width = 800,
  className,
}: {
  src: string | null;
  alt: string;
  /** Rendered width hint — Google's CDN serves a resized variant. */
  width?: number;
  className?: string;
}) {
  if (src) {
    return (
      <img
        src={sizedImage(src, width)}
        alt={alt}
        loading="lazy"
        decoding="async"
        // Google's image CDN (lh3) answers 429 when a Referer header is sent.
        referrerPolicy="no-referrer"
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-card/70",
        className,
      )}
    >
      <UtensilsCrossed className="size-1/4 max-h-16 max-w-16 text-primary" />
    </div>
  );
}
