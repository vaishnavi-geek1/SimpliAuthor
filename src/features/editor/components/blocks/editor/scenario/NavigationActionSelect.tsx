"use client";

import { useMemo, useState } from "react";
import { ChevronDown, FilePlus2, Film, LogOut, MapPin } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { actionOptions } from "./scenario-utils";
import {
  ScenarioNextAction,
  ScenarioNextActionType,
  ScenarioScene,
} from "./types";

type NavigationActionSelectProps = {
  value: ScenarioNextAction;
  onChange: (next: ScenarioNextAction) => void;
  scenes: ScenarioScene[];
  /** Hide TRY_AGAIN (e.g. response card uses radio for try-again). */
  excludeTryAgain?: boolean;
  /** Text steps: hide Try again. */
  variant?: "full" | "text";
  className?: string;
  triggerClassName?: string;
  align?: "start" | "center" | "end";
};

const TYPE_LABEL: Record<ScenarioNextActionType, string> = actionOptions.reduce(
  (acc, opt) => ({ ...acc, [opt.value]: opt.label }),
  {} as Record<ScenarioNextActionType, string>,
);

export default function NavigationActionSelect({
  value,
  onChange,
  scenes,
  excludeTryAgain = false,
  variant = "full",
  className,
  triggerClassName,
  align = "start",
}: NavigationActionSelectProps) {
  const [open, setOpen] = useState(false);
  const showTryAgain = variant === "full" && !excludeTryAgain;

  const summary = useMemo(() => {
    if (value.type === "SPECIFIC_CONTENT" || value.type === "ANOTHER_SCENE") {
      const scene = scenes.find((s) => s.id === value.targetSceneId);
      const content = scene?.contents.find((c) => c.id === value.targetContentId);
      if (scene && content) {
        return `${scene.orderIndex}.${content.orderIndex} ${content.heading?.trim() || (content.type === "dialogue" ? "Dialogue" : "Text")}`;
      }
      if (scene && value.type === "ANOTHER_SCENE") {
        return `${scene.orderIndex}.0 ${scene.title}`;
      }
      return TYPE_LABEL[value.type];
    }
    return TYPE_LABEL[value.type];
  }, [value, scenes]);

  const setSimple = (type: ScenarioNextActionType) => {
    onChange({ type, targetSceneId: null, targetContentId: null });
    setOpen(false);
  };

  const setSpecificContent = (sceneId: string, contentId: string) => {
    onChange({
      type: "SPECIFIC_CONTENT",
      targetSceneId: sceneId,
      targetContentId: contentId,
    });
    setOpen(false);
  };

  const setAnotherSceneStart = (sceneId: string) => {
    const scene = scenes.find((s) => s.id === sceneId);
    const firstId = scene?.contents[0]?.id ?? null;
    onChange({
      type: "ANOTHER_SCENE",
      targetSceneId: sceneId,
      targetContentId: firstId,
    });
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex min-h-9 min-w-0 max-w-full items-center gap-1.5 rounded-md border border-transparent px-1 py-0.5 text-left text-[13px] font-semibold text-foreground transition-colors hover:bg-black/5",
            triggerClassName,
          )}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <span className="min-w-0 truncate">{summary}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6b6b6b]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        className={cn(
          "max-h-[min(70vh,420px)] w-[min(100vw-2rem,300px)] overflow-y-auto p-1.5 text-[13px]",
          className,
        )}
      >
        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Flow
        </p>
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
          onClick={() => setSimple("NEXT_CONTENT")}
        >
          <FilePlus2 className="h-3.5 w-3.5 shrink-0 text-[#6b6b6b]" />
          <span>{TYPE_LABEL.NEXT_CONTENT}</span>
        </button>
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
          onClick={() => setSimple("NEXT_SCENE")}
        >
          <Film className="h-3.5 w-3.5 shrink-0 text-[#6b6b6b]" />
          <span>{TYPE_LABEL.NEXT_SCENE}</span>
        </button>
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
          onClick={() => setSimple("END_SCENARIO")}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0 text-[#6b6b6b]" />
          <span>{TYPE_LABEL.END_SCENARIO}</span>
        </button>

        <div className="my-2 h-px bg-[#ececec]" />

        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Jump to a step
        </p>
        <div className="max-h-[200px] space-y-1 overflow-y-auto pr-0.5">
          {scenes.map((scene) => (
            <div key={scene.id} className="mb-1">
              <div className="rounded-sm bg-[#efefef] px-2 py-1 text-[12px] font-semibold text-[#3d3d3d]">
                {scene.title}
              </div>
              <div className="mt-0.5 space-y-0.5">
                {scene.contents.map((content) => {
                  const selected =
                    (value.type === "SPECIFIC_CONTENT" || value.type === "ANOTHER_SCENE") &&
                    value.targetSceneId === scene.id &&
                    value.targetContentId === content.id;
                  const fallback = content.type === "dialogue" ? "Dialogue" : "Text";
                  return (
                    <button
                      key={content.id}
                      type="button"
                      onClick={() => setSpecificContent(scene.id, content.id)}
                      className={cn(
                        "flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left",
                        selected ? "bg-black/5 font-semibold text-foreground" : "hover:bg-black/5",
                      )}
                    >
                      <span className="shrink-0 text-[11.5px] font-semibold tabular-nums text-[#6b6b6b]">
                        {scene.orderIndex}.{content.orderIndex}
                      </span>
                      <span className="min-w-0 truncate">
                        {content.heading?.trim() || fallback}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="my-2 h-px bg-[#ececec]" />

        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Start of scene
        </p>
        <div className="max-h-[120px] space-y-0.5 overflow-y-auto">
          {scenes.map((scene) => (
            <button
              key={`start-${scene.id}`}
              type="button"
              onClick={() => setAnotherSceneStart(scene.id)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6b6b6b]" />
              <span className="truncate">
                Scene {scene.orderIndex}: {scene.title || `Scene ${scene.orderIndex}`}
              </span>
            </button>
          ))}
        </div>

        {showTryAgain && (
          <>
            <div className="my-2 h-px bg-[#ececec]" />
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
              onClick={() => setSimple("TRY_AGAIN")}
            >
              <span>{TYPE_LABEL.TRY_AGAIN}</span>
            </button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
