# Scenario (Decision Path) Block - Analysis & Solution Design

**Block Type:** `SCENARIO`
**Category:** Interactive Elements
**Inspiration:** Articulate Rise – Scenario Block
**Status:** Ready for Implementation
**Last Updated:** May 2026

---

## 1. Feature Overview

### 1.1 Purpose
The **Scenario (Decision Path)** block is an interactive lesson block that lets course authors construct branching, story-driven learning experiences. Authors design a sequence of *scenes* (background + character context) containing one or more *content* nodes. Each content node can be either:

- **Dialogue** – a character speaks to the learner and the learner picks a response from up to 4 options.
- **Text** – an informational beat with a single "next action" CTA.

Each response (or text "next action") is connected to a target via **branching logic**, so different decisions lead the learner down different paths through the lesson.

### 1.2 Reference Behavior (Articulate Rise Parity)
We mirror the Articulate Rise Scenario authoring/learner experience:

- Left panel = scenes & per-scene content order.
- Right panel = configuration of the currently selected scene or content node.
- Background image + dimming/blur option per scene.
- Character with persona (Male/Female) + dynamic expressions per dialogue/response.
- Maximum **4 responses** per dialogue node.
- Six branching primitives: `Next Content`, `Specific Content`, `Another Scene`, `Next Scene`, `End Scenario`, `Try Again`.
- Learner-side preview shows background → character → dialogue bubble → response buttons → feedback.

> **Asset Note**: Articulate's avatar/background assets are proprietary. We ship a local **mock character library** (`mockCharacters.ts`) and a reusable **Course Media Modal** (AI image generation + Upload) so the feature is fully usable today and easily swapped to a real avatar API later.

### 1.3 Learner Interaction Flow
1. Learner enters Scene 1; background loads, character animates in (if enabled).
2. The first content node renders: dialogue bubble (or info text).
3. For dialogue: learner picks one of 1–4 responses.
4. Response feedback (optional) is shown; the character expression updates if configured.
5. The branching engine resolves the response's `nextAction`:
   - Stay in the same scene → next/specific content.
   - Jump to another scene (specific or `NEXT_SCENE`).
   - End the scenario or replay (`TRY_AGAIN`).
6. Flow continues until `END_SCENARIO` is reached.

### 1.4 Branching Concept (Mental Model)
The scenario is a **directed graph** where:

- **Nodes** = `(sceneId, contentId)` pairs.
- **Edges** = response (or text) `nextAction` references.
- **Terminal nodes** = `END_SCENARIO`.

A scenario is *valid* iff every edge points at an existing node (or terminal action) and every dialogue node has at least one response.

---

## 2. Requirement Analysis

### 2.1 Block Initialization
When a new Scenario block is inserted via **Insert Block Here → Interactive Elements → Scenario**, it is initialized with:

- **1 default Scene** (`Scene 1`):
  - `persona: "female"`, `defaultExpression: "neutral"`
  - `showCharacter: true`, `blurBackground: false`
  - empty `background` and `character` references.
- **1 default Dialogue Content**:
  - empty `text`
  - `showCharacter: true`, `expression: "neutral"`
  - `responses: [{ ...empty response, nextAction: NEXT_CONTENT }]`

This guarantees the editor is **never in an empty state** and the first save always produces a structurally valid payload.

### 2.2 Scene Management

| Capability | Behavior |
| :--- | :--- |
| **Add Scene** | "+ Add Scene" appends a new scene with default values; auto-selects it. |
| **Delete Scene** | Confirmation if scene is referenced by branching; on confirm, references are reset to `NEXT_CONTENT`. Last scene cannot be deleted. |
| **Reorder Scene** | Drag-and-drop via DnD Kit; `orderIndex` is recomputed on drop. |
| **Scene Thumbnail** | Mini preview in the left sidebar – shows background image (or placeholder) + persona avatar; highlights when active. |
| **Background Image** | Set via the **Course Media Modal** (AI / Upload / Library / Sources). Optional blur toggle for readability. |
| **Persona** | `Male` / `Female` selector (default `Female`). Drives the *fallback* avatar when no explicit character is chosen. |
| **Show Character (scene-level)** | Toggle to hide the character globally for the scene; per-content override is allowed. |

