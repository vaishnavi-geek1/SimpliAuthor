"use client";

import Image, { ImageProps } from "next/image";
import { useEffect, useState } from "react";
import {
  FALLBACK_AVATAR_BADGE,
  FALLBACK_CHARACTER_IMAGE,
  getCharacterByImage,
} from "./scenario-assets";

type FallbackKind = "portrait" | "badge";

type ScenarioCharacterImageProps = Omit<ImageProps, "src"> & {
  /** Source URL — typically `scene.character?.url` or a registry image path. */
  src?: string | null;
  /** Picks the visual fallback when the image is missing or fails to load. */
  fallback?: FallbackKind;
};

/**
 * Renders a scenario character image and gracefully falls back to a generic
 * placeholder portrait when:
 *   - the source is empty
 *   - the file under `/public/assets/...` is missing (404)
 *
 * Components should always go through this wrapper when displaying character
 * art so we keep a single, consistent fallback experience.
 */
export default function ScenarioCharacterImage({
  src,
  fallback = "portrait",
  alt,
  ...rest
}: ScenarioCharacterImageProps) {
  const fallbackSrc =
    fallback === "badge" ? FALLBACK_AVATAR_BADGE : FALLBACK_CHARACTER_IMAGE;

  const initial = (() => {
    if (!src) return fallbackSrc;
    const known = getCharacterByImage(src);
    return known ? known.image : src;
  })();

  const [resolved, setResolved] = useState<string>(initial);

  useEffect(() => {
    setResolved(initial);
  }, [initial]);

  return (
    <Image
      {...rest}
      alt={alt ?? ""}
      src={resolved}
      onError={() => {
        const known = src ? getCharacterByImage(src) : undefined;
        if (known && resolved !== known.placeholder) {
          setResolved(known.placeholder);
          return;
        }
        if (resolved !== fallbackSrc) {
          setResolved(fallbackSrc);
        }
      }}
    />
  );
}
