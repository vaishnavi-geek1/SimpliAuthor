"use client";

import Image from "next/image";
import { ImageIcon, User2 } from "lucide-react";
import { ScenarioScene } from "./types";

type ScenePreviewProps = {
  scene: ScenarioScene;
  /** Position the character in the canvas. Default: bottom-center. */
  characterPosition?: "left" | "center" | "right";
  /** Tailwind aspect class (default 16/9 like Articulate Rise). */
  aspectClassName?: string;
};

const characterAlignClass: Record<NonNullable<ScenePreviewProps["characterPosition"]>, string> = {
  left: "left-[12%] -translate-x-1/2",
  center: "left-1/2 -translate-x-1/2",
  right: "right-[12%] translate-x-1/2",
};

export default function ScenePreview({
  scene,
  characterPosition = "center",
  aspectClassName = "aspect-[16/9]",
}: ScenePreviewProps) {
  const hasBackground = Boolean(scene.background?.url);
  const hasCharacter = Boolean(scene.showCharacter && scene.character?.url);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[#e2e2e2] bg-[#f3f3f3] shadow-sm ${aspectClassName}`}
    >
      {hasBackground ? (
        <Image
          src={scene.background!.url as string}
          alt={scene.background?.altText || "Scene background"}
          fill
          unoptimized
          className={`object-cover transition duration-200 ${scene.blurBackground ? "scale-[1.02] blur-[3px]" : ""}`}
          sizes="(max-width: 1024px) 100vw, 720px"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#f5f5f5] via-[#ececec] to-[#dedede]">
          <div className="flex flex-col items-center gap-2 text-[#9a9a9a]">
            <ImageIcon className="h-7 w-7" aria-hidden />
            <span className="text-xs font-medium">No background selected</span>
          </div>
        </div>
      )}

      {scene.blurBackground && hasBackground && (
        <div className="absolute inset-0 bg-black/10" aria-hidden />
      )}

      {hasCharacter ? (
        <div className={`pointer-events-none absolute bottom-0 ${characterAlignClass[characterPosition]} flex h-[88%] items-end`}>
          <Image
            src={scene.character!.url as string}
            alt={scene.character?.altText || "Character"}
            width={420}
            height={560}
            unoptimized
            className="h-full w-auto object-contain drop-shadow-md"
          />
        </div>
      ) : scene.showCharacter ? (
        <div
          className={`pointer-events-none absolute bottom-3 ${characterAlignClass[characterPosition]} flex h-[78%] items-end`}
          aria-hidden
        >
          <div className="flex h-full w-[110px] flex-col items-center justify-end gap-2 rounded-lg border border-dashed border-white/70 bg-white/40 px-3 py-4 text-center text-[11px] font-medium text-white/90 backdrop-blur-sm">
            <User2 className="h-7 w-7" />
            <span>Add character</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