### 2.3 Content Management

| Capability | Behavior |
| :--- | :--- |
| **Add Content** | Inside the active scene, "+ Add Content" appends a Dialogue (default) or Text node. |
| **Reorder Content** | Drag-and-drop *within the same scene*; `orderIndex` is recomputed on drop. |
| **Cross-scene Move** | **Disallowed**. Dnd sensors are scoped per-scene `SortableContext`; drop targets in other scenes are ignored. |
| **Delete Content** | Confirm if referenced by branching; reset references on confirm. A scene must always have ≥ 1 content. |

### 2.4 Dialogue Content
Fields and rules:

- **Dialogue Text** *(required)* – multi-line `Textarea`, 0/500 char counter.
- **Show Character** – per-content toggle (overrides scene-level when off).
- **Expression** – dropdown (`neutral`, `happy`, `serious`, `confused`, `sad`, `excited`).
- **Scene Description** – optional accessibility/screen-reader text.
- **Responses** – array, **min 1, max 4**:
  - **Response Text** *(required)*.
  - **Expression** – character expression to play after this response.
  - **Feedback** – optional learner-facing feedback string.
  - **Description** – optional alt/SR text.
  - **Next Action** *(required)* – branching target.
  - Drag-and-drop reorder.
  - "+ Add Response" disabled at 4 entries.

### 2.5 Text Content
- **Informational Text** *(required)*.
- **No responses** – the responses array is `undefined`.
- **Single Next Action** *(required)*.
- Useful for narrator beats / transitions between dialogue.

### 2.6 Branching Options
All response/text "Next Actions" share a single discriminated union type:

| Type | UI Label | Required Targets |
| :--- | :--- | :--- |
| `NEXT_CONTENT` | Next Content | none (auto = next in order) |
| `SPECIFIC_CONTENT` | Specific Content | `targetSceneId`, `targetContentId` |
| `ANOTHER_SCENE` | Another Scene | `targetSceneId` (defaults to first content) |
| `NEXT_SCENE` | Next Scene | none (auto = next scene) |
| `END_SCENARIO` | End Scenario | none |
| `TRY_AGAIN` | Try Again | none (re-enters current scene) |

UI auto-shows/hides target dropdowns based on the selected type. Target dropdowns are populated dynamically from the current scenes/contents (no hardcoded IDs).

### 2.7 Persona & Expressions
- **Persona**: `male` | `female`. Default `female`.
- **Default Expression** (scene-level) seeds new content/responses.
- **Per-content / per-response Expression** overrides.
- **Dynamic update**: changing persona refreshes any avatar fallback; changing expression updates the preview immediately.
- **Character override**: a scene can pin a specific avatar from the **Character Selection Modal**, which trumps the persona-derived fallback.

### 2.8 Learner Preview
The preview pane (and final learner view) renders a 16:9 stage with:

- **Background layer** – `bg.url` with optional 15–25% dim and `backdrop-blur` if `blurBackground`.
- **Character layer** – absolute-positioned, bottom-center; hidden if `showCharacter` is off or no avatar+persona resolves.
- **Dialogue bubble** – speech-bubble card next to the character.
- **Response buttons** – stacked card-style buttons, max 4.
- **Feedback panel** – appears after a response; supports "Continue" CTA.
- **Navigation** – "Back" (when `settings.allowBackNavigation`) + "Next/Continue" wired to the branching engine.

