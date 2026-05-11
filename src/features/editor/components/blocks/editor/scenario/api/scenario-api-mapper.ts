import { CHARACTER_REGISTRY } from "../scenario-assets";
import type {
  ScenarioContent,
  ScenarioContentRoot,
  ScenarioNextAction,
  ScenarioResponse,
  ScenarioScene,
} from "../types";
import type {
  ScenarioApiCharacter,
  ScenarioApiCharacterPose,
  ScenarioApiPayload,
  ScenarioApiPayloadEnvelope,
  ScenarioApiResponse,
  ScenarioApiScene,
  ScenarioApiSettings,
  ScenarioApiSlide,
} from "./scenario-api-types";

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const DEFAULT_API_SETTINGS: ScenarioApiSettings = {
  mediaWidth: "1",
  paddingTop: 3,
  zoomOnClick: true,
  quotesInline: false,
  paddingBottom: 3,
  paddingLinked: true,
  backgroundColor: "#ffffff",
  markerColorContrast: "AUTO",
  snippetColorContrast: "AUTO",
  preventDuplicateIdGeneration: true,
};

const DEFAULT_BACKGROUND_KEY = "assets/rise/assets/block-defaults/backgrounds/hotel.jpg";
const DEFAULT_BACKGROUND_THUMB =
  "https://cdn.articulate.com/assets/rise/assets/block-defaults/backgrounds/hotel_thumb.jpg";

/* ------------------------------------------------------------------ */
/* Type guards                                                         */
/* ------------------------------------------------------------------ */

/**
 * Returns true if `value` is a Scenarios block API payload
 * (single block, `type: "interactive" / variant: "scenario"`).
 */
export function isScenarioApiPayload(value: unknown): value is ScenarioApiPayload {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  return (
    v.type === "interactive" &&
    v.variant === "scenario" &&
    v.family === "interactive-fullscreen" &&
    Array.isArray(v.items)
  );
}

/**
 * Returns true if `value` is the outer `{ items: [...] }` envelope
 * containing one or more Scenarios block payloads.
 */
export function isScenarioApiPayloadEnvelope(value: unknown): value is ScenarioApiPayloadEnvelope {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const items = (value as Record<string, unknown>).items;
  return Array.isArray(items) && items.length > 0 && items.every(isScenarioApiPayload);
}

/**
 * Accepts either the bare payload or the `{ items: [...] }` envelope and
 * returns the first Scenarios block payload found, or `null` if none.
 */
export function extractScenarioApiPayload(value: unknown): ScenarioApiPayload | null {
  if (isScenarioApiPayload(value)) return value;
  if (isScenarioApiPayloadEnvelope(value)) return value.items[0] ?? null;
  return null;
}

/* ------------------------------------------------------------------ */
/* Rich-text helpers (HTML <-> plain text)                             */
/* ------------------------------------------------------------------ */

