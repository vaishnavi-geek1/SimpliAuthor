"use client";

import Image from "next/image";
import { ScenarioScene } from "./types";

type ScenePreviewProps = {
  scene: ScenarioScene;
};

export default function ScenePreview({ scene }: ScenePreviewProps) {
  return (
    <div className="relative overflow-hidden rounded border bg-muted">
      {scene.background?.url ? (
        <Image
          src={scene.background.url}
          alt={scene.background?.altText || "Scene background"}
          width={960}
          height={360}
          className={`h-[220px] w-full object-cover ${scene.blurBackground ? "blur-[1px]" : ""}`}
          unoptimized
        />
      ) : (
        <div className="flex h-[220px] w-full items-center justify-center text-sm text-muted-foreground">No background selected</div>
      )}
      {scene.showCharacter && scene.character?.url ? (
        <Image
          src={scene.character.url}
          alt={scene.character?.altText || "Character"}
          width={180}
          height={220}
          className="absolute bottom-0 left-1/2 h-[200px] w-auto -translate-x-1/2 object-contain"
          unoptimized
        />
      ) : null}
    </div>
  );
}

