export type ScenarioNextActionType =
  | "NEXT_CONTENT"
  | "SPECIFIC_CONTENT"
  | "ANOTHER_SCENE"
  | "NEXT_SCENE"
  | "END_SCENARIO"
  | "TRY_AGAIN";

export type ScenarioContentType = "dialogue" | "text";
export type PersonaType = "male" | "female";

export interface ScenarioNextAction {
  type: ScenarioNextActionType;
  targetSceneId?: string | null;
  targetContentId?: string | null;
}

export interface ScenarioResponse {
  id: string;
  orderIndex: number;
  text: string;
  expression: string;
  feedback: string;
  description: string;
  nextAction: ScenarioNextAction;
}

export interface ScenarioContent {
  id: string;
  orderIndex: number;
  type: ScenarioContentType;
  heading: string;
  text: string;
  showCharacter: boolean;
  expression: string;
  description: string;
  responses?: ScenarioResponse[];
  nextAction?: ScenarioNextAction;
}

export interface ScenarioScene {
  id: string;
  title: string;
  orderIndex: number;
  persona: PersonaType;
  defaultExpression: string;
  showCharacter: boolean;
  blurBackground: boolean;
  description: string;
  background: { fileId?: string | null; url?: string; altText?: string };
  character: { fileId?: string | null; url?: string; altText?: string };
  contents: ScenarioContent[];
}

export interface ScenarioContentRoot {
  version: number;
  settings: { allowBackNavigation: boolean };
  scenes: ScenarioScene[];
}

