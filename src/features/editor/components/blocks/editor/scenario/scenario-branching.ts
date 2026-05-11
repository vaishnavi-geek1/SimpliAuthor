import type {
  ScenarioContent,
  ScenarioContentRoot,
  ScenarioNextAction,
} from "./types";
import { defaultAction } from "./scenario-utils";

function sanitizeNextAction(
  na: ScenarioNextAction | undefined,
  opts: {
    deletedSceneId?: string;
    deletedContent?: { sceneId: string; contentId: string };
  },
): ScenarioNextAction {
  const a = na ?? defaultAction();
  if (opts.deletedSceneId && a.targetSceneId === opts.deletedSceneId) {
    return defaultAction();
  }
  if (
    opts.deletedContent &&
    a.targetSceneId === opts.deletedContent.sceneId &&
    a.targetContentId === opts.deletedContent.contentId
  ) {
    return defaultAction();
  }
  return a;
}

function sanitizeContent(
  content: ScenarioContent,
  opts: {
    deletedSceneId?: string;
    deletedContent?: { sceneId: string; contentId: string };
  },
): ScenarioContent {
  if (content.type === "text") {
    return {
      ...content,
      nextAction: sanitizeNextAction(content.nextAction, opts),
    };
  }
  const responses = (content.responses || []).map((r) => ({
    ...r,
    nextAction: sanitizeNextAction(r.nextAction, opts),
  }));
  return { ...content, responses };
}

/** After removing a scene, drop it and reset any branching that pointed at it. */
export function removeSceneAndSanitizeBranches(
  root: ScenarioContentRoot,
  sceneId: string,
): ScenarioContentRoot {
  const opts = { deletedSceneId: sceneId };
  const scenes = root.scenes
    .filter((s) => s.id !== sceneId)
    .map((s, i) => ({
      ...s,
      orderIndex: i + 1,
      contents: s.contents.map((c) => sanitizeContent(c, opts)),
    }));
  return { ...root, scenes };
}

/** After removing a content step, reset branching that targeted that step. */
export function removeContentAndSanitizeBranches(
  root: ScenarioContentRoot,
  sceneId: string,
  contentId: string,
): ScenarioContentRoot {
  const opts = { deletedContent: { sceneId, contentId } };
  return {
    ...root,
    scenes: root.scenes.map((scene) => {
      const contents =
        scene.id === sceneId
          ? scene.contents
              .filter((c) => c.id !== contentId)
              .map((c, idx) => ({ ...c, orderIndex: idx + 1 }))
          : scene.contents;
      return {
        ...scene,
        contents: contents.map((c) => sanitizeContent(c, opts)),
      };
    }),
  };
}