### 2.9 Accessibility
- **Keyboard navigation**: Tab through content list → scene controls → form fields → response buttons.
- **Arrow keys** in scene/content list re-select; **Enter/Space** activates.
- **Screen reader**:
  - Each content node has an `aria-label` "Scene N, Content M, Dialogue/Text".
  - Background images use `altText` field.
  - Response buttons announce `"Response 2 of 4: <text>"`.
- **Focus management**:
  - After branching, focus moves to the new dialogue text (`tabIndex={-1}; focus()`).
  - After modal close, focus returns to the trigger element.
- **Reduced motion** respected for character/scene transitions.

### 2.10 Responsive Behavior

| Breakpoint | Authoring | Learner |
| :--- | :--- | :--- |
| **Desktop (≥1024px)** | 180px scenes sidebar + flexible right editor (Accordion sections). | Side-by-side character + dialogue + responses. |
| **Tablet (640–1023px)** | Sidebar collapses to icon list; right pane single-column. | Character scales 60–80%; dialogue under character. |
| **Mobile (<640px)** | Stacked: scenes list (horizontal scroll chips) → editor. | Stacked: background → character → dialogue → responses. |

The slideout itself uses the **standard width** (`sm:max-w-[600px]` etc.) – no special wide-mode like the Table block. The narrow space is solved with **Accordions**, **single-column stacking**, and **progressive disclosure**.

---

## 3. Impact Analysis

### 3.1 Editor Impact

| Area | File | Change |
| :--- | :--- | :--- |
| Insert Block menu | `src/features/editor/components/blocks/addBlockMenu.tsx` | New `DropdownMenuItem` "Scenario" under **Interactive Elements** with `Sparkles` icon. |
| Block creation | `src/features/editor/components/LessonEditor.tsx` | New `case "SCENARIO"` in `handleAddBlock` returning the default scenario root. |
| Block registry | `src/features/editor/components/blocks/editor/registry.ts` | Lazy import for `ScenarioEditor`. |
| Settings router | `src/features/editor/components/blocks/blockSetting.tsx` | Add validation rules; route `SCENARIO` blocks to `ScenarioEditor`. |
| Canvas preview | `src/features/editor/components/blocks/blockEditor.tsx` | Render `ScenarioPreview` for `SCENARIO` block type. |
| Final preview | `src/features/editor/components/blocks/preview/blockRenderer.tsx` | Same renderer used for learner view. |
| Type system | `src/types/course.ts` | Extend `BlockType` with `"SCENARIO"` (and legacy alias `"scenario"`). |

### 3.2 Existing Component Impact

| Subsystem | Reuse | Notes |
| :--- | :--- | :--- |
| **DnD Kit** | `DndContext`, `SortableContext`, `useSortable`, `arrayMove` | One DnD context per *scope*: scenes list, contents-of-active-scene, responses. |
| **Media Picker** | `generateImage`, `saveAiGeneratedImage`, `uploadFile` from `src/features/file-library/api/files.api` | Reused by the new `CourseMediaModal`. |
| **Slideout Architecture** | `Sheet` from `blockSetting.tsx` | Standard width used; no width override. |
| **Validation System** | Block-level validation in `blockSetting.tsx` | Adds new `SCENARIO` validation rules (see §4.4). |
| **Save / Publish Workflow** | Existing bulk save endpoint | No new endpoints required; payload is nested under `block.content`. |
| **UI Library** | `Button`, `Label`, `Input`, `Textarea`, `Select`, `Switch`, `Checkbox`, `Tabs`, `Dialog`, `DropdownMenu`, `Accordion`, `Progress` | All from `src/components/ui/*`. |

### 3.3 API Impact
- **Payload structure**: New nested JSON under `content` for `SCENARIO` blocks – no schema migration required for other blocks.
- **Validation handling**: Server should re-validate (defense in depth) but frontend prevents save when invalid.
- **Branching reference validation**: Both client and server must verify referenced `targetSceneId` / `targetContentId` exist within the same payload.
- **Media upload**: Reuses existing `POST /api/files/upload` and AI image endpoints.

