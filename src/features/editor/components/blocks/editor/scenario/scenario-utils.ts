import { ScenarioContent, ScenarioContentRoot, ScenarioContentType, ScenarioNextAction, ScenarioNextActionType, ScenarioResponse, ScenarioScene } from "./types";

export const actionOptions: { value: ScenarioNextActionType; label: string }[] = [
  { value: "NEXT_CONTENT", label: "Next Content" },
  { value: "SPECIFIC_CONTENT", label: "Specific Content" },
  { value: "ANOTHER_SCENE", label: "Another Scene" },
  { value: "NEXT_SCENE", label: "Next Scene" },
  { value: "END_SCENARIO", label: "End Scenario" },
  { value: "TRY_AGAIN", label: "Try Again" },
];

export const expressionOptions = ["neutral", "happy", "serious", "confused", "sad", "excited"];
const genId = (prefix: string) => `${prefix}_${crypto.randomUUID()}`;
export const defaultAction = (): ScenarioNextAction => ({ type: "NEXT_CONTENT", targetSceneId: null, targetContentId: null });

export const defaultResponse = (orderIndex: number): ScenarioResponse => ({
  id: genId("res"),
  orderIndex,
  text: "",
  expression: "neutral",
  feedback: "",
  description: "",
  nextAction: defaultAction(),
});

export const defaultContent = (orderIndex: number, type: ScenarioContentType = "dialogue"): ScenarioContent => ({
  id: genId("content"),
  orderIndex,
  type,
  heading: "",
  text: "",
  showCharacter: true,
  expression: "neutral",
  description: "",
  responses: type === "dialogue" ? [defaultResponse(1)] : undefined,
  nextAction: type === "text" ? defaultAction() : undefined,
});

export const defaultScene = (orderIndex: number): ScenarioScene => ({
  id: genId("scene"),
  title: `Scene ${orderIndex}`,
  orderIndex,
  persona: "female",
  defaultExpression: "neutral",
  showCharacter: true,
  blurBackground: false,
  description: "",
  background: { fileId: null, url: "", altText: "" },
  character: { fileId: null, url: "", altText: "" },
  contents: [defaultContent(1, "dialogue")],
});

export const normalizeScenario = (value: any): ScenarioContentRoot => {
  const rawScenes = Array.isArray(value?.scenes) ? value.scenes : [];
  const scenes = rawScenes.map((scene: any, sIdx: number): ScenarioScene => {
    const contentsRaw = Array.isArray(scene?.contents) ? scene.contents : [];
    const contents = contentsRaw.map((content: any, cIdx: number): ScenarioContent => {
      const type: ScenarioContentType = content?.type === "text" ? "text" : "dialogue";
      const responsesRaw = Array.isArray(content?.responses) ? content.responses : [];
      const responses = responsesRaw.map((res: any, rIdx: number): ScenarioResponse => ({
        id: String(res?.id || genId("res")),
        orderIndex: Number(res?.orderIndex ?? rIdx + 1),
        text: String(res?.text || ""),
        expression: String(res?.expression || "neutral"),
        feedback: String(res?.feedback || ""),
        description: String(res?.description || ""),
        nextAction: {
          type: (res?.nextAction?.type || "NEXT_CONTENT") as ScenarioNextActionType,
          targetSceneId: res?.nextAction?.targetSceneId ?? null,
          targetContentId: res?.nextAction?.targetContentId ?? null,
        },
      }));
      return {
        id: String(content?.id || genId("content")),
        orderIndex: Number(content?.orderIndex ?? cIdx + 1),
        type,
        heading: String(content?.heading || ""),
        text: String(content?.text || ""),
        showCharacter: content?.showCharacter !== false,
        expression: String(content?.expression || "neutral"),
        description: String(content?.description || ""),
        responses: type === "dialogue" ? (responses.length ? responses : [defaultResponse(1)]) : undefined,
        nextAction: type === "text"
          ? {
            type: (content?.nextAction?.type || "NEXT_CONTENT") as ScenarioNextActionType,
            targetSceneId: content?.nextAction?.targetSceneId ?? null,
            targetContentId: content?.nextAction?.targetContentId ?? null,
          }
          : undefined,
      };
    });
    return {
      id: String(scene?.id || genId("scene")),
      title: String(scene?.title || `Scene ${sIdx + 1}`),
      orderIndex: Number(scene?.orderIndex ?? sIdx + 1),
      persona: scene?.persona === "male" ? "male" : "female",
      defaultExpression: String(scene?.defaultExpression || "neutral"),
      showCharacter: scene?.showCharacter !== false,
      blurBackground: Boolean(scene?.blurBackground),
      description: String(scene?.description || ""),
      background: {
        fileId: scene?.background?.fileId ?? null,
        url: scene?.background?.url || "",
        altText: scene?.background?.altText || "",
      },
      character: {
        fileId: scene?.character?.fileId ?? null,
        url: scene?.character?.url || "",
        altText: scene?.character?.altText || "",
      },
      contents: contents.length ? contents : [defaultContent(1, "dialogue")],
    };
  });
  return {
    version: Number(value?.version || 1),
    settings: { allowBackNavigation: value?.settings?.allowBackNavigation !== false },
    scenes: scenes.length ? scenes : [defaultScene(1)],
  };
};

