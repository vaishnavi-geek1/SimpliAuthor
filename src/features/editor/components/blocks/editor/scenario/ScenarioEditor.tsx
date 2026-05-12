"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";

import { BlockEditorProps } from "../registry";
import {
  defaultContent,
  defaultResponse,
  defaultScene,
  normalizeScenario,
} from "./scenario-utils";
import {
  ScenarioContent,
  ScenarioContentRoot,
  ScenarioContentType,
  ScenarioResponse,
  ScenarioScene,
} from "./types";

import ScenarioSidebar from "./ScenarioSidebar";
import SceneEditor from "./SceneEditor";
import ContentEditor from "./ContentEditor";
import CourseMediaModal from "./CourseMediaModal";
import { DeleteConfirmationModal } from "../../common/DeleteConfirmationModal";
import { ScenarioCharacterAsset, poseKeyFromCharacterSlug } from "./scenario-assets";
import {
  removeContentAndSanitizeBranches,
  removeSceneAndSanitizeBranches,
} from "./scenario-branching";

/**
 * Scenario authoring shell.
 *
 * This component is intentionally thin — all UI is composed from focused, API-ready
 * subcomponents in `./scenario/*` so screens can be reused by other tooling later.
 *
 * Business logic (state, dnd, scenario tree mutations) lives here and is unchanged
 * from the previous implementation.
 */
