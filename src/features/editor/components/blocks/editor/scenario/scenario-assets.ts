/**
 * Centralized asset registry for scenario characters.
 *
 * Images live under `/public/assets/Male/` and `/public/assets/Female/`
 * and are served as `/assets/Male/...` and `/assets/Female/...`.
 *
 * To add a new selectable avatar:
 *   1. Drop the PNG into `public/assets/Male/` or `public/assets/Female/`.
 *   2. Append one object to `POSE_REGISTRY` below (or add to `malePoses` / `femalePoses`).
 */

import type {
  CharacterAgeGroup,
  CharacterClothing,
  CharacterGender,
  MockCharacter,
} from "./character";

/* ------------------------------------------------------------------ */
/* Public asset paths                                                  */
/* ------------------------------------------------------------------ */

/** @deprecated Prefer `SCENARIO_CHARACTER_ASSETS_BASE` + Male/Female subfolders. */
export const SCENARIO_CHARACTERS_DIR = "/assets/scenario-characters";

export const SCENARIO_CHARACTER_ASSETS_BASE = "/assets";
export const SCENARIO_MALE_CHARACTERS_DIR = `${SCENARIO_CHARACTER_ASSETS_BASE}/Male`;
export const SCENARIO_FEMALE_CHARACTERS_DIR = `${SCENARIO_CHARACTER_ASSETS_BASE}/Female`;
export const SCENARIO_BACKGROUNDS_DIR = "/assets/scenario-backgrounds";

const maleImage = (file: string) => `${SCENARIO_MALE_CHARACTERS_DIR}/${file}`;
const femaleImage = (file: string) => `${SCENARIO_FEMALE_CHARACTERS_DIR}/${file}`;

/** Optional: slug-based files under the legacy folder (still supported). */
const characterPath = (slug: string, ext = "png") =>
  `${SCENARIO_CHARACTERS_DIR}/${slug}.${ext}`;

/* ------------------------------------------------------------------ */
/* SVG-based placeholder helpers                                       */
/* ------------------------------------------------------------------ */

const buildPortraitSvg = (
  name: string,
  bodyColor: string,
  accentColor: string,
) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='360' viewBox='0 0 260 360'>
      <rect width='260' height='360' fill='#f5f5f5'/>
      <circle cx='130' cy='88' r='42' fill='${bodyColor}'/>
      <rect x='70' y='145' width='120' height='165' rx='56' fill='${bodyColor}'/>
      <rect x='88' y='166' width='84' height='22' rx='10' fill='${accentColor}' opacity='0.85'/>
      <text x='130' y='338' font-family='Arial' font-size='19' text-anchor='middle' fill='#111'>${name}</text>
    </svg>`,
  )}`;

const buildAvatarBadgeSvg = () =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>
      <rect width='64' height='64' rx='32' fill='#e6e6e6'/>
      <circle cx='32' cy='26' r='10' fill='#a3a3a3'/>
      <path d='M14 56c0-9 8-16 18-16s18 7 18 16' fill='#a3a3a3'/>
    </svg>`,
  )}`;

export const FALLBACK_CHARACTER_IMAGE = buildPortraitSvg(
  "—",
  "#9a9a9a",
  "#cccccc",
);

export const FALLBACK_AVATAR_BADGE = buildAvatarBadgeSvg();

/**
 * Default scene background used whenever a scene has no `background.url` set.
 * Sourced from `public/assets/DefaultBG.jpg`. Not written into the scene
 * model — only rendered as a visual fallback.
 */
export const DEFAULT_SCENE_BACKGROUND_IMAGE = `${SCENARIO_CHARACTER_ASSETS_BASE}/DefaultBG.jpg`;

/** Returns a usable scene background URL — falls back to the default plate. */
export const resolveSceneBackgroundImage = (url?: string | null): string =>
  url ? url : DEFAULT_SCENE_BACKGROUND_IMAGE;

/**
 * Default **full-body** character pose shown on the scene canvas (Block
 * Settings preview + lesson preview) when no character is chosen.
 *
 * Uses a transparent PNG from the registry so it composites cleanly over the
 * background. To swap, drop a new file in `public/assets/Male` or
 * `public/assets/Female` and point this path at it.
 */
export const DEFAULT_SCENE_CHARACTER_IMAGE = `${SCENARIO_MALE_CHARACTERS_DIR}/male_thinking.png`;

/**
 * Default **portrait** avatar used in tight UI spots — the avatar pill next
 * to the expression dropdown, response cards, and the searchable picker
 * trigger. Sourced from `public/assets/defaultAvatar.jpg`.
 */
