import type {
  ScenarioContent,
  ScenarioContentRoot,
  ScenarioNextAction,
  ScenarioScene,
} from "./types";
import { normalizeScenario } from "./scenario-utils";

function sceneById(scenes: ScenarioScene[], id: string | null | undefined) {
  if (!id) return undefined;
  return scenes.find((s) => s.id === id);
}

function contentExistsInScene(
  scenes: ScenarioScene[],
  sceneId: string | null | undefined,
  contentId: string | null | undefined,
): boolean {
  const scene = sceneById(scenes, sceneId);
  if (!scene || !contentId) return false;
  return scene.contents.some((c) => c.id === contentId);
}

/**
 * Returns whether a next-action has all required targets for save.
 * NEXT_CONTENT / NEXT_SCENE / END_SCENARIO / TRY_AGAIN need no targets.
 */
export function isNextActionComplete(
  action: ScenarioNextAction | undefined,
  scenes: ScenarioScene[],
): boolean {
  if (!action) return false;
  const { type, targetSceneId, targetContentId } = action;
  switch (type) {
    case "NEXT_CONTENT":
    case "NEXT_SCENE":
    case "END_SCENARIO":
    case "TRY_AGAIN":
      return true;
    case "SPECIFIC_CONTENT":
    case "ANOTHER_SCENE":
      return contentExistsInScene(scenes, targetSceneId, targetContentId);
    default:
      return false;
  }
}

/**
 * Validates normalized scenario content before save.
 * Returns the first human-readable error, or `null` when valid.
 */
export function validateScenarioForSave(raw: unknown): string | null {
  const root: ScenarioContentRoot = normalizeScenario(raw);

  if (!root.scenes.length) {
    return "Add at least one scene before saving.";
  }

  for (const scene of root.scenes) {
    if (!scene.contents.length) {
      return `Scene ${scene.orderIndex} has no steps. Add at least one step before saving.`;
    }

    for (const content of scene.contents) {
      if (content.type === "dialogue") {
        if (!String(content.text || "").trim()) {
          return `Dialogue text is required (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
        }
        const responses = content.responses || [];
        if (responses.length < 1) {
          return `Add at least one response (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
        }
        if (responses.length > 4) {
          return `A dialogue step cannot have more than four responses (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
        }
        for (const r of responses) {
          if (!String(r.text || "").trim()) {
            return `Each response needs visible text (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
          }
          if (!isNextActionComplete(r.nextAction, root.scenes)) {
            return `Choose a valid next step for every response (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
          }
        }
      } else {
        if (!String(content.text || "").trim()) {
          return `Informational text is required (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
        }
        const na = content.nextAction;
        if (!na) {
          return `Choose what happens next for the text step (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
        }
        if (na.type === "TRY_AGAIN") {
          return `Text steps cannot use “Try again” as the next action (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
        }
        if (!isNextActionComplete(na, root.scenes)) {
          return `Choose a valid next step for the text step (scene ${scene.orderIndex}, step ${content.orderIndex}).`;
        }
      }
    }
  }

  return null;
}
