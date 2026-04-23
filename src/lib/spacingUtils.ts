export type SpacingHeight = "small" | "medium" | "large";

/**
 * Normalizes API / editor spacing content. Unknown values fall back to "medium"
 * (matches previous fixed-height behavior).
 */
export function normalizeSpacingContent(raw: any): { height: SpacingHeight } {
  const h = String(raw?.height ?? "medium")
    .trim()
    .toLowerCase();
  if (h === "small" || h === "s" || h === "sm") return { height: "small" };
  if (h === "large" || h === "l" || h === "lg" || h === "xl") return { height: "large" };
  if (h === "medium" || h === "m" || h === "md" || h === "default" || h === "normal")
    return { height: "medium" };
  return { height: "medium" };
}

/**
 * Tailwind class names for vertical spacing. Uses responsive heights for preview; compact in editor cards.
 */
export function spacingBlockClassName(
  content: any,
  variant: "editor" | "preview"
): string {
  const { height } = normalizeSpacingContent(content);
  if (variant === "editor") {
    const map: Record<SpacingHeight, string> = {
      small: "h-4 sm:h-5",
      medium: "h-8",
      large: "h-12 sm:h-16",
    };
    return map[height];
  }
  const map: Record<SpacingHeight, string> = {
    small: "h-6 min-h-6 sm:h-8",
    medium: "h-10 min-h-10 sm:h-12",
    large: "h-14 min-h-14 sm:h-20",
  };
  return map[height];
}
