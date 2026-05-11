"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronRight, ImageIcon, RefreshCw } from "lucide-react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { defaultAction, normalizeScenario } from "../../editor/scenario/scenario-utils";
import ScenarioCharacterImage from "../../editor/scenario/ScenarioCharacterImage";
import {
  DEFAULT_AVATAR_PORTRAIT_IMAGE,
  getCharacterImageForExpression,
  resolveSceneBackgroundImage,
} from "../../editor/scenario/scenario-assets";
import type {
  ScenarioContent,
  ScenarioContentRoot,
  ScenarioNextAction,
  ScenarioScene,
} from "../../editor/scenario/types";

type Cursor = { sceneIdx: number; contentIdx: number };

const startCursor = (data: ScenarioContentRoot): Cursor => ({
  sceneIdx: 0,
  contentIdx: 0,
});

/**
 * Interactive scenario preview for the lesson block list (and block renderer).
 * Renders in-flow in the component area — not a slideout overlay.
 */
export default function ScenarioPreview({ block }: { block: Block }) {
  const scenario = useMemo(() => normalizeScenario(block.content), [block.content]);

  const [cursor, setCursor] = useState<Cursor>(() => startCursor(scenario));
  const [feedback, setFeedback] = useState<{
    text: string;
    nextAction: ScenarioNextAction;
    expression?: string;
    responseIdx?: number;
  } | null>(null);
  const [completed, setCompleted] = useState(false);
  /**
   * Articulate-style preview walkthrough.
   *
   * On a dialogue step every response is rendered at once (display-only), and
   * each click of Continue steps the learner through the responses that have
   * feedback — showing each feedback as a chat bubble alongside the response
   * choices. Once every feedback has been seen, the next Continue advances to
   * the next step using `defaultAction()`.
   *
   *   walkIdx = -1  -> haven't started the walkthrough for this step yet
   *   walkIdx =  n  -> currently showing the feedback for response[n]
   */
  const [walkIdx, setWalkIdx] = useState(-1);

  useEffect(() => {
    setCursor(startCursor(scenario));
    setFeedback(null);
    setCompleted(false);
    setWalkIdx(-1);
  }, [scenario]);

  // Reset the walkthrough whenever the user lands on a new step / scene.
  useEffect(() => {
    setWalkIdx(-1);
    setFeedback(null);
  }, [cursor.sceneIdx, cursor.contentIdx]);

  const scenes = scenario.scenes;
  const scene: ScenarioScene | undefined = scenes[cursor.sceneIdx];
  const content: ScenarioContent | undefined = scene?.contents?.[cursor.contentIdx];

  const showCharacter = Boolean(
    scene?.showCharacter && content?.showCharacter !== false,
  );

  const resolveAction = (action?: ScenarioNextAction): Cursor | "end" => {
    const type = action?.type ?? "NEXT_CONTENT";
    if (type === "END_SCENARIO") return "end";
    if (type === "TRY_AGAIN") return cursor;
    if (type === "NEXT_SCENE") {
      const next = Math.min(cursor.sceneIdx + 1, scenes.length - 1);
      return { sceneIdx: next, contentIdx: 0 };
    }
    if (type === "ANOTHER_SCENE") {
      const idx = scenes.findIndex((s) => s.id === action?.targetSceneId);
      if (idx < 0) return cursor;
      const targetScene = scenes[idx];
      let cIdx = 0;
      if (action?.targetContentId) {
        const found = targetScene?.contents.findIndex((c) => c.id === action.targetContentId);
        if (found !== undefined && found >= 0) cIdx = found;
      }
      return { sceneIdx: idx, contentIdx: cIdx };
    }
    if (type === "SPECIFIC_CONTENT") {
      const sIdx = action?.targetSceneId
        ? scenes.findIndex((s) => s.id === action.targetSceneId)
        : cursor.sceneIdx;
      const targetScene = scenes[sIdx >= 0 ? sIdx : cursor.sceneIdx];
      const cIdx = targetScene?.contents.findIndex(
        (c) => c.id === action?.targetContentId,
      );
      return {
        sceneIdx: sIdx >= 0 ? sIdx : cursor.sceneIdx,
        contentIdx: cIdx !== undefined && cIdx >= 0 ? cIdx : cursor.contentIdx,
      };
    }
    const currentScene = scenes[cursor.sceneIdx];
    const remaining = currentScene?.contents?.length ?? 0;
    if (cursor.contentIdx + 1 < remaining) {
      return { sceneIdx: cursor.sceneIdx, contentIdx: cursor.contentIdx + 1 };
    }
    if (cursor.sceneIdx + 1 < scenes.length) {
      return { sceneIdx: cursor.sceneIdx + 1, contentIdx: 0 };
    }
    return "end";
  };

  const advance = (action?: ScenarioNextAction) => {
    const target = resolveAction(action);
    if (target === "end") {
      setCompleted(true);
      return;
    }
    setCursor(target);
    setFeedback(null);
    setWalkIdx(-1);
  };

  const handleRestart = () => {
    setCursor(startCursor(scenario));
    setFeedback(null);
    setCompleted(false);
    setWalkIdx(-1);
  };

  /**
   * Find the next response (index strictly greater than `fromIdx`) on the
   * current step that has non-empty feedback. Returns -1 when none remain.
   */
  const findNextResponseWithFeedback = (fromIdx: number): number => {
    const responses = content?.responses ?? [];
    for (let i = fromIdx + 1; i < responses.length; i++) {
      if (responses[i]?.feedback?.trim()) return i;
    }
    return -1;
  };

  /**
   * Continue button for dialogue steps (and the feedback bubble shown
   * during the walkthrough). Walks through each response's feedback one at
   * a time, then advances to the next step using `defaultAction()`.
   */
  const handleDialogueContinue = () => {
    if (!content || content.type !== "dialogue") {
      advance(defaultAction());
      return;
    }
    const nextIdx = findNextResponseWithFeedback(walkIdx);
    const response = content.responses?.[nextIdx];
    if (nextIdx >= 0 && response) {
      setWalkIdx(nextIdx);
      setFeedback({
        text: response.feedback,
        nextAction: response.nextAction,
        expression: response.expression,
        responseIdx: nextIdx,
      });
      return;
    }
    advance(defaultAction());
  };

  if (!scenes.length) {
    return (
      <div className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground">
        <ImageIcon className="h-6 w-6 opacity-50" />
        <p>Add a scenario in block settings. The preview appears here in the lesson.</p>
      </div>
    );
  }

  return (
    <div className="flex max-h-[min(72vh,640px)] min-h-[400px] w-full flex-col overflow-hidden rounded-lg border border-border bg-[#1a1a1a] text-white shadow-sm">
      <header className="flex h-10 shrink-0 items-center justify-between border-b border-white/10 bg-[#111] px-3">
        <div className="flex min-w-0 items-center gap-2 text-[12px] font-semibold">
          <span className="truncate text-white/90">Lesson preview</span>
          {scene ? (
            <>
              <span aria-hidden className="shrink-0 text-white/40">
                /
              </span>
              <span className="truncate text-white/65">
                {scene.title || `Scene ${scene.orderIndex}`}
              </span>
            </>
          ) : null}
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={handleRestart}
          className="h-7 shrink-0 gap-1 rounded-md px-2 text-[11px] font-medium text-white/80 hover:bg-white/10 hover:text-white"
        >
          <RefreshCw className="h-3 w-3" />
          Restart
        </Button>
      </header>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-black">
        {scene ? (
          <Stage
            scene={scene}
            content={content}
            showCharacter={showCharacter}
            feedback={feedback}
            completed={completed}
            walkIdx={walkIdx}
            onAdvance={advance}
            onDialogueContinue={handleDialogueContinue}
            onRestart={handleRestart}
          />
        ) : (
          <div className="flex h-full min-h-[280px] items-center justify-center">
            <EmptyState />
          </div>
        )}
      </div>

      {scene && content && !completed ? (
        <footer className="flex h-9 shrink-0 items-center justify-between border-t border-white/10 bg-[#111] px-3 text-[11px] text-white/55">
          <span className="tabular-nums">
            Scene {scene.orderIndex} · Step {content.orderIndex}
          </span>
          <span className="capitalize">{content.type}</span>
        </footer>
      ) : null}
    </div>
  );
}