export const DEFAULT_AVATAR_PORTRAIT_IMAGE = `${SCENARIO_CHARACTER_ASSETS_BASE}/defaultAvatar.jpg`;

/** Returns the chosen character image, or the default full-body pose if none. */
export const resolveSceneCharacterImage = (url?: string | null): string =>
  url ? url : DEFAULT_SCENE_CHARACTER_IMAGE;

/** Returns the chosen avatar image, or the default portrait if none. */
export const resolveAvatarPortraitImage = (url?: string | null): string =>
  url ? url : DEFAULT_AVATAR_PORTRAIT_IMAGE;

/* ------------------------------------------------------------------ */
/* Character registry                                                  */
/* ------------------------------------------------------------------ */

export interface ScenarioCharacterAsset extends MockCharacter {
  slug: string;
  placeholder: string;
}

const define = (
  partial: Omit<ScenarioCharacterAsset, "image" | "placeholder"> & {
    image?: string;
    body?: string;
    accent?: string;
  },
): ScenarioCharacterAsset => {
  const placeholder = buildPortraitSvg(
    partial.name,
    partial.body ?? "#546e7a",
    partial.accent ?? "#1e88e5",
  );
  return {
    id: partial.id,
    slug: partial.slug,
    name: partial.name,
    clothing: partial.clothing,
    gender: partial.gender,
    ageGroup: partial.ageGroup,
    image: partial.image ?? characterPath(partial.slug),
    placeholder,
  };
};

type PoseRow = {
  slug: string;
  file: string;
  label: string;
  gender: CharacterGender;
  clothing?: CharacterClothing;
  ageGroup?: CharacterAgeGroup;
};

const malePoses: PoseRow[] = [
  { slug: "male-surprised", file: "male_surprised.png", label: "Surprised", gender: "Male" },
  { slug: "male-stressed", file: "male_stressed.png", label: "Stressed", gender: "Male" },
  { slug: "male-alarmed", file: "male_alarmed.png", label: "Alarmed", gender: "Male" },
  { slug: "male-asking", file: "asking.png", label: "Asking", gender: "Male" },
  { slug: "male-thinking", file: "male_thinking.png", label: "Thinking", gender: "Male" },
  { slug: "male-disappointed", file: "male_disappointed.png", label: "Disappointed", gender: "Male" },
  { slug: "male-happy", file: "Happy.png", label: "Happy", gender: "Male" },
  { slug: "male-confused", file: "male_confused.png", label: "Confused", gender: "Male" },
  { slug: "male-worried", file: "male_worried.png", label: "Worried", gender: "Male" },
];

const femalePoses: PoseRow[] = [
  { slug: "female-confused", file: "female_confused.png", label: "Confused", gender: "Female" },
  { slug: "female-alarmed", file: "female_alarme.png", label: "Alarmed", gender: "Female" },
  { slug: "female-angry", file: "female_angry.png", label: "Angry", gender: "Female" },
  { slug: "female-talking", file: "female_talking.png", label: "Talking", gender: "Female" },
  { slug: "female-thinking", file: "female_thinking.png", label: "Thinking", gender: "Female" },
  { slug: "female-surprised", file: "female_surprised.png", label: "Surprised", gender: "Female" },
  {
    slug: "female-disappointed",
    file: "female_disappointed..png",
    label: "Disappointed",
    gender: "Female",
  },
  { slug: "female-worried", file: "female_worried.png", label: "Worried", gender: "Female" },
  { slug: "female-stressed", file: "female_stressed.png", label: "Stressed", gender: "Female" },
];

const defaultClothing: CharacterClothing = "Casual";
const defaultAge: CharacterAgeGroup = "20s-30s";

const poseRowsToRegistry = (rows: PoseRow[], idOffset: number): ScenarioCharacterAsset[] =>
  rows.map((row, idx) =>
    define({
      id: String(idOffset + idx + 1),
      slug: row.slug,
      name: `${row.gender === "Male" ? "Male" : "Female"} · ${row.label}`,
      clothing: row.clothing ?? defaultClothing,
      gender: row.gender,
      ageGroup: row.ageGroup ?? defaultAge,
      image: row.gender === "Male" ? maleImage(row.file) : femaleImage(row.file),
    }),
  );

/**
 * Ordered list: male poses first, then female (matches folder layout).
 * `image` is the canonical URL stored on `scene.character.url` when the author picks an avatar.
 */