### 3.4 Performance Impact
- **Nested state updates**: A single `setBlockContent` rewrite must pass through `scene → contents → responses`. We use **structurally-shared updates** (spread on the affected branch only) to avoid O(N) re-renders of unrelated branches.
- **Re-render optimization**:
  - `ScenePreview`, `CharacterCard` are `React.memo`-friendly (props are primitive + URL).
  - Heavy subtrees (`Accordion` content) are gated by `defaultValue=""` so closed sections don't render expensive form fields.
- **Large branching scenarios** (e.g. 30 scenes × 10 contents × 4 responses ≈ 1200 nodes):
  - Branching target dropdowns are computed via `useMemo` keyed on `scenes`.
  - Sidebar list virtualization is **not** required at expected scale (< 200 nodes) but is feasible (`@tanstack/react-virtual`) if needed.

### 3.5 Accessibility Impact
- **Keyboard handling**: New Tab order; ensure no tab traps inside the modals.
- **ARIA updates**: New `role="radiogroup"` for response buttons in learner view; `role="dialog"` already provided by `Dialog`.
- **Focus transitions**: Branching navigation must move focus to the new dialogue text.

### 3.6 Responsive Impact
- **Slideout behavior**: Standard width; we rely on Accordion + single-column stacking.
- **Mobile stacking**: Learner preview switches to vertical stack via Tailwind `md:` prefixes.
- **Scroll handling**: Each scrollable region has its own overflow boundary – the outer Sheet doesn't scroll the canvas behind it.

---

## 4. Solution Design

### 4.1 Architecture Design

```bash
src/features/editor/components/blocks/
├── editor/
│   └── scenario/
│       ├── ScenarioEditor.tsx          # Top-level editor: 2-pane layout (sidebar + active editor)
│       ├── ScenePreview.tsx            # Mini stage: background + character overlay
│       ├── CharacterCard.tsx           # Avatar tile used in selection grid
│       ├── CharacterSelectionModal.tsx # SELECT CHARACTER modal w/ filters
│       ├── CourseMediaModal.tsx        # AI Images / Upload / Library / Sources tabs
│       ├── mockCharacters.ts           # Local avatar dataset (replaceable by API)
│       ├── character.ts                # CharacterGender / AgeGroup / Clothing types
│       ├── types.ts                    # Scenario domain types
│       └── scenario-utils.ts           # Defaults, normalizer, ID gen, action options
└── preview/
    └── scenario/
        └── ScenarioPreview.tsx         # Learner-facing renderer
```

#### Logical components inside `ScenarioEditor.tsx`
- **SceneSidebar** *(internal)* – left list of scenes + their content order.
- **SceneEditor** *(internal mode)* – background, character, persona, scene-level toggles.
- **ContentEditor** *(internal mode)* – Accordion shell wrapping:
  - **DialogueEditor** – text, character/expression, responses.
  - **TextEditor** – informational text + single next action.
  - **ResponseEditor** – per-response card (text, expression, feedback, branching).
- **BranchingSelector** *(internal)* – discriminated `<Select>` driving target dropdowns.

> All "internal" components live as subcomponents in `ScenarioEditor.tsx` today for code-locality; they can be extracted to dedicated files when they exceed ~150 LOC, following the *split-when-stable* principle used elsewhere in the codebase.

#### Preview side
- **PreviewPlayer** – `ScenarioPreview.tsx` orchestrates active node, branching engine, and animation.

### 4.2 State Management Design

**Single source of truth**: `block.content: ScenarioContentRoot` lives in the parent `LessonEditor`'s blocks array. The editor receives `(content, onChange)` and never holds a divergent local copy of the scenario tree.

**Local UI state** in `ScenarioEditor`:

