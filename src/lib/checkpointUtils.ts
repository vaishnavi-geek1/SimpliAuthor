import type { Block } from "@/types/course";

/** Block types that can fulfill checkpoint completion requirements */
export const TRACKABLE_BLOCK_TYPES = new Set<string>([
  "carousel",
  "image-carousel",
  "checkbox-list",
  "audio",
  "video",
  "accordion",
  "tabs",
  "tab",
  "labeled-graphics",
  "labeled-graphic",
  "process",
  "step-flow",
  "sorting-activities",
  "flash-cards-grid",
  "flash-cards-stack",
  "flashcards",
  "knowledge-check",
  "scenario",
  "quiz",
]);

export const DEFAULT_CHECKPOINT_BUTTON_LABEL = "Continue";

/** API / editor completion rule (wire format) */
export type ApiCompletionType = "NONE" | "PREVIOUS" | "ALL";

export type NormalizedCheckpointContent = {
  /** Internal: "none" | "complete-previous" | "complete-all-above" */
  completionType: string;
  /** Alias for completionType used in UI */
  completionRule: string;
  /** Author-facing label; shown on the Continue button. */
  labelText: string;
  hintText: string;
  trackProgress: boolean;
  /**
   * When true (default), completion rules apply to enable the button.
   * When false, the Continue action is not gated (always enabled in preview).
   */
  locked: boolean;
};

/**
 * Maps API completionType (NONE, DIRECT, ALL, or legacy kebab values) to internal form.
 */
export function mapCompletionTypeFromApi(
  raw: unknown
): "none" | "complete-previous" | "complete-all-above" {
  if (raw === null || raw === undefined) return "none";
  const s0 = String(raw).trim();
  if (!s0) return "none";
  const upper = s0.toUpperCase();
  if (upper === "NONE" || upper === "NO") return "none";
  if (upper === "PREVIOUS" || upper === "DIRECT") return "complete-previous";
  if (upper === "ALL") return "complete-all-above";
  const lower = s0.toLowerCase().replace(/_/g, "-");
  if (lower === "none" || lower === "no") return "none";
  if (lower === "complete-previous" || lower === "direct") return "complete-previous";
  if (lower === "complete-all-above" || lower === "all") return "complete-all-above";
  return "none";
}

/**
 * Serializes internal completion type to the API string expected by the backend (NONE / DIRECT / ALL).
 */
export function mapCompletionTypeToApi(internal: string): ApiCompletionType {
  switch (internal) {
    case "complete-previous":
      return "PREVIOUS";
    case "complete-all-above":
      return "ALL";
    case "none":
    default:
      return "NONE";
  }
}

export function normalizeCheckpointContent(raw: any): NormalizedCheckpointContent {
  const fromLabel = typeof raw?.labelText === "string" ? raw.labelText : "";
  const fromLegacy =
    typeof raw?.buttonLabel === "string" ? String(raw.buttonLabel) : "";
  const fromButtonText =
    typeof raw?.buttonText === "string" ? String(raw.buttonText) : "";
  const resolvedLabel =
    fromLabel.trim().length > 0
      ? fromLabel
      : fromLegacy.trim().length > 0
        ? fromLegacy
        : fromButtonText;
  const internalCompletion = mapCompletionTypeFromApi(raw?.completionType || raw?.completionRule);
  const locked =
    typeof raw?.locked === "boolean" ? raw.locked : true;
  return {
    completionType: internalCompletion,
    completionRule: internalCompletion,
    labelText: resolvedLabel,
    hintText: typeof raw?.hintText === "string" ? raw.hintText : "",
    trackProgress: Boolean(raw?.trackProgress),
    locked,
  };
}

/**
 * Content shape for create/update block payloads (aligns with new CHECKPOINT JSON).
 * Keeps labelText + hintText for older round-trips.
 */
export function mapCheckpointContentToApi(content: any) {
  const c = normalizeCheckpointContent(content);
  return {
    buttonText: getCheckpointButtonText(c),
    hintText: c.hintText,
    completionType: mapCompletionTypeToApi(c.completionType),
    locked: c.locked !== false,
  };
}