export const CHARACTER_REGISTRY: ScenarioCharacterAsset[] = [
  ...poseRowsToRegistry(malePoses, 0),
  ...poseRowsToRegistry(femalePoses, malePoses.length),
];

/* ------------------------------------------------------------------ */
/* Legacy URLs (older registry used `/assets/scenario-characters/`)   */
/* ------------------------------------------------------------------ */

const LEGACY_SCENARIO_SLUGS = [
  "craig",
  "lange",
  "renita",
  "gianna",
  "robert",
  "laura",
  "jonathan",
  "andrea",
  "mia",
  "noah",
  "sophia",
  "ethan",
  "ava",
  "liam",
  "emma",
  "mason",
] as const;

const DEFAULT_LEGACY_REPLACEMENT = maleImage("male_thinking.png");

/** Maps old saved `character.url` values to a real asset under `/assets/Male|Female/`. */
export const LEGACY_SCENARIO_CHARACTER_IMAGE_URLS: Record<string, string> = Object.fromEntries(
  LEGACY_SCENARIO_SLUGS.map((slug) => [
    `${SCENARIO_CHARACTERS_DIR}/${slug}.png`,
    DEFAULT_LEGACY_REPLACEMENT,
  ]),
);

/* ------------------------------------------------------------------ */
/* Lookup helpers                                                      */
/* ------------------------------------------------------------------ */

const byId = new Map<string, ScenarioCharacterAsset>(
  CHARACTER_REGISTRY.map((c) => [c.id, c]),
);
const bySlug = new Map<string, ScenarioCharacterAsset>(
  CHARACTER_REGISTRY.map((c) => [c.slug, c]),
);
const byImage = new Map<string, ScenarioCharacterAsset>(
  CHARACTER_REGISTRY.flatMap((c) => [
    [c.image, c] as const,
    [c.placeholder, c] as const,
  ]),
);

export const getCharacterById = (id?: string | null) =>
  id ? byId.get(id) : undefined;

export const getCharacterBySlug = (slug?: string | null) =>
  slug ? bySlug.get(slug) : undefined;

export const getCharacterByImage = (url?: string | null) => {
  if (!url) return undefined;
  const direct = byImage.get(url);
  if (direct) return direct;
  const legacy = LEGACY_SCENARIO_CHARACTER_IMAGE_URLS[url];
  return legacy ? byImage.get(legacy) : undefined;
};

export const resolveCharacterImage = (url?: string | null): string => {
  if (!url) return FALLBACK_CHARACTER_IMAGE;
  const known = getCharacterByImage(url);
  if (known) return known.image;
  const legacy = LEGACY_SCENARIO_CHARACTER_IMAGE_URLS[url];
  if (legacy) return legacy;
  return url;
};

/**
 * Pose key derived from a character slug (e.g. `male-thinking` → `thinking`).
 * Used to align the registry with the per-step / per-response `expression` value.
 */
export const poseKeyFromCharacterSlug = (slug?: string | null): string =>
  (slug || "").replace(/^male-|^female-/, "").replace(/-/g, "").toLowerCase();

/**
 * Returns the URL of the pose that best matches the scene's character identity
 * (gender derived from `sceneCharacterUrl`) **and** the per-step / per-response
 * `expression`.
 *
 * Falls back to:
 *  1. The scene's chosen character image (when the expression doesn't match
 *     any registered pose, e.g. "neutral").
 *  2. The default scene character image when the scene has none picked yet.
 */
export const getCharacterImageForExpression = (
  sceneCharacterUrl: string | null | undefined,
  expression: string | null | undefined,
  fallbackPersona?: "male" | "female",
): string => {
  const sceneAsset = getCharacterByImage(sceneCharacterUrl ?? undefined);
  const gender: CharacterGender =
    sceneAsset?.gender ??
    (fallbackPersona === "male" ? "Male" : fallbackPersona === "female" ? "Female" : "Female");
  const key = (expression || "").trim().toLowerCase();

  if (key) {
    const match = CHARACTER_REGISTRY.find(
      (c) => c.gender === gender && poseKeyFromCharacterSlug(c.slug) === key,
    );
    if (match) return match.image;
  }

  return sceneAsset?.image ?? resolveSceneCharacterImage(sceneCharacterUrl);
};

export const listCharacters = (): MockCharacter[] =>
  CHARACTER_REGISTRY.map(({ id, name, image, clothing, gender, ageGroup }) => ({
    id,
    name,
    image,
    clothing,
    gender,
    ageGroup,
  }));

export type {
  CharacterAgeGroup,
  CharacterClothing,
  CharacterGender,
  MockCharacter,
};
