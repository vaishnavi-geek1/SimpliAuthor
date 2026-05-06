"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";

type ScenarioNextActionType = "NEXT_CONTENT" | "SPECIFIC_CONTENT" | "ANOTHER_SCENE" | "NEXT_SCENE" | "END_SCENARIO" | "TRY_AGAIN";

const normalize = (block: Block) => {
  const scenes = Array.isArray((block.content as any)?.scenes) ? (block.content as any).scenes : [];
  return { scenes };
};

export default function ScenarioPreview({ block }: { block: Block }) {
  const { scenes } = useMemo(() => normalize(block), [block]);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [contentIdx, setContentIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const scene = scenes[sceneIdx];
  const content = scene?.contents?.[contentIdx];
  const showCharacter = Boolean(scene?.showCharacter && content?.showCharacter !== false);

  if (!scene || !content) {
    return <div className="text-sm text-muted-foreground">Scenario preview unavailable.</div>;
  }

  const resolveAction = (action: any) => {
    const type = (action?.type || "NEXT_CONTENT") as ScenarioNextActionType;
    if (type === "END_SCENARIO") return { end: true };
    if (type === "TRY_AGAIN") return { sceneIdx, contentIdx };
    if (type === "NEXT_SCENE") return { sceneIdx: Math.min(sceneIdx + 1, scenes.length - 1), contentIdx: 0 };
    if (type === "ANOTHER_SCENE") {
      const idx = scenes.findIndex((s: any) => s.id === action?.targetSceneId);
      return { sceneIdx: idx >= 0 ? idx : sceneIdx, contentIdx: 0 };
    }
    if (type === "SPECIFIC_CONTENT") {
      const sIdx = action?.targetSceneId ? scenes.findIndex((s: any) => s.id === action.targetSceneId) : sceneIdx;
      const targetScene = scenes[sIdx >= 0 ? sIdx : sceneIdx];
      const cIdx = targetScene?.contents?.findIndex((c: any) => c.id === action?.targetContentId);
      return { sceneIdx: sIdx >= 0 ? sIdx : sceneIdx, contentIdx: cIdx >= 0 ? cIdx : contentIdx };
    }
    // NEXT_CONTENT default
    if (contentIdx + 1 < (scene.contents?.length || 0)) return { sceneIdx, contentIdx: contentIdx + 1 };
    return { sceneIdx: Math.min(sceneIdx + 1, scenes.length - 1), contentIdx: 0 };
  };

  const goTo = (target: any) => {
    if (target?.end) {
      setFeedback("Scenario completed.");
      return;
    }
    setSceneIdx(target.sceneIdx);
    setContentIdx(target.contentIdx);
  };

  return (
    <div className="relative min-h-[520px] overflow-hidden rounded-lg border bg-muted">
      {scene.background?.url ? (
        <Image src={scene.background.url} alt={scene.background?.altText || "Scenario background"} fill className={`object-cover ${scene.blurBackground ? "blur-[1px]" : ""}`} unoptimized />
      ) : null}
      <div className="absolute inset-0 bg-black/10" />

      <div className="relative z-10 flex min-h-[520px] flex-col justify-between p-4 md:p-6">
        <div className={`rounded-2xl bg-white/95 p-4 shadow-sm md:max-w-[520px] ${showCharacter ? "md:ml-[220px]" : "mx-auto"}`}>
          {content.heading ? <p className="mb-2 text-base font-semibold">{content.heading}</p> : null}
          <p className="text-lg">{content.text || "Add dialogue text here..."}</p>
          {feedback ? <p className="mt-2 text-sm text-emerald-700">{feedback}</p> : null}
        </div>

        {showCharacter && scene.character?.url ? (
          <Image src={scene.character.url} alt={scene.character?.altText || "Character"} width={260} height={460} className="pointer-events-none absolute bottom-0 left-3 h-[380px] w-auto object-contain md:left-8 md:h-[460px]" unoptimized />
        ) : null}

        {content.type === "dialogue" ? (
          <div className={`w-full max-w-[520px] space-y-2 rounded-2xl bg-white/95 p-3 shadow-sm ${showCharacter ? "ml-auto" : "mx-auto"}`}>
            {(content.responses || []).map((res: any, index: number) => (
              <Button
                key={res.id}
                variant="outline"
                className="w-full justify-start rounded-xl border bg-white"
                onClick={() => {
                  setFeedback(res.feedback || null);
                  goTo(resolveAction(res.nextAction));
                }}
              >
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black text-xs text-white">{index + 1}</span>
                {res.text || `Response ${index + 1}`}
              </Button>
            ))}
          </div>
        ) : (
          <div className={showCharacter ? "ml-auto" : "mx-auto"}>
            <Button onClick={() => goTo(resolveAction(content.nextAction))}>Continue</Button>
          </div>
        )}
      </div>
    </div>
  );
}