export default function ScenarioEditor({ block, onBlockUpdate }: BlockEditorProps) {
  const scenario = useMemo(() => normalizeScenario(block.content), [block.content]);

  const [selectedSceneId, setSelectedSceneId] = useState<string>(scenario.scenes[0]?.id);
  const [selectedContentId, setSelectedContentId] = useState<string>(
    scenario.scenes[0]?.contents[0]?.id,
  );
  const [selectedMode, setSelectedMode] = useState<"scene" | "content">("scene");
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(scenario.scenes.map((s) => [s.id, true])),
  );

  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaTab, setMediaTab] = useState<"ai" | "upload" | "library" | "sources">("ai");
  const [pendingSceneDeleteId, setPendingSceneDeleteId] = useState<string | null>(null);
  const [pendingContentDelete, setPendingContentDelete] = useState<{
    sceneId: string;
    contentId: string;
  } | null>(null);

  /* keep selection consistent if scenes / contents are mutated externally */
  useEffect(() => {
    const scene =
      scenario.scenes.find((s) => s.id === selectedSceneId) || scenario.scenes[0];
    if (!scene) return;
    if (!selectedSceneId || !scenario.scenes.some((s) => s.id === selectedSceneId)) {
      setSelectedSceneId(scene.id);
    }
    if (!selectedContentId || !scene.contents.some((c) => c.id === selectedContentId)) {
      setSelectedContentId(scene.contents[0]?.id ?? "");
    }
    setExpanded((prev) => {
      const next = { ...prev };
      let changed = false;
      scenario.scenes.forEach((s) => {
        if (next[s.id] === undefined) {
          next[s.id] = true;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [scenario, selectedSceneId, selectedContentId]);

  const selectedScene =
    scenario.scenes.find((s) => s.id === selectedSceneId) || scenario.scenes[0];
  const selectedContent =
    selectedScene?.contents.find((c) => c.id === selectedContentId) ||
    selectedScene?.contents[0];

  /* -------------------------- mutators -------------------------- */

  /**
   * Ref to the latest scenario state. We can't rely on the `scenario` from
   * closure inside `updateScenario` because callers occasionally fire two
   * updates back-to-back in the same render (e.g. "Go to → New content"
   * creates a step and then wires the nextAction to it). Using the previous
   * render's snapshot causes the second update to overwrite the first.
   *
   * The ref is refreshed eagerly inside `updateScenario` so the *next* call
   * in the same tick sees the merged state.
   */
  const scenarioRef = useRef(scenario);
  useEffect(() => {
    scenarioRef.current = scenario;
  }, [scenario]);

  const updateScenario = (
    updater: (current: ScenarioContentRoot) => ScenarioContentRoot,
  ) => {
    const next = updater(scenarioRef.current);
    scenarioRef.current = next;
    onBlockUpdate({ ...block, content: next });
  };

  const updateScene = (patch: Partial<ScenarioScene>) => {
    if (!selectedScene) return;
    updateScenario((curr) => ({
      ...curr,
      scenes: curr.scenes.map((s) =>
        s.id === selectedScene.id ? { ...s, ...patch } : s,
      ),
    }));
  };

  const updateContent = (patch: Partial<ScenarioContent>) => {
    if (!selectedScene || !selectedContent) return;
    updateScenario((curr) => ({
      ...curr,
      scenes: curr.scenes.map((s) =>
        s.id !== selectedScene.id
          ? s
          : {
              ...s,
              contents: s.contents.map((c) =>
                c.id === selectedContent.id ? { ...c, ...patch } : c,
              ),
            },
      ),
    }));
  };

  const responseUpdate = (responseId: string, patch: Partial<ScenarioResponse>) => {
    if (!selectedScene || !selectedContent || selectedContent.type !== "dialogue") return;
    updateContent({
      responses: (selectedContent.responses || []).map((r) =>
        r.id === responseId ? { ...r, ...patch } : r,
      ),
    });
  };

  /* -------------------------- structural ops -------------------------- */

  const addScene = () =>
    updateScenario((curr) => {
      const next = defaultScene(curr.scenes.length + 1);
      setSelectedSceneId(next.id);
      setSelectedContentId(next.contents[0]?.id);
      setSelectedMode("scene");
      setExpanded((prev) => ({ ...prev, [next.id]: true }));
      return { ...curr, scenes: [...curr.scenes, next] };
    });

  const addContent = () => {
    if (!selectedScene) return;
    updateScenario((curr) => {
      const sceneIdx = curr.scenes.findIndex((s) => s.id === selectedScene.id);
      if (sceneIdx < 0) return curr;
      const newContent = defaultContent(curr.scenes[sceneIdx].contents.length + 1, "dialogue");
      const scenes = [...curr.scenes];
      scenes[sceneIdx] = {
        ...scenes[sceneIdx],
        contents: [...scenes[sceneIdx].contents, newContent],
      };
      setSelectedContentId(newContent.id);
      setSelectedMode("content");
      return { ...curr, scenes };
    });
  };

  /**
   * Inline "New content" creator used by the navigation popover.
   * Appends the step to the chosen scene and returns its id so the caller
   * can immediately wire its `nextAction` to point at the new step.
   */
  const createContentInScene = (draft: {
    type: ScenarioContentType;
    heading: string;
    text: string;
    sceneId: string;
  }): string | null => {
    const targetScene = scenario.scenes.find((s) => s.id === draft.sceneId);
    if (!targetScene) return null;
    const orderIndex = targetScene.contents.length + 1;
    const base = defaultContent(orderIndex, draft.type);
    const created: ScenarioContent = {
      ...base,
      heading: draft.heading,
      text: draft.text,
    };
    updateScenario((curr) => ({
      ...curr,
      scenes: curr.scenes.map((s) =>
        s.id !== draft.sceneId ? s : { ...s, contents: [...s.contents, created] },
      ),
    }));
    return created.id;
  };

  const requestDeleteScene = (sceneId: string) => {
    if (scenario.scenes.length <= 1) return;
    setPendingSceneDeleteId(sceneId);
  };

  const confirmDeleteScene = () => {
    if (!pendingSceneDeleteId) return;
    updateScenario((curr) => removeSceneAndSanitizeBranches(curr, pendingSceneDeleteId));
    setPendingSceneDeleteId(null);
  };

  const requestDeleteContent = (sceneId: string, contentId: string) => {
    const scene = scenario.scenes.find((s) => s.id === sceneId);
    if (!scene || scene.contents.length <= 1) return;
    setPendingContentDelete({ sceneId, contentId });
  };

  const confirmDeleteContent = () => {
    if (!pendingContentDelete) return;
    const { sceneId, contentId } = pendingContentDelete;
    updateScenario((curr) => removeContentAndSanitizeBranches(curr, sceneId, contentId));
    setPendingContentDelete(null);
  };

  const duplicateContent = (sceneId: string, contentId: string) =>
    updateScenario((curr) => {
      const sceneIdx = curr.scenes.findIndex((s) => s.id === sceneId);
      if (sceneIdx < 0) return curr;
      const contents = curr.scenes[sceneIdx].contents;
      const sourceIdx = contents.findIndex((c) => c.id === contentId);
      if (sourceIdx < 0) return curr;
      const source = contents[sourceIdx];
      const cloneId = `content_${crypto.randomUUID()}`;
      const cloned: ScenarioContent = {
        ...source,
        id: cloneId,
        responses: source.responses?.map((r) => ({
          ...r,
          id: `res_${crypto.randomUUID()}`,
        })),
      };
      const nextContents = [
        ...contents.slice(0, sourceIdx + 1),
        cloned,
        ...contents.slice(sourceIdx + 1),
      ].map((c, i) => ({ ...c, orderIndex: i + 1 }));
      const scenes = [...curr.scenes];
      scenes[sceneIdx] = { ...scenes[sceneIdx], contents: nextContents };
      setSelectedSceneId(sceneId);
      setSelectedContentId(cloneId);
      setSelectedMode("content");
      return { ...curr, scenes };
    });

  const applyCharacterToScene = (
    targetSceneId: string,
    character: ScenarioCharacterAsset,
  ) =>
    updateScenario((curr) => ({
      ...curr,
      scenes: curr.scenes.map((s) =>
        s.id !== targetSceneId
          ? s
          : {
              ...s,
              persona: character.gender.toLowerCase() as "male" | "female",
              character: {
                ...(s.character || { fileId: null, url: "", altText: "" }),
                url: character.image,
                altText: character.name,
              },
              showCharacter: true,
            },
      ),
    }));

  /**
   * Decide if a step/response-level character pick should also rewrite the
   * scene-level character (gender baseline + URL).
   *
   * Yes, when:
   *   - the scene has no character chosen yet (first pick establishes the baseline), or
   *   - the picked gender differs from the scene's current gender (user actually
   *     switched the actor).
   *
   * Otherwise we leave `scene.character` untouched so that picking a different
   * pose on one response/step does NOT leak into others that resolve to the
   * scene baseline (e.g. responses with the default "neutral" expression).
   */
  const shouldRewriteSceneCharacter = (
    scene: ScenarioScene,
    character: ScenarioCharacterAsset,
  ) => {
    const sceneGender = (scene.persona || "").toLowerCase();
    const pickedGender = character.gender.toLowerCase();
    return !scene.character?.url || sceneGender !== pickedGender;
  };

  const mergedSceneAfterCharacterPick = (
    scene: ScenarioScene,
    character: ScenarioCharacterAsset,
  ): Pick<ScenarioScene, "persona" | "character" | "showCharacter"> | null =>
    shouldRewriteSceneCharacter(scene, character)
      ? {
          persona: character.gender.toLowerCase() as "male" | "female",
          character: {
            ...(scene.character || { fileId: null, url: "", altText: "" }),
            url: character.image,
            altText: character.name,
          },
          showCharacter: true,
        }
      : { persona: scene.persona, character: scene.character, showCharacter: true };

  /**
   * Picker on a step's Character tab / Text section.
   * Atomically:
   *   1. tags the current step's `expression` with the chosen pose so the
   *      preview/pill can render that pose just for this step.
   *   2. updates the scene character only when actually needed (see
   *      `shouldRewriteSceneCharacter`).
   *
   * Doing all of this in a single `updateScenario` call avoids the closure
   * race where two consecutive updates would overwrite each other.
   */
  const applyCharacterToCurrentStep = (character: ScenarioCharacterAsset) => {
    if (!selectedScene || !selectedContent) return;
    const pose = poseKeyFromCharacterSlug(character.slug);
    updateScenario((curr) => ({
      ...curr,
      scenes: curr.scenes.map((s) =>
        s.id !== selectedScene.id
          ? s
          : {
              ...s,
              ...mergedSceneAfterCharacterPick(s, character),
              contents: s.contents.map((c) =>
                c.id !== selectedContent.id || !pose ? c : { ...c, expression: pose },
              ),
            },
      ),
    }));
  };

  /**
   * Same as `applyCharacterToCurrentStep` but the expression is written onto
   * a specific response inside the current dialogue step.
   */
  const applyCharacterToResponse = (
    responseId: string,
    character: ScenarioCharacterAsset,
  ) => {
    if (!selectedScene || !selectedContent) return;
    const pose = poseKeyFromCharacterSlug(character.slug);
    updateScenario((curr) => ({
      ...curr,
      scenes: curr.scenes.map((s) =>
        s.id !== selectedScene.id
          ? s
          : {
              ...s,
              ...mergedSceneAfterCharacterPick(s, character),
              contents: s.contents.map((c) => {
                if (c.id !== selectedContent.id || c.type !== "dialogue" || !c.responses) {
                  return c;
                }
                return {
                  ...c,
                  responses: c.responses.map((r) =>
                    r.id === responseId && pose ? { ...r, expression: pose } : r,
                  ),
                };
              }),
            },
      ),
    }));
  };

  /* -------------------------- DnD handlers -------------------------- */

  const handleSceneSort = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;
    updateScenario((curr) => {
      const oldIndex = curr.scenes.findIndex((s) => s.id === event.active.id);
      const newIndex = curr.scenes.findIndex((s) => s.id === event.over?.id);
      const moved = arrayMove(curr.scenes, oldIndex, newIndex).map((s, i) => ({
        ...s,
        orderIndex: i + 1,
        title: s.title || `Scene ${i + 1}`,
      }));
      return { ...curr, scenes: moved };
    });
  };

  const handleContentSort = (sceneId: string, event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;
    updateScenario((curr) => {
      const sceneIdx = curr.scenes.findIndex((s) => s.id === sceneId);
      if (sceneIdx < 0) return curr;
      const contents = curr.scenes[sceneIdx].contents;
      const activeIn = contents.some((c) => c.id === event.active.id);
      const overIn = contents.some((c) => c.id === event.over?.id);
      if (!activeIn || !overIn) return curr;
      const oldIndex = contents.findIndex((c) => c.id === event.active.id);
      const newIndex = contents.findIndex((c) => c.id === event.over?.id);
      if (oldIndex < 0 || newIndex < 0) return curr;
      const moved = arrayMove(contents, oldIndex, newIndex).map((c, i) => ({
        ...c,
        orderIndex: i + 1,
      }));
      const scenes = [...curr.scenes];
      scenes[sceneIdx] = { ...scenes[sceneIdx], contents: moved };
      return { ...curr, scenes };
    });
  };

  /* -------------------------- selection -------------------------- */

  const onSelectScene = (sceneId: string) => {
    const scene = scenario.scenes.find((s) => s.id === sceneId);
    setSelectedSceneId(sceneId);
    setSelectedContentId(scene?.contents[0]?.id ?? "");
    setSelectedMode("scene");
  };

  const onSelectContent = (sceneId: string, contentId: string) => {
    setSelectedSceneId(sceneId);
    setSelectedContentId(contentId);
    setSelectedMode("content");
  };

  /* -------------------------- render -------------------------- */

  return (
    <div className="-mx-3 -mt-2 flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(260px,34%)_minmax(0,1fr)] overflow-hidden">
        <div className="min-h-0 border-r border-[#e2e2e2]">
          <ScenarioSidebar
            scenes={scenario.scenes}
            activeSceneId={selectedScene?.id ?? null}
            activeContentId={selectedContent?.id ?? null}
            selectedMode={selectedMode}
            expanded={expanded}
            onToggleExpand={(sceneId) =>
              setExpanded((prev) => ({ ...prev, [sceneId]: !(prev[sceneId] ?? true) }))
            }
            onSelectScene={onSelectScene}
            onSelectContent={onSelectContent}
            onAddScene={addScene}
            onAddContent={addContent}
            onDeleteScene={requestDeleteScene}
            onDeleteContent={requestDeleteContent}
            onDuplicateContent={duplicateContent}
            onReorderScenes={handleSceneSort}
            onReorderContents={handleContentSort}
          />
        </div>

        <main className="min-h-0 overflow-y-auto">
          {selectedScene && selectedContent && (
            <div className="w-full">
              {selectedMode === "scene" ? (
                <SceneEditor
                  scene={selectedScene}
                  onUpdateScene={updateScene}
                  onOpenMedia={(tab) => {
                    setMediaTab(tab);
                    setMediaOpen(true);
                  }}
                  onSelectCharacter={(character) =>
                    applyCharacterToScene(selectedScene.id, character)
                  }
                />
              ) : (
                <ContentEditor
                  scene={selectedScene}
                  content={selectedContent}
                  scenes={scenario.scenes}
                  onUpdateContent={updateContent}
                  onResponseUpdate={responseUpdate}
                  onSelectCharacter={applyCharacterToCurrentStep}
                  onSelectCharacterForResponse={applyCharacterToResponse}
                  onCreateContent={createContentInScene}
                />
              )}
            </div>
          )}
        </main>
      </div>

      <CourseMediaModal
        open={mediaOpen}
        initialTab={mediaTab}
        onOpenChange={setMediaOpen}
        onSelectImage={({ url, fileId }) => {
          updateScene({
            background: {
              ...(selectedScene?.background || {}),
              url,
              fileId: fileId ?? selectedScene?.background?.fileId ?? null,
            },
          });
        }}
      />

      <DeleteConfirmationModal
        open={pendingSceneDeleteId !== null}
        onOpenChange={(open) => {
          if (!open) setPendingSceneDeleteId(null);
        }}
        onConfirm={confirmDeleteScene}
        title="Delete scene?"
        description="This will remove the scene and all of its steps. Branching that pointed here will be reset to the default next step."
        itemType="scene"
      />

      <DeleteConfirmationModal
        open={pendingContentDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingContentDelete(null);
        }}
        onConfirm={confirmDeleteContent}
        title="Delete step?"
        description="This will remove this step from the scene. Branching that pointed here will be reset to the default next step."
        itemType="step"
      />
    </div>
  );
}
