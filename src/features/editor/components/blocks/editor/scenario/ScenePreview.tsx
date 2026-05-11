"use client";

import Image from "next/image";
import { ScenarioScene } from "./types";
import ScenarioCharacterImage from "./ScenarioCharacterImage";
import {
  DEFAULT_AVATAR_PORTRAIT_IMAGE,
  getCharacterImageForExpression,
  resolveSceneBackgroundImage,
} from "./scenario-assets";

type ScenePreviewProps = {
  scene: ScenarioScene;
  /** Position the character in the canvas. Default: bottom-center. */
  characterPosition?: "left" | "center" | "right";
  /** Tailwind aspect class (default 16/9 like Articulate Rise). */
  aspectClassName?: string;
};

const characterAlignClass: Record<
  NonNullable<ScenePreviewProps["characterPosition"]>,
  string
> = {
  left: "left-[3%]",
  center: "left-1/2 -translate-x-1/2",
  right: "right-[3%]",
};

const characterObjectPosition: Record<
  NonNullable<ScenePreviewProps["characterPosition"]>,
  string
> = {
  left: "object-left-bottom",
  center: "object-bottom",
  right: "object-right-bottom",
};

const defaultBadgeAnchor: Record<
  NonNullable<ScenePreviewProps["characterPosition"]>,
  string
> = {
  left: "bottom-3 left-3",
  center: "bottom-3 left-1/2 -translate-x-1/2",
  right: "bottom-3 right-3",
};

export default function ScenePreview({
  scene,
  characterPosition = "center",
  aspectClassName = "aspect-[16/9]",
}: ScenePreviewProps) {
  const backgroundUrl = resolveSceneBackgroundImage(scene.background?.url);
  const usingDefaultBackground = !scene.background?.url;
  const hasPickedCharacter = Boolean(scene.character?.url);
  /**
   * Full-body art: only resolved when the author has actually picked a
   * character. For a fresh / un-picked scene we render the small avatar
   * badge instead (no full-body fallback to e.g. `male_thinking.png`).
   */
  const characterDisplayUrl = hasPickedCharacter
    ? getCharacterImageForExpression(
        scene.character?.url,
        scene.defaultExpression,
        scene.persona,
      )
    : "";

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[#e2e2e2] bg-[#f3f3f3] shadow-sm ${aspectClassName}`}
    >
      <Image
        src={backgroundUrl}
        alt={scene.background?.altText || "Scene background"}
        fill
        unoptimized
        className={`object-cover transition duration-200 ${
          scene.blurBackground ? "scale-[1.02] blur-[3px]" : ""
        }`}
        sizes="(max-width: 1024px) 100vw, 720px"
      />

      {scene.blurBackground && (
        <div className="absolute inset-0 bg-black/10" aria-hidden />
      )}

      {usingDefaultBackground && (
        <span
          aria-hidden
          className="pointer-events-none absolute right-2 top-2 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#6b6b6b] shadow-sm"
        >
          Default scene
        </span>
      )}

      {scene.showCharacter && hasPickedCharacter ? (
        <div
          className={`pointer-events-none absolute top-[4%] bottom-[4%] ${characterAlignClass[characterPosition]} flex w-[28%] max-w-[260px] items-end`}
        >
          <ScenarioCharacterImage
            key={characterDisplayUrl}
            src={characterDisplayUrl}
            alt={scene.character?.altText || "Character"}
            width={420}
            height={560}
            unoptimized
            className={`h-full w-full object-contain ${characterObjectPosition[characterPosition]} drop-shadow-md`}
          />
        </div>
      ) : scene.showCharacter ? (
        <div
          className={`pointer-events-none absolute ${defaultBadgeAnchor[characterPosition]} flex flex-col items-center gap-1`}
          aria-hidden
        >
          <span className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white/90 bg-[#f3f3f3] shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
            <Image
              src={DEFAULT_AVATAR_PORTRAIT_IMAGE}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          </span>
          <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#6b6b6b] shadow-sm">
            Default character
          </span>
        </div>
      ) : null}
    </div>
  );
}