function htmlToPlain(html: string | null | undefined): string {
  const raw = html ?? "";
  if (!raw.trim()) return "";
  return raw
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function plainToHtml(text: string | null | undefined): string {
  const raw = (text ?? "").trim();
  if (!raw) return "<p></p>";
  if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
  const escaped = raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .replace(/\r\n/g, "\n")
    .split(/\n\n+/)
    .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

/* ------------------------------------------------------------------ */
/* Character / pose helpers                                            */
/* ------------------------------------------------------------------ */

function basename(url: string): string {
  if (!url) return "";
  const parts = url.split(/[/\\]/);
  return parts[parts.length - 1] || url;
}

function poseKeyFromSlug(slug: string): string {
  return slug.replace(/^male-|^female-/, "").replace(/-/g, "");
}

function inferPersonaFromApiCharacter(char: ScenarioApiCharacter | undefined): "male" | "female" {
  if (!char) return "female";
  const id = (char.id || "").toLowerCase();
  const name = (char.name || "").toLowerCase();
  if (/wom|female|photo-w/.test(id) || /\bms\b/.test(name) || name.includes("woman")) return "female";
  if (/photo-m(?!w)|\bmale\b|^male-/.test(id) || /\bmr\b/.test(name)) return "male";
  return "female";
}

function buildPosesForPersona(persona: "male" | "female"): Record<string, ScenarioApiCharacterPose> {
  const gender = persona === "male" ? "Male" : "Female";
  const poses: Record<string, ScenarioApiCharacterPose> = {};
  for (const asset of CHARACTER_REGISTRY) {
    if (asset.gender !== gender) continue;
    const key = poseKeyFromSlug(asset.slug);
    poses[key] = {
      id: asset.id,
      key: asset.image,
      src: basename(asset.image),
      filters: [{ name: "rise_emotion", value: key }],
      thumbnail: asset.image,
    };
  }
  return poses;
}

/* ------------------------------------------------------------------ */
/* Branching helpers                                                   */
/* ------------------------------------------------------------------ */

function sortedScenes(scenes: ScenarioScene[]): ScenarioScene[] {
  return [...scenes].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
}

function findNextScene(scenes: ScenarioScene[], currentId: string): ScenarioScene | undefined {
  const ordered = sortedScenes(scenes);
  const idx = ordered.findIndex((s) => s.id === currentId);
  if (idx < 0 || idx >= ordered.length - 1) return undefined;
  return ordered[idx + 1];
}

function firstContentId(scene: ScenarioScene | undefined): string | null {
  if (!scene?.contents?.length) return null;
  const ordered = [...scene.contents].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  return ordered[0]?.id ?? null;
}

function resolveSlideRef(
  na: ScenarioNextAction,
  currentSceneId: string,
  scenes: ScenarioScene[],
): { scene: string; slide: string } | null {
  const sceneId = na.targetSceneId || currentSceneId;
  const scene = scenes.find((s) => s.id === sceneId);
  const slideId = na.targetContentId || firstContentId(scene || undefined);
  if (!slideId) return null;
  return { scene: sceneId, slide: slideId };
}

function nextActionToSlideBranch(
  na: ScenarioNextAction,
  currentSceneId: string,
  scenes: ScenarioScene[],
): Pick<ScenarioApiSlide, "goTo" | "nextSlide"> {
  if (na.type === "END_SCENARIO") return { goTo: "end", nextSlide: null };
  if (na.type === "SPECIFIC_CONTENT" || na.type === "ANOTHER_SCENE") {
    const ref = resolveSlideRef(na, currentSceneId, scenes);
    return ref ? { goTo: "slide", nextSlide: ref } : { goTo: "next", nextSlide: null };
  }
  if (na.type === "NEXT_SCENE") {
    const next = findNextScene(scenes, currentSceneId);
    const first = firstContentId(next);
    if (next && first) return { goTo: "slide", nextSlide: { scene: next.id, slide: first } };
    return { goTo: "end", nextSlide: null };
  }
  return { goTo: "next", nextSlide: null };
}

function nextActionToResponseBranch(
  na: ScenarioNextAction,
  currentSceneId: string,
  scenes: ScenarioScene[],
): Pick<ScenarioApiResponse, "goTo" | "action" | "nextSlide"> {
  if (na.type === "TRY_AGAIN") return { goTo: "next", action: "tryAgain", nextSlide: null };
  if (na.type === "END_SCENARIO") return { goTo: "next", action: "continue", nextSlide: null };
  if (na.type === "SPECIFIC_CONTENT" || na.type === "ANOTHER_SCENE") {
    const ref = resolveSlideRef(na, currentSceneId, scenes);
    return ref
      ? { goTo: "slide", action: "continue", nextSlide: ref }
      : { goTo: "next", action: "continue", nextSlide: null };
  }
  if (na.type === "NEXT_SCENE") {
    const next = findNextScene(scenes, currentSceneId);
    const first = firstContentId(next);
    if (next && first) return { goTo: "slide", action: "continue", nextSlide: { scene: next.id, slide: first } };
    return { goTo: "next", action: "continue", nextSlide: null };
  }
  return { goTo: "next", action: "continue", nextSlide: null };
}

function slideBranchToNextAction(
  slide: Pick<ScenarioApiSlide, "goTo" | "nextSlide">,
): ScenarioNextAction {
  if (slide.goTo === "end") return { type: "END_SCENARIO", targetSceneId: null, targetContentId: null };
  if (slide.goTo === "slide" && slide.nextSlide?.scene && slide.nextSlide?.slide) {
    return {
      type: "SPECIFIC_CONTENT",
      targetSceneId: slide.nextSlide.scene,
      targetContentId: slide.nextSlide.slide,
    };
  }
  return { type: "NEXT_CONTENT", targetSceneId: null, targetContentId: null };
}

function responseBranchToNextAction(
  r: Pick<ScenarioApiResponse, "goTo" | "nextSlide" | "action">,
  currentSceneId: string,
): ScenarioNextAction {
  if (r.action === "tryAgain") return { type: "TRY_AGAIN", targetSceneId: null, targetContentId: null };
  if (r.goTo === "end") return { type: "END_SCENARIO", targetSceneId: null, targetContentId: null };
  if (r.goTo === "slide" && r.nextSlide?.scene && r.nextSlide?.slide) {
    const crossScene = r.nextSlide.scene !== currentSceneId;
    return {
      type: crossScene ? "ANOTHER_SCENE" : "SPECIFIC_CONTENT",
      targetSceneId: r.nextSlide.scene,
      targetContentId: r.nextSlide.slide,
    };
  }
  return { type: "NEXT_CONTENT", targetSceneId: null, targetContentId: null };
}

/* ------------------------------------------------------------------ */
/* Internal -> API serialization                                       */
/* ------------------------------------------------------------------ */

function contentsToApiSlides(scene: ScenarioScene, allScenes: ScenarioScene[]): ScenarioApiSlide[] {
  const ordered = [...scene.contents].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  return ordered.map((c): ScenarioApiSlide => {
    const slide: ScenarioApiSlide = {
      id: c.id,
      goTo: "next",
      type: c.type === "text" ? "text" : "dialogue",
      title: c.heading || null,
      emotion: (c.expression || "neutral").toLowerCase(),
      nextSlide: null,
      responses: [],
      description: plainToHtml(c.text),
      hasCharacter: c.showCharacter !== false,
    };
    if (c.description?.trim()) slide.alt = c.description;

    if (c.type === "text" && c.nextAction) {
      const br = nextActionToSlideBranch(c.nextAction, scene.id, allScenes);
      slide.goTo = br.goTo;
      slide.nextSlide = br.nextSlide;
    }

    if (c.type === "dialogue" && c.responses?.length) {
      const orderedRes = [...c.responses].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
      slide.responses = orderedRes.map((r): ScenarioApiResponse => {
        const branch = nextActionToResponseBranch(r.nextAction, scene.id, allScenes);
        return {
          id: r.id,
          goTo: branch.goTo,
          action: branch.action,
          emotion: (r.expression || "neutral").toLowerCase(),
          feedback: r.feedback?.trim() ? plainToHtml(r.feedback) : null,
          nextSlide: branch.nextSlide,
          description: plainToHtml(r.text),
        };
      });
    }

    return slide;
  });
}

function sceneToApiScene(scene: ScenarioScene, allScenes: ScenarioScene[]): ScenarioApiScene {
  const bgUrl = scene.background?.url || "";
  const bgKey = bgUrl || DEFAULT_BACKGROUND_KEY;
  const charUrl = scene.character?.url || "";
  const idSuffix = scene.id.replace(/[^a-z0-9]/gi, "").slice(0, 5) || "00000";

  return {
    id: scene.id,
    title: scene.title,
    slides: contentsToApiSlides(scene, allScenes),
    character: {
      id: `photo-${scene.persona === "male" ? "male" : "female"}-${idSuffix}`,
      src: charUrl,
      name: scene.character?.altText || "Character",
      poses: buildPosesForPersona(scene.persona),
    },
    background: {
      media: {
        image: {
          key: bgKey,
          src: basename(bgKey),
          type: "image",
          thumbnail: bgUrl || DEFAULT_BACKGROUND_THUMB,
          dimensions: { originalWidth: 0, originalHeight: 0 },
          originalUrl: basename(bgKey),
          sourcedFrom: bgUrl ? "UPLOAD" : "DEFAULT",
        },
      },
    },
    blurBackground: scene.blurBackground,
    slidesHaveCharacterByDefault: scene.showCharacter !== false,
  };
}

/**
 * Convert the editor's internal `ScenarioContentRoot` into the Scenarios
 * block API payload (single block).
 */
export function serializeScenarioApiPayload(
  root: ScenarioContentRoot,
  meta: { blockId?: string | null; createdAt?: string; updatedAt?: string; globalBlockId?: string } = {},
): ScenarioApiPayload {
  const scenes = sortedScenes(root.scenes || []);
  const blockId =
    meta.blockId && String(meta.blockId).length > 0
      ? String(meta.blockId)
      : `interactive-${crypto.randomUUID()}`;

  const payload: ScenarioApiPayload = {
    id: blockId,
    type: "interactive",
    family: "interactive-fullscreen",
    variant: "scenario",
    settings: { ...DEFAULT_API_SETTINGS },
    items: scenes.map((s) => sceneToApiScene(s, scenes)),
  };

  if (meta.createdAt) payload.createdAt = meta.createdAt;
  if (meta.updatedAt) payload.updatedAt = meta.updatedAt;
  if (meta.globalBlockId) payload.globalBlockId = meta.globalBlockId;

  return payload;
}

/* ------------------------------------------------------------------ */
/* API -> Internal parsing                                             */
/* ------------------------------------------------------------------ */

function apiSlideToContent(slide: ScenarioApiSlide, orderIndex: number, sceneId: string): ScenarioContent {
  const type = slide.type === "text" ? "text" : "dialogue";
  const content: ScenarioContent = {
    id: String(slide.id || `content_${orderIndex}`),
    orderIndex,
    type,
    heading: slide.title ?? "",
    text: htmlToPlain(slide.description),
    showCharacter: slide.hasCharacter !== false,
    expression: (slide.emotion || "neutral").toLowerCase(),
    description: typeof slide.alt === "string" ? slide.alt : "",
  };

  if (type === "text") {
    content.nextAction = slideBranchToNextAction(slide);
  } else {
    const responses = Array.isArray(slide.responses) ? slide.responses : [];
    content.responses = responses.map((r, rIdx): ScenarioResponse => ({
      id: String(r.id || `res_${rIdx}`),
      orderIndex: rIdx + 1,
      text: htmlToPlain(r.description),
      expression: (r.emotion || "neutral").toLowerCase(),
      feedback: htmlToPlain(r.feedback),
      description: "",
      nextAction: responseBranchToNextAction(r, sceneId),
    }));
  }

  return content;
}

function apiSceneToScene(item: ScenarioApiScene, orderIndex: number): ScenarioScene {
  const slides = Array.isArray(item.slides) ? item.slides : [];
  const persona = inferPersonaFromApiCharacter(item.character);
  const bg = item.background?.media?.image;
  const bgUrl = bg?.thumbnail || bg?.key || "";
  const contents = slides.map((sl, idx) => apiSlideToContent(sl, idx + 1, item.id));

  return {
    id: String(item.id || `scene_${orderIndex}`),
    title: String(item.title || `Scene ${orderIndex}`),
    orderIndex,
    persona,
    defaultExpression: (slides[0]?.emotion || "neutral").toLowerCase(),
    showCharacter: item.slidesHaveCharacterByDefault !== false,
    blurBackground: Boolean(item.blurBackground),
    description: "",
    background: {
      fileId: null,
      url: bgUrl,
      altText: "",
    },
    character: {
      fileId: null,
      url: item.character?.src || "",
      altText: item.character?.name || "",
    },
    contents,
  };
}

/**
 * Convert the Scenarios block API payload (or `{ items: [...] }` envelope)
 * into the editor's internal `ScenarioContentRoot`.
 */
export function parseScenarioApiPayload(value: unknown): ScenarioContentRoot {
  const payload = extractScenarioApiPayload(value);
  const items: ScenarioApiScene[] = payload?.items ?? [];
  const scenes = items.map((it, idx) => apiSceneToScene(it, idx + 1));
  return {
    version: 1,
    settings: { allowBackNavigation: true },
    scenes,
  };
}