/* ----------------------------- stage ----------------------------- */

function Stage({
  scene,
  content,
  showCharacter,
  feedback,
  completed,
  walkIdx,
  onAdvance,
  onDialogueContinue,
  onRestart,
}: {
  scene: ScenarioScene;
  content?: ScenarioContent;
  showCharacter: boolean;
  feedback: {
    text: string;
    nextAction: ScenarioNextAction;
    expression?: string;
    responseIdx?: number;
  } | null;
  completed: boolean;
  /**
   * Index of the response whose feedback is currently being narrated
   * (-1 means the walkthrough hasn't started for this step yet).
   */
  walkIdx: number;
  onAdvance: (action?: ScenarioNextAction) => void;
  onDialogueContinue: () => void;
  onRestart: () => void;
}) {
  const hasBackground = Boolean(scene.background?.url);
  const hasCharacter = Boolean(scene.character?.url);
  const backgroundUrl = resolveSceneBackgroundImage(scene.background?.url);

  // Active expression drives which pose is rendered:
  //   - while showing per-response feedback, use the response's expression
  //   - otherwise use the current step's expression
  const activeExpression = feedback?.expression ?? content?.expression;
  /**
   * Full-body art is only resolved when a character has actually been
   * picked. A fresh scene with `showCharacter` on falls back to the small
   * default avatar badge below instead of a hard-coded full-body pose
   * (e.g. `male_thinking.png`).
   */
  const characterImage = hasCharacter
    ? getCharacterImageForExpression(
        scene.character?.url,
        activeExpression,
        scene.persona,
      )
    : "";

  return (
    <div className="relative h-full min-h-[320px] w-full">
      <Image
        src={backgroundUrl}
        alt={scene.background?.altText || "Scenario background"}
        fill
        unoptimized
        className={cn(
          "object-cover",
          scene.blurBackground && "scale-[1.02] blur-[3px]",
        )}
        sizes="(max-width: 768px) 100vw, 720px"
      />
      {scene.blurBackground && hasBackground ? (
        <div aria-hidden className="absolute inset-0 bg-black/20" />
      ) : null}

      {showCharacter && hasCharacter ? (
        <div className="pointer-events-none absolute inset-y-0 left-[3%] flex w-[26%] max-w-[280px] items-center">
          <ScenarioCharacterImage
            key={characterImage}
            src={characterImage}
            alt={scene.character?.altText || "Character"}
            width={520}
            height={780}
            unoptimized
            className="h-full w-full object-contain object-left drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
          />
        </div>
      ) : showCharacter ? (
        <div
          className="pointer-events-none absolute bottom-4 left-4 flex flex-col items-center gap-1.5"
          aria-hidden
        >
          <span className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-white/90 bg-[#f3f3f3] shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
            <Image
              src={DEFAULT_AVATAR_PORTRAIT_IMAGE}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          </span>
          <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#3d3d3d] shadow-sm">
            Default character
          </span>
        </div>
      ) : null}

      <div className="absolute inset-0 flex flex-col">
        <div
          aria-live="polite"
          className="sr-only"
        >
          {feedback?.text ? `Feedback: ${feedback.text}` : ""}
        </div>
        {/*
          `items-start` (instead of `items-center`) ensures tall response stacks
          scroll from the TOP rather than getting cropped at the head.
          `my-auto` on the inner content keeps short content vertically centered
          when there's spare room.
        */}
        <div className="flex flex-1 items-start justify-center overflow-y-auto px-4 py-6 md:px-8">
          <div className="my-auto flex w-full justify-center">
          {completed ? (
            <CompletedCard onRestart={onRestart} />
          ) : !content ? (
            <EmptyState />
          ) : content.type === "text" ? (
            <TitleCard
              heading={content.heading}
              text={content.text}
              onContinue={() => onAdvance(content.nextAction)}
            />
          ) : (
            <DialogueLayout
              content={content}
              characterPresent={showCharacter && hasCharacter}
              feedback={feedback}
              walkIdx={walkIdx}
              onContinue={onDialogueContinue}
            />
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- views ----------------------------- */

function TitleCard({
  heading,
  text,
  onContinue,
}: {
  heading: string;
  text: string;
  onContinue: () => void;
}) {
  return (
    <div className="w-full max-w-[480px] rounded-2xl bg-white px-6 py-8 text-center text-foreground shadow-2xl">
      <h2 className="text-xl font-semibold leading-tight tracking-tight md:text-2xl">
        {heading?.trim() || "Untitled step"}
      </h2>
      {text?.trim() ? (
        <p className="mt-2 break-words text-sm leading-relaxed text-muted-foreground md:text-[15px]">
          {text}
        </p>
      ) : (
        <p className="mt-2 text-sm italic leading-relaxed text-muted-foreground/70 md:text-[15px]">
          Add body text in block settings.
        </p>
      )}
      <Button
        type="button"
        onClick={onContinue}
        className="mt-5 h-10 rounded-full bg-primary px-6 text-xs font-semibold uppercase tracking-wide text-primary-foreground hover:bg-primary/90 md:mt-6 md:h-11 md:px-8 md:text-[13px]"
      >
        Continue
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  );
}

function DialogueLayout({
  content,
  characterPresent,
  feedback,
  walkIdx,
  onContinue,
}: {
  content: ScenarioContent;
  characterPresent: boolean;
  /**
   * Active feedback being narrated for one of the responses. When present
   * the dialogue text bubble is replaced with a feedback bubble and the
   * matching response card is highlighted. Responses always stay visible
   * (Articulate-style); they are display-only and not clickable in preview.
   */
  feedback: {
    text: string;
    nextAction: ScenarioNextAction;
    expression?: string;
    responseIdx?: number;
  } | null;
  /**
   * Index of the response whose feedback is currently shown (-1 when the
   * walkthrough hasn't started yet for this step).
   */
  walkIdx: number;
  onContinue: () => void;
}) {
  const responses = content.responses || [];
  const stepSummary =
    [content.description?.trim(), content.heading?.trim(), content.text?.trim()]
      .filter(Boolean)
      .join(". ") || "Dialogue step";

  // How many responses still have unseen feedback after `walkIdx`. The
  // Continue button label flips to "Continue to next step" once they're all
  // exhausted.
  const remainingFeedbacks = responses.reduce((acc, r, idx) => {
    if (idx > walkIdx && r?.feedback?.trim()) return acc + 1;
    return acc;
  }, 0);
  const isFinalContinue = remainingFeedbacks === 0;

  return (
    <div
      className="flex w-full max-w-[960px] flex-col gap-3 md:gap-4"
      aria-label={stepSummary}
    >
      <div className="flex w-full flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
        {/*
          Dialogue bubble (left). When the learner is walking through the
          response feedbacks via Continue, this slot temporarily shows the
          feedback text for the active response instead of the step's
          question. The response choices column stays visible the whole
          time so the layout mirrors Articulate-style scenarios.
        */}
        <div
          className={cn(
            "relative max-w-[420px] rounded-2xl bg-white px-4 py-3 text-foreground shadow-2xl md:px-5 md:py-4",
            characterPresent ? "md:ml-[200px]" : "mx-auto md:mx-0",
          )}
          role="region"
          aria-label={feedback ? "Response feedback" : "Scene content"}
        >
          {characterPresent ? (
            <span
              aria-hidden
              className="absolute -left-1.5 bottom-5 hidden h-2.5 w-2.5 rotate-45 bg-white md:block"
            />
          ) : null}
          {feedback ? (
            <>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-primary md:text-[12px]">
                Feedback
                {typeof feedback.responseIdx === "number"
                  ? ` · Response ${feedback.responseIdx + 1}`
                  : ""}
              </p>
              <p
                key={`fb-${feedback.responseIdx ?? "x"}`}
                className="break-words text-sm leading-relaxed md:text-[15px] motion-safe:animate-in motion-safe:fade-in"
                aria-live="polite"
              >
                {feedback.text}
              </p>
            </>
          ) : (
            <>
              {content.heading?.trim() ? (
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground md:text-[12px]">
                  {content.heading}
                </p>
              ) : null}
              <p className="break-words font-serif text-sm leading-relaxed md:text-[15px]">
                {content.text?.trim() || "Add dialogue in block settings."}
              </p>
            </>
          )}
        </div>

        <div
          className={cn(
            "flex w-full max-w-[380px] flex-col gap-2",
            characterPresent ? "md:ml-auto" : "mx-auto",
          )}
          role="group"
          aria-label="Response choices"
        >
          {responses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/30 bg-white/5 px-3 py-2.5 text-center text-xs text-white/70 md:text-[13px]">
              Add responses in block settings.
            </div>
          ) : (
            responses.map((response, idx) => {
              const isActive = walkIdx === idx;
              const isSeen = walkIdx >= 0 && idx <= walkIdx;
              return (
                <div
                  key={response.id}
                  role="listitem"
                  aria-label={`Response ${idx + 1}: ${response.text?.trim() || `Option ${idx + 1}`}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "group flex min-h-11 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium shadow-lg transition md:gap-3 md:px-4 md:py-3 md:text-[14px]",
                    isActive
                      ? "scale-[1.01] bg-primary text-primary-foreground ring-2 ring-primary/60"
                      : isSeen
                        ? "bg-white/85 text-foreground opacity-70"
                        : "bg-white text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums md:h-7 md:w-7 md:text-[12px]",
                      isActive
                        ? "bg-primary-foreground text-primary"
                        : "bg-foreground text-background",
                    )}
                  >
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1 break-words">
                    {response.text?.trim() || `Response ${idx + 1}`}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-white/55 md:text-[12px]">
          {responses.length === 0
            ? null
            : walkIdx < 0
              ? remainingFeedbacks > 0
                ? `Continue to walk through ${remainingFeedbacks} response feedback${remainingFeedbacks === 1 ? "" : "s"}`
                : null
              : isFinalContinue
                ? "All responses shown — Continue to the next step"
                : `Showing response ${walkIdx + 1} feedback`}
        </p>
        <Button
          type="button"
          onClick={onContinue}
          aria-label={isFinalContinue ? "Continue to next step" : "Show next response feedback"}
          className="min-h-11 touch-manipulation rounded-full border-0 bg-white px-8 text-[12px] font-semibold uppercase tracking-wide text-foreground shadow-lg hover:bg-white/90"
        >
          Continue
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function CompletedCard({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="w-full max-w-[400px] rounded-2xl bg-white px-6 py-8 text-center text-foreground shadow-2xl md:px-8 md:py-10">
      <h2 className="text-lg font-semibold tracking-tight md:text-2xl">Scenario complete</h2>
      <p className="mt-2 text-xs text-muted-foreground md:mt-3 md:text-sm">
        End of this scenario preview.
      </p>
      <Button
        type="button"
        onClick={onRestart}
        className="mt-4 h-9 rounded-full bg-primary px-6 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground hover:bg-primary/90 md:mt-6 md:h-11 md:px-8 md:text-[13px]"
      >
        <RefreshCw className="mr-1.5 h-3.5 w-3.5 md:mr-2 md:h-4 md:w-4" />
        Restart
      </Button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-2 text-white/60">
      <ImageIcon className="h-7 w-7" />
      <p className="text-xs md:text-sm">Add a scene in block settings.</p>
    </div>
  );
}