```ts
const [activeSceneId, setActiveSceneId] = useState<string>(scenes[0].id);
const [activeContentId, setActiveContentId] = useState<string | null>(scenes[0].contents[0]?.id ?? null);
const [selectedMode, setSelectedMode] = useState<"scene" | "content">("content");
const [mediaModalOpen, setMediaModalOpen] = useState(false);
const [characterModalOpen, setCharacterModalOpen] = useState(false);
```

**Update helpers** (pure, immutable):

```ts
const updateScene = (sceneId: string, patch: Partial<ScenarioScene>) => onChange({
  ...root,
  scenes: root.scenes.map(s => s.id === sceneId ? { ...s, ...patch } : s),
});
const updateContent = (sceneId, contentId, patch) => updateScene(sceneId, {
  contents: scene.contents.map(c => c.id === contentId ? { ...c, ...patch } : c),
});
const updateResponse = (sceneId, contentId, responseId, patch) => updateContent(sceneId, contentId, {
  responses: content.responses?.map(r => r.id === responseId ? { ...r, ...patch } : r),
});
```

**Branching references** are stored as `targetSceneId` / `targetContentId` strings. They are **resolved lazily** at render time – never embedded as objects – so deletion of a referenced scene/content is a non-issue at the data layer (validator catches it).

### 4.3 Data Structure Design

```ts
// types.ts (canonical)
type ScenarioNextActionType =
  | "NEXT_CONTENT" | "SPECIFIC_CONTENT" | "ANOTHER_SCENE"
  | "NEXT_SCENE" | "END_SCENARIO" | "TRY_AGAIN";

type ScenarioContentType = "dialogue" | "text";
type PersonaType = "male" | "female";

interface ScenarioNextAction {
  type: ScenarioNextActionType;
  targetSceneId?: string | null;
  targetContentId?: string | null;
}

interface ScenarioResponse {
  id: string;
  orderIndex: number;
  text: string;             // required
  expression: string;       // "neutral" by default
  feedback: string;
  description: string;
  nextAction: ScenarioNextAction; // required
}

interface ScenarioContent {
  id: string;
  orderIndex: number;
  type: ScenarioContentType;
  heading: string;
  text: string;             // required
  showCharacter: boolean;
  expression: string;
  description: string;
  responses?: ScenarioResponse[]; // dialogue only, 1..4
  nextAction?: ScenarioNextAction; // text only
}

interface ScenarioScene {
  id: string;
  title: string;
  orderIndex: number;
  persona: PersonaType;
  defaultExpression: string;
  showCharacter: boolean;
  blurBackground: boolean;
  description: string;
  background: { fileId?: string | null; url?: string; altText?: string };
  character:  { fileId?: string | null; url?: string; altText?: string };
  contents: ScenarioContent[]; // >= 1
}

interface ScenarioContentRoot {
  version: number;
  settings: { allowBackNavigation: boolean };
  scenes: ScenarioScene[]; // >= 1
}
```

#### Example payload
```json
{
  "type": "SCENARIO",
  "content": {
    "version": 1,
    "settings": { "allowBackNavigation": true },
    "scenes": [
      {
        "id": "scene_a",
        "title": "Scene 1",
        "orderIndex": 1,
        "persona": "female",
        "defaultExpression": "neutral",
        "showCharacter": true,
        "blurBackground": false,
        "description": "Office reception",
        "background": { "fileId": "f_001", "url": "/api/files/f_001", "altText": "Reception desk" },
        "character":  { "fileId": null, "url": "", "altText": "" },
        "contents": [
          {
            "id": "c_intro",
            "orderIndex": 1,
            "type": "dialogue",
            "heading": "",
            "text": "A new client just walked in. How do you greet them?",
            "showCharacter": true,
            "expression": "neutral",
            "description": "",
            "responses": [
              {
                "id": "r_1",
                "orderIndex": 1,
                "text": "Welcome! How can I help you today?",
                "expression": "happy",
                "feedback": "Great choice — warm and professional.",
                "description": "",
                "nextAction": { "type": "NEXT_CONTENT" }
              },
              {
                "id": "r_2",
                "orderIndex": 2,
                "text": "Yes? What do you want?",
                "expression": "serious",
                "feedback": "Too abrupt — try again.",
                "description": "",
                "nextAction": { "type": "TRY_AGAIN" }
              }
            ]
          },
          {
            "id": "c_outro",
            "orderIndex": 2,
            "type": "text",
            "heading": "",
            "text": "The client smiles and asks for the manager.",
            "showCharacter": true,
            "expression": "neutral",
            "description": "",
            "nextAction": { "type": "ANOTHER_SCENE", "targetSceneId": "scene_b", "targetContentId": null }
          }
        ]
      }
    ]
  }
}
```

