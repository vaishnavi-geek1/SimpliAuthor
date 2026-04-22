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
  "labeled-graphics",
  "process",
  "sorting-activities",
  "flash-cards-grid",
  "flash-cards-stack",
  "flashcards",
  "knowledge-check",
  "scenario",
  "quiz",
  "quiz-single-choice",
  "quiz-multiple-choice",
  "quiz-true-false",
  "quiz-fill-in-the-blanks",
  "quiz-drag-and-drop",
]);

export const DEFAULT_CHECKPOINT_BUTTON_LABEL = "Continue";

export type NormalizedCheckpointContent = {
  completionType: string;
  /** Author-facing label; shown on the Continue button. */
  labelText: string;
  hintText: string;
  trackProgress: boolean;
};

export function normalizeCheckpointContent(raw: any): NormalizedCheckpointContent {
  const fromLabel = typeof raw?.labelText === "string" ? raw.labelText.trim() : "";
  const fromLegacy =
    typeof raw?.buttonLabel === "string" ? String(raw.buttonLabel).trim() : "";
  return {
    completionType: String(raw?.completionType || "none"),
    labelText: fromLabel || fromLegacy,
    hintText: typeof raw?.hintText === "string" ? raw.hintText : "",
    trackProgress: Boolean(raw?.trackProgress),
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
  const globalIndex = lessonBlocks.findIndex((b) => b.id === block.id);
  if (globalIndex < 0) return false;
  const previous = globalIndex > 0 ? lessonBlocks[globalIndex - 1] : null;
  const trackableAbove = lessonBlocks
    .slice(0, Math.max(globalIndex, 0))
    .filter((b) => isTrackableBlockType(b.type));

  if (c.completionType === "none") return true;
  if (c.completionType === "complete-previous") {
    return Boolean(
      previous && isTrackableBlockType(previous.type) && completedBlocks.has(previous.id)
    );
  }
  if (c.completionType === "complete-all-above") {
    if (trackableAbove.length === 0) return false;
    return trackableAbove.every((b) => completedBlocks.has(b.id));
  }
  return false;
}
