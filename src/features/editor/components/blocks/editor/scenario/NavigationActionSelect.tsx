"use client";

import { useMemo, useState } from "react";
import { ChevronDown, FilePlus2, LogOut } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { actionOptions } from "./scenario-utils";
import { ScenarioNextAction, ScenarioNextActionType, ScenarioScene } from "./types";

type NavigationActionSelectProps = {
  value: ScenarioNextAction;
  onChange: (next: ScenarioNextAction) => void;
  scenes: ScenarioScene[];
  /** Hide TRY_AGAIN from the menu (it's handled as a radio at the response card level). */
  excludeTryAgain?: boolean;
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
  className,
  triggerClassName,
  align = "start",
}: NavigationActionSelectProps) {
  const [open, setOpen] = useState(false);

  const summary = useMemo(() => {
    if (value.type === "SPECIFIC_CONTENT") {
      const scene = scenes.find((s) => s.id === value.targetSceneId);
      const content = scene?.contents.find((c) => c.id === value.targetContentId);
      if (scene && content) {
        return `${scene.orderIndex}.${content.orderIndex} ${content.heading?.trim() || (content.type === "dialogue" ? "Dialogue" : "Text")}`;
      }
      return TYPE_LABEL.SPECIFIC_CONTENT;
    }
    if (value.type === "ANOTHER_SCENE") {
      const scene = scenes.find((s) => s.id === value.targetSceneId);
      return scene ? `${scene.orderIndex}.0 ${scene.title}` : TYPE_LABEL.ANOTHER_SCENE;
    }
    return TYPE_LABEL[value.type];
  }, [value, scenes]);

  const setSimple = (type: ScenarioNextActionType) => {
    onChange({ type, targetSceneId: null, targetContentId: null });
    setOpen(false);
  };

  const setSpecificContent = (sceneId: string, contentId: string) => {
    onChange({ type: "SPECIFIC_CONTENT", targetSceneId: sceneId, targetContentId: contentId });
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border border-transparent px-1 py-0.5 text-[13px] font-semibold text-foreground transition-colors hover:bg-black/5",
            triggerClassName,
          )}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <span>{summary}</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#6b6b6b]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        className={cn("w-[280px] p-1.5 text-[13px]", className)}
      >
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
          onClick={() => setSimple("NEXT_CONTENT")}
        >
          <FilePlus2 className="h-3.5 w-3.5 text-[#6b6b6b]" />
          <span>New step</span>
        </button>
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
          onClick={() => setSimple("END_SCENARIO")}
        >
          <LogOut className="h-3.5 w-3.5 text-[#6b6b6b]" />
          <span>End scenario</span>
        </button>

        <div className="my-1 h-px bg-[#ececec]" />

        <div className="max-h-[260px] overflow-y-auto pr-0.5">
          {scenes.map((scene) => (
            <div key={scene.id} className="mb-1">
              <div className="rounded-sm bg-[#efefef] px-2 py-1 text-[12px] font-semibold text-[#3d3d3d]">
                {scene.title}
              </div>
              <div className="mt-0.5 space-y-0.5">
                {scene.contents.map((content) => {
                  const selected =
                    value.type === "SPECIFIC_CONTENT" &&
                    value.targetSceneId === scene.id &&
                    value.targetContentId === content.id;
                  const fallback = content.type === "dialogue" ? "Dialogue" : "Text";
                  return (
                    <button
                      key={content.id}
                      type="button"
                      onClick={() => setSpecificContent(scene.id, content.id)}
                      className={cn(
                        "flex w-full items-center gap-2 truncate rounded-md px-2 py-1.5 text-left",
                        selected ? "bg-black/5 font-semibold text-foreground" : "hover:bg-black/5",
                      )}
                    >
                      <span className="text-[11.5px] font-semibold tabular-nums text-[#6b6b6b]">
                        {scene.orderIndex}.{content.orderIndex}
                      </span>
                      <span className="truncate">
                        {content.heading?.trim() || fallback}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {!excludeTryAgain && (
            <button
              type="button"
              className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
              onClick={() => setSimple("TRY_AGAIN")}
            >
              <span>Try again</span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