### 4.4 Validation Design

**Required fields**
- `scenes.length >= 1`
- For each scene: `contents.length >= 1`
- For each content: `text.trim().length > 0`
- For each dialogue response: `text.trim().length > 0`, valid `nextAction`
- For each text content: valid `nextAction`

**Response limits**
- Dialogue: `1 <= responses.length <= 4`
- "+ Add Response" disabled at 4
- Removing the only response is blocked (toast: *"At least one response is required"*).

**Invalid branching prevention**
A `nextAction` is invalid when:
- `type === "SPECIFIC_CONTENT"` and `(targetSceneId, targetContentId)` doesn't resolve.
- `type === "ANOTHER_SCENE"` and `targetSceneId` doesn't resolve.

Validation walks the tree once per save attempt and produces a list of inline errors keyed by `(sceneId, contentId, responseId)`.

**Save restrictions**
- Save is **blocked** if any of the above fail.
- A red dot on the offending scene/content in the sidebar guides the author.
- The first invalid field is auto-focused on save click.

### 4.5 UI/UX Design Improvements (Compact Slideout)

Because the slideout follows the **standard block width** (no override for `SCENARIO`), we use these patterns to fit everything without cropping:

1. **Accordion sections** – the right editor groups configuration into collapsible cards:
   - *Content Basics* (text, type)
   - *Character & Accessibility* (showCharacter, expression, description)
   - *Responses* (dialogue only)
   - *Navigation* (branching for text content)
2. **Compact response cards** – each response is a stacked card with a header (drag handle, index badge, delete) and a body (text + expression + branching).
3. **Progressive disclosure** – branching target dropdowns appear *only* when the chosen action requires them.
4. **Inline branching summary** – collapsed responses show a one-line summary like "→ Scene 2 / Content 1" so authors can scan paths without expanding.
5. **Sticky action footer** – "+ Add Response" / "+ Add Content" stays pinned to the bottom of each scrollable region.
6. **Sidebar at 180px** – just enough for the scene title and content order; everything else stacks single-column on the right.
7. **`min-w-0` guards** – every grid child uses `min-w-0` so long URLs / labels truncate cleanly instead of pushing layout.

### 4.6 API Integration Design

| Operation | Endpoint | Notes |
| :--- | :--- | :--- |
| **Create / Update Block** | `POST /api/blocks/{lessonId}/bulk` (existing) | The whole `ScenarioContentRoot` lives under `block.content`. |
| **Reorder Scenes / Contents / Responses** | Reorder is **client-side only** (mutates `orderIndex`); the same bulk save endpoint persists the new order. | Avoids per-row reorder API. |
| **Background Upload (Direct)** | `POST /api/files/upload` (existing) | Used by `CourseMediaModal` Upload tab. |
| **Background Generation (AI)** | Existing `generateImage` + `saveAiGeneratedImage` from `files.api` | Used by `CourseMediaModal` AI tab. |
| **Character Selection** | None (mock data today) | `mockCharacters.ts` ships locally; future: `GET /api/avatars?gender=&clothing=&age=`. |
| **Validation Handling** | 422 from server → mapped to inline errors | Server uses the same shape as client validator. |