export function getCheckpointButtonText(c: NormalizedCheckpointContent) {
  return c.labelText || DEFAULT_CHECKPOINT_BUTTON_LABEL;
}

export function getLessonCheckpointStorageKey(lessonId: string) {
  return `cf-lesson-checkpoint-state:${lessonId}`;
}

export function getCourseCheckpointStorageKey(courseId: string) {
  return `cf-course-checkpoint-state:${courseId}`;
}

/** Template "course" preview: single storage scope for the template preview page */
export function getTemplateCourseCheckpointStorageKey(templateId: string) {
  return `cf-template-course-checkpoint-state:${templateId}`;
}

export function getLessonCheckpointAuthoringStorageKey(lessonId: string) {
  return `cf-lesson-checkpoint-authoring:${lessonId}`;
}

export type LessonCheckpointAuthoringDraft = Record<string, { hintText: string }>;

export function readCheckpointAuthoringDraft(
  lessonId: string
): LessonCheckpointAuthoringDraft {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(getLessonCheckpointAuthoringStorageKey(lessonId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: LessonCheckpointAuthoringDraft = {};
    Object.entries(parsed as Record<string, any>).forEach(([blockId, value]) => {
      if (value && typeof value.hintText === "string") {
        out[blockId] = { hintText: value.hintText };
      }
    });
    return out;
  } catch {
    return {};
  }
}

export function writeCheckpointAuthoringDraft(
  lessonId: string,
  draft: LessonCheckpointAuthoringDraft
) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      getLessonCheckpointAuthoringStorageKey(lessonId),
      JSON.stringify(draft)
    );
  } catch {
    // ignore quota / private mode
  }
}

export type LessonCheckpointPersisted = {
  completedBlockIds: string[];
  passedCheckpointIds: string[];
};

export function readCheckpointPersisted(
  key: string
): LessonCheckpointPersisted | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return {
      completedBlockIds: Array.isArray(p?.completedBlockIds) ? p.completedBlockIds.map(String) : [],
      passedCheckpointIds: Array.isArray(p?.passedCheckpointIds) ? p.passedCheckpointIds.map(String) : [],
    };
  } catch {
    return null;
  }
}

export function shouldPersistCheckpointProgress(blocks: Block[]): boolean {
  return blocks.some(
    (b) => b.type === "checkpoint" && normalizeCheckpointContent(b.content).trackProgress
  );
}

export function shouldPersistCheckpointProgressForModules(
  modules: { lessons: { blocks: Block[] }[] }[]
): boolean {
  return modules.some((m) => m.lessons.some((l) => shouldPersistCheckpointProgress(l.blocks)));
}

export function writeCheckpointPersisted(
  key: string,
  data: LessonCheckpointPersisted
) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore quota / private mode
  }
}

export function isTrackableBlockType(type: string): boolean {
  const normalized = String(type || "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
  return TRACKABLE_BLOCK_TYPES.has(normalized);
}

export function isCheckpointButtonEnabled(
  block: Block,
  lessonBlocks: Block[],
  completedBlocks: Set<string>
): boolean {
  if (block.type !== "checkpoint") return true;
  const c = normalizeCheckpointContent(block.content);
  if (c.locked === false) return true;
  const globalIndex = lessonBlocks.findIndex((b) => b.id === block.id);
  if (globalIndex < 0) return false;
  const previous = globalIndex > 0 ? lessonBlocks[globalIndex - 1] : null;
  const trackableAbove = lessonBlocks
    .slice(0, Math.max(globalIndex, 0))
    .filter((b) => isTrackableBlockType(b.type));

  if (c.completionType === "none") return true;
  if (c.completionType === "complete-previous") {
    // If there is no supported actionable block directly above (e.g. it was deleted),
    // there is nothing to gate on, so allow progression.
    if (!previous || !isTrackableBlockType(previous.type)) return true;
    return completedBlocks.has(previous.id);
  }
  if (c.completionType === "complete-all-above") {
    // No supported blocks to track → nothing to wait on; allow progression.
    if (trackableAbove.length === 0) return true;
    return trackableAbove.every((b) => completedBlocks.has(b.id));
  }
  return false;
}
