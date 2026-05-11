"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  FilePlus2,
  FileText,
  Film,
  LogOut,
  MapPin,
  MessageCircle,
  PlusCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { actionOptions } from "./scenario-utils";
import {
  ScenarioContentType,
  ScenarioNextAction,
  ScenarioNextActionType,
  ScenarioScene,
} from "./types";

/**
 * Draft of a new step that authors compose inline from the "New content..."
 * shortcut. Mirrors the Articulate Rise quick-create form (type / heading /
 * body / scene).
 */
export type NewContentDraft = {
  type: ScenarioContentType;
  heading: string;
  text: string;
  sceneId: string;
};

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
  /**
   * Default scene the inline "New content..." form should pre-select.
   * Falls back to the first scene when omitted.
   */
  currentSceneId?: string;
  /**
   * When provided, exposes a "New content..." shortcut. Should append the
   * draft as a new step in the given scene and return the new content id so
   * the navigation target can be wired immediately.
   */
  onCreateContent?: (draft: NewContentDraft) => string | null;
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
  currentSceneId,
  onCreateContent,
}: NavigationActionSelectProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"list" | "create">("list");
  const showTryAgain = variant === "full" && !excludeTryAgain;
  const canCreate = Boolean(onCreateContent) && scenes.length > 0;

  useEffect(() => {
    if (!open) setMode("list");
  }, [open]);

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

  const handleCreate = (draft: NewContentDraft) => {
    const newId = onCreateContent?.(draft);
    if (!newId) {
      setOpen(false);
      return;
    }
    onChange({
      type: "SPECIFIC_CONTENT",
      targetSceneId: draft.sceneId,
      targetContentId: newId,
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
          "max-h-[min(70vh,460px)] w-[min(100vw-2rem,320px)] overflow-y-auto p-1.5 text-[13px]",
          className,
        )}
      >
        {mode === "create" && canCreate ? (
          <NewContentForm
            scenes={scenes}
            defaultSceneId={currentSceneId ?? scenes[0]?.id ?? ""}
            onCancel={() => setMode("list")}
            onSubmit={handleCreate}
          />
        ) : (
          <>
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
            {canCreate && (
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-black/5"
                onClick={() => setMode("create")}
              >
                <PlusCircle className="h-3.5 w-3.5 shrink-0 text-[#6b6b6b]" />
                <span>New content…</span>
              </button>
            )}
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
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}

/* ----------------------------------------------------------------- */
/* Inline "New content" composer                                      */
/* ----------------------------------------------------------------- */

type NewContentFormProps = {
  scenes: ScenarioScene[];
  defaultSceneId: string;
  onCancel: () => void;
  onSubmit: (draft: NewContentDraft) => void;
};

function NewContentForm({ scenes, defaultSceneId, onCancel, onSubmit }: NewContentFormProps) {
  const [type, setType] = useState<ScenarioContentType>("text");
  const [heading, setHeading] = useState("");
  const [text, setText] = useState("");
  const [sceneId, setSceneId] = useState<string>(defaultSceneId || scenes[0]?.id || "");

  useEffect(() => {
    if (!sceneId && scenes[0]) setSceneId(scenes[0].id);
  }, [scenes, sceneId]);

  const canSubmit = Boolean(sceneId);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        onSubmit({ type, heading: heading.trim(), text: text.trim(), sceneId });
      }}
      className="space-y-3 p-1"
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-foreground">New content</span>
        <button
          type="button"
          aria-label="Cancel"
          onClick={onCancel}
          className="rounded-md p-1 text-muted-foreground hover:bg-black/5 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <Select value={type} onValueChange={(v) => setType(v as ScenarioContentType)}>
        <SelectTrigger className="h-9 rounded-md border-[#dcdcdc] px-2 text-[13px]">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {type === "text" ? (
              <FileText className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
            ) : (
              <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
            )}
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="text">Text</SelectItem>
          <SelectItem value="dialogue">Dialogue</SelectItem>
        </SelectContent>
      </Select>

      <Input
        value={heading}
        onChange={(e) => setHeading(e.target.value)}
        placeholder="Add heading…"
        className="h-9 text-[13px]"
      />

      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={type === "dialogue" ? "Add dialogue text…" : "Add body text…"}
        rows={4}
        className="resize-none text-[13px]"
      />

      <Select value={sceneId} onValueChange={setSceneId}>
        <SelectTrigger className="h-9 rounded-full border-[#dcdcdc] px-3 text-[13px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {scenes.map((s) => (
            <SelectItem key={s.id} value={s.id}>
              {s.title || `Scene ${s.orderIndex}`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex justify-center pt-1">
        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-9 rounded-full bg-black px-6 text-[13px] font-semibold uppercase tracking-wide text-white hover:bg-black/85 disabled:opacity-60"
        >
          Add
        </Button>
      </div>
    </form>
  );
}