#### URL Normalization
Some endpoints return relative paths (`/api/files/{id}`). The modal preview uses a `normalizeUrl` helper that prepends `process.env.NEXT_PUBLIC_API_BASE_URL` when needed, fixing broken images observed during development.

### 4.7 Edge Case Handling

| Edge Case | Handling |
| :--- | :--- |
| **Deleted referenced scene** | On scene delete, walk the tree and reset every `nextAction` pointing at it to `{ type: "NEXT_CONTENT" }`. Show a toast: *"3 references to 'Scene 2' were reset."* |
| **Invalid target references** (post-import / corrupt save) | `normalizeScenario` keeps the `nextAction` as-is; the validator surfaces an inline error and save is blocked. |
| **Empty scene** | Cannot occur via UI (last content cannot be deleted). Importer auto-injects a default dialogue if `contents.length === 0`. |
| **Type switching** (`dialogue ↔ text`) | Confirmation dialog if responses exist: *"Switching to Text will delete N responses. Continue?"* On `dialogue → text`, responses are dropped and a default `nextAction` is added. On `text → dialogue`, `nextAction` is dropped and a default response is created. |
| **Long text rendering** | All text fields are `Textarea` with `whitespace-pre-wrap`; preview bubbles use `max-w-prose` and `overflow-y-auto` with capped height. |
| **Maximum responses reached** | "+ Add Response" disabled with tooltip *"Maximum 4 responses per dialogue"*. |
| **Persona change with custom character** | If `scene.character.fileId` is set, persona is informational only and the explicit avatar wins. |
| **Try Again loops** | `TRY_AGAIN` simply re-renders the current content. No loop detection needed; learners control the loop. |

---

## 5. Technical Considerations

### 5.1 Reusability Strategy
- **CourseMediaModal** is intentionally generic (returns `{ fileId, url, altText }`) – any future block needing an image picker can reuse it.
- **CharacterSelectionModal** is API-ready: swap `mockCharacters` for a `useQuery(['avatars', filters])` hook with no UI change.
- **ScenePreview** is independent of the editor/learner context and can be embedded in marketing previews, email thumbnails, etc.
- **scenario-utils** centralizes all defaults and the normalizer – consumers should never construct a scenario tree manually.

### 5.2 Backward Compatibility
- `BlockType` adds `"SCENARIO"` and a legacy alias `"scenario"` so historical drafts don't break.
- `normalizeScenario` is **defensive**: missing fields, wrong types, empty arrays, and unknown enum values all degrade to safe defaults.
- No existing block schema is modified.

### 5.3 Performance Optimization
- Memoize derived data (`useMemo`) for:
  - target option list per `(action.type, currentScene)`,
  - flattened "all contents" array used in the SPECIFIC_CONTENT picker.
- Avoid re-rendering the full tree on every keystroke – the `onChange` handler is wrapped in `useCallback` and patches travel via `id`-keyed maps.
- Lazy-load `ScenarioEditor` via the existing `BLOCK_EDITORS` registry.
- Defer `CourseMediaModal` and `CharacterSelectionModal` mounting until first open (`Dialog` does this natively).

### 5.4 Future Scalability
- **Real avatar API**: drop-in replacement for `mockCharacters.ts`.
- **Variable system** (`{{learnerName}}`) can be layered later by interpolating in `ScenarioPreview` only.
- **Analytics** hooks (`onResponseSelected`, `onSceneEntered`) can be exposed from the preview without schema changes.
- **Multi-language**: text fields are flat strings today; can be promoted to `{ [locale]: string }` via the existing localization wrapper used by Quote/Text blocks.
- **Branching beyond targets** (conditions, score gating) can be added as optional fields on `nextAction` without breaking the current shape.

---

## 6. Constraints

