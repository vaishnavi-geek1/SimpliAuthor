/**
 * Wire-format types for the Scenarios block API payload.
 *
 * Shape mirrors the server's `interactive / scenario` response:
 *   {
 *     id, type: "interactive", family: "interactive-fullscreen", variant: "scenario",
 *     settings, items: ScenarioApiScene[]
 *   }
 *
 * These types are used ONLY at the API boundary. Inside the editor we keep using
 * `ScenarioContentRoot` (see `../types.ts`).
 */

export type ScenarioApiSlideGoTo = "next" | "slide" | "end";

export type ScenarioApiResponseAction = "continue" | "tryAgain";

export type ScenarioApiSlideType = "text" | "dialogue";

export type ScenarioApiBackgroundSource = "DEFAULT" | "UPLOAD" | "LIBRARY";

export interface ScenarioApiSlideRef {
  scene: string;
  slide: string;
}

export interface ScenarioApiPoseFilter {
  name: string;
  value: string;
}

export interface ScenarioApiCharacterPose {
  id: string;
  key: string;
  src: string;
  filters: ScenarioApiPoseFilter[];
  thumbnail: string;
  thumbnailKey?: string;
}

export interface ScenarioApiCharacter {
  id: string;
  src: string;
  name: string;
  poses: Record<string, ScenarioApiCharacterPose>;
}

export interface ScenarioApiBackgroundImage {
  key: string;
  src: string;
  type: "image";
  thumbnail: string;
  dimensions: { originalWidth: number; originalHeight: number };
  originalUrl: string;
  sourcedFrom: ScenarioApiBackgroundSource;
}

export interface ScenarioApiBackground {
  media: { image: ScenarioApiBackgroundImage };
}

export interface ScenarioApiResponse {
  id: string;
  goTo: ScenarioApiSlideGoTo;
  action: ScenarioApiResponseAction;
  emotion: string;
  feedback: string | null;
  nextSlide: ScenarioApiSlideRef | null;
  description: string;
}

export interface ScenarioApiSlide {
  id: string;
  goTo: ScenarioApiSlideGoTo;
  type: ScenarioApiSlideType;
  title: string | null;
  emotion: string;
  nextSlide: ScenarioApiSlideRef | null;
  responses: ScenarioApiResponse[];
  description: string;
  hasCharacter: boolean;
  alt?: string;
}

export interface ScenarioApiScene {
  id: string;
  title: string;
  slides: ScenarioApiSlide[];
  character: ScenarioApiCharacter;
  background: ScenarioApiBackground;
  blurBackground: boolean;
  slidesHaveCharacterByDefault: boolean;
  isNewlyInserted?: boolean;
}

export interface ScenarioApiSettings {
  mediaWidth: string;
  paddingTop: number;
  zoomOnClick: boolean;
  quotesInline: boolean;
  paddingBottom: number;
  paddingLinked: boolean;
  backgroundColor: string;
  markerColorContrast: string;
  snippetColorContrast: string;
  preventDuplicateIdGeneration: boolean;
}

/**
 * The full Scenarios block payload as stored/returned by the API
 * (a single block's `content` value).
 */
export interface ScenarioApiPayload {
  id: string;
  type: "interactive";
  family: "interactive-fullscreen";
  variant: "scenario";
  settings: ScenarioApiSettings;
  items: ScenarioApiScene[];
  createdAt?: string;
  updatedAt?: string;
  globalBlockId?: string;
}

/**
 * Outer envelope `{ items: ScenarioApiPayload[] }` sometimes returned when
 * the server bundles a list of interactive blocks together.
 */
export interface ScenarioApiPayloadEnvelope {
  items: ScenarioApiPayload[];
}