- **No regression**: existing block types, drag-and-drop, slideout, and save flow remain untouched.
- **Follow SCORM editor architecture**: editor lives under `src/features/editor/components/blocks/editor/scenario/`; preview under `.../preview/scenario/`; types under shared `src/types/course.ts`.
- **Reuse shared components**: all UI primitives come from `src/components/ui/*`; APIs come from `src/features/file-library/api/*`.
- **Avoid hardcoded logic**: persona, expressions, action types, and validation thresholds live in `scenario-utils.ts` (single source of truth).
- **API-driven & scalable**: all media flows through real endpoints; only avatars are temporarily mocked behind a swappable interface.
- **Slideout width**: must not exceed the standard block slideout width.
- **Response cap**: hard-capped at 4 responses per dialogue.

---

## 7. Deliverables

### 7.1 Scope
- New `SCENARIO` block type (editor + preview).
- Reusable `CourseMediaModal` (AI + Upload tabs functional, Library + Sources placeholders).
- Reusable `CharacterSelectionModal` with mock avatar dataset and filters.
- Full validation, drag-and-drop, accessibility, and responsive coverage.
- This analysis document.

### 7.2 Risks

| Risk | Likelihood | Impact | Mitigation |
| :--- | :--- | :--- | :--- |
| **Articulate asset licensing** | Low | High | Ship mock avatars; use AI/Upload for backgrounds. |
| **Branching graph complexity for authors** | Medium | Medium | Inline branching summary + sidebar red-dots for invalid nodes. |
| **Performance at large scenarios** | Low | Medium | Memoization, lazy load, structural sharing of state updates. |
| **Slideout cramping** | Medium | Low | Accordion layout, single-column stacking, `min-w-0` guards. |
| **Hidden references after delete** | Medium | Medium | Auto-reset on delete + post-validation pass. |

### 7.3 Dependencies
- **DnD Kit** (`@dnd-kit/core`, `@dnd-kit/sortable`) – already in the project.
- **Lucide React** icons (`Sparkles`, `Pencil`, `Trash2`, `Plus`, `GripVertical`, `MessageSquare`, `Type`).
- **shadcn/ui** primitives (`Dialog`, `Sheet`, `Accordion`, `Tabs`, `DropdownMenu`, etc.).
- **File Library API** (`generateImage`, `saveAiGeneratedImage`, `uploadFile`).
- **Tailwind CSS** for layout + responsive helpers.

### 7.4 Technical Approach
1. **Foundation** – types, utils, registry entry, `BlockType` extension.
2. **Editor shell** – sidebar + 2-mode (scene/content) layout.
3. **Modals** – `CourseMediaModal`, `CharacterSelectionModal` (with mock data).
4. **Editors** – Scene config, Dialogue, Text, Response (with DnD).
5. **Preview** – `ScenePreview` (used in editor) + `ScenarioPreview` (learner).
6. **Branching engine** in preview – pure function `resolveNext(action, root, current) → nodeRef | END`.
7. **Validation** – integrate into `blockSetting.tsx`'s save guard.
8. **Polish** – accessibility, focus management, responsive QA.

### 7.5 UI Approach
- 2-pane editor: 180px sidebar + flexible right pane.
- **Accordion-driven** content editor for vertical density.
- **ScenePreview** as an always-visible mini stage anchoring the scene config.
- Modal-based media + character pickers, consistent with existing Asset Library patterns.
- Standard slideout width — no per-block width overrides.

### 7.6 Validation Strategy
- **Field-level** inline errors as the author types (debounced).
- **Block-level** validation runs on save and on scene/content/response delete (to surface dangling references).
- Validator returns `{ ok: false, errors: ScenarioError[] }`; UI maps errors back to scene/content/response IDs to highlight the offending node in the sidebar and auto-focus the first failing field.
- Server-side validation mirrors client rules (defense in depth).

---

**Author**: Frontend Team
**Reviewers**: Lead Engineer, Design, Product
**Linked Tickets**: CC-436
**References**: Articulate Rise – Scenario Block (UI/UX inspiration only; no proprietary assets used)
