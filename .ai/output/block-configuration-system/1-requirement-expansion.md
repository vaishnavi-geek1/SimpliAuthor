# Step 2: AI-Expanded Requirements — Block Configuration System

> **Template:** `SDLC/requirement-intelligence-process/step-2-ai-expanded-requirements.md`
> **Input:** `0-requirement-input.md`

---

## Functional Scenarios

### Scenario 1: Author Opens Configuration Panel for an Image Block
1. Author clicks on an IMAGE block in the lesson editor.
2. The `BlockSettings` sheet slides open (existing behaviour).
3. Author sees two tabs/sections: **"Content"** (existing block editor) and **"Configuration"** (new).
4. Author clicks "Configuration".
5. Author sees:
   - **Common Settings:** Top Padding (slider + number, max 120), Bottom Padding (slider + number, max 120), Corner Radius (slider + number, max 30).
   - **Image-Specific Settings:** Image Width (radio group: Full / Wide / Default).
6. Author drags the Top Padding slider to 48 — the numeric input updates to `48`.
7. Author selects "Wide" for Image Width.
8. Author clicks "Save" — block is updated with `config: { topPadding: 48, bottomPadding: 0, cornerRadius: 0, imageWidth: 'wide' }`.
9. Canvas re-renders the block with the applied config.

### Scenario 2: Author Opens Configuration Panel for an Accordion Block
1. Author opens an ACCORDION block.
2. In the Configuration tab, author sees:
   - **Common Settings:** Top Padding, Bottom Padding, Corner Radius.
   - **Accordion-Specific:** Open Behavior (radio: "Allow multiple open" / "Allow only one open at a time").
3. Author selects "Allow only one open at a time".
4. Author saves — config persists `{ accordionBehavior: 'single' }`.

### Scenario 3: Author Refreshes and Reopens Block
1. Author saves a block with custom config (e.g., topPadding: 60, cornerRadius: 12).
2. Author refreshes the browser.
3. Author reopens the same block settings sheet.
4. The Configuration tab shows `60` in Top Padding and `12` in Corner Radius — values are correctly restored from the saved block data.

### Scenario 4: Author Previews a Lesson
1. Author clicks "Preview" on the lesson.
2. Preview renders each block using the saved `config` values.
3. IMAGE block with `imageWidth: 'wide'` renders at the "wide" width.
4. ACCORDION block with `accordionBehavior: 'single'` only allows one panel open at a time.
5. Padding and corner radius are applied via inline style or CSS class.

### Scenario 5: Block Used in Template
1. An author saves a lesson as a template.
2. The template blocks include their `config` fields.
3. When a new lesson is created from the template, blocks are instantiated with the same config values.

### Scenario 6: Numeric Input Enforcement
1. Author types `150` into the Top Padding numeric input (max: 120).
2. The value is clamped to `120` on blur or submission.
3. Author types `35` into the Corner Radius input (max: 30).
4. The value is clamped to `30`.

---

## Component Specifications

### `BlockConfigPanel` (NEW — Client Component)
**Purpose:** Renders the configuration UI inside the `BlockSettings` sheet for a given block type.

**Props Interface:**
```typescript
interface BlockConfigPanelProps {
  block: Block;
  onConfigChange: (config: BlockConfig) => void;
}
```

**Internal State:**
- `localConfig: BlockConfig` — derived from `block.config` merged with `getDefaultConfig(block.type)`.

**Behavior:**
- On mount: initialize `localConfig` from `block.config ?? getDefaultConfig(block.type)`.
- On any control change: call `onConfigChange(updatedConfig)`.
- All controls are controlled components tied to `localConfig`.

**Sub-Components:**
- `<CommonConfigSection />` — Renders top/bottom padding and corner radius controls.
- `<BlockSpecificConfigSection />` — Renders config controls unique to the block type, resolved via `BLOCK_CONFIG_MAP`.

---

### `CommonConfigSection` (NEW — Client Component)
**Purpose:** Renders the shared padding and corner radius sliders for any block.

**Props:**
```typescript
interface CommonConfigSectionProps {
  topPadding: number;
  bottomPadding: number;
  cornerRadius: number;
  onChange: (field: 'topPadding' | 'bottomPadding' | 'cornerRadius', value: number) => void;
}
```

**Controls:**
- Radix UI `Slider` (range: 0–120 for padding, 0–30 for cornerRadius)
- HTML `<input type="number">` synced bidirectionally with slider

---

### `BlockSpecificConfigSection` (NEW — Client Component)
**Purpose:** Dynamically renders configuration controls specific to the block type.

**Props:**
```typescript
interface BlockSpecificConfigSectionProps {
  blockType: BlockType;
  config: BlockConfig;
  onChange: (updates: Partial<BlockConfig>) => void;
}
```

**Behavior:**
- Looks up `BLOCK_CONFIG_MAP[blockType]` to determine which config fields to show.
- Renders nothing if no specific config is defined for the block type.

---

### `getDefaultConfig(type: BlockType): BlockConfig` (NEW — Utility)
**Purpose:** Returns the predefined default configuration for a given block type.

**Location:** `src/features/editor/utils/blockConfigDefaults.ts`

**Example:**
```typescript
export function getDefaultConfig(type: BlockType): BlockConfig {
  const common = { topPadding: 0, bottomPadding: 0, cornerRadius: 0 };
  switch (type) {
    case 'IMAGE':
      return { ...common, imageWidth: 'default' };
    case 'ACCORDION':
      return { ...common, accordionBehavior: 'multiple' };
    case 'ACTION_BUTTON':
      return { ...common, buttonAlignment: 'center' };
    // ... all block types
    default:
      return common;
  }
}
```

---

## Component Configuration Matrix

The following table summarizes which configuration options apply to each block type (derived from the Articulate reference documents):

| Block Type | Top Pad | Bot Pad | Corner Radius | Image Width | Alignment | Behavior | Other |
|---|---|---|---|---|---|---|---|
| TEXT | ✅ | ✅ | ✅ | — | — | — | — |
| HEADING_ONLY | ✅ | ✅ | ✅ | — | Text Align | — | — |
| SUBHEADING_ONLY | ✅ | ✅ | ✅ | — | Text Align | — | — |
| HEADING_TEXT | ✅ | ✅ | ✅ | — | Text Align | — | — |
| TEXT_WITH_SUBHEADING | ✅ | ✅ | ✅ | — | Text Align | — | — |
| SUMMARY | ✅ | ✅ | ✅ | — | — | — | — |
| ANNOUNCEMENT | ✅ | ✅ | ✅ | — | — | Style (Info/Warning/Success/Error) | — |
| ANNOUNCEMENT_NOTE | ✅ | ✅ | ✅ | — | — | Style | — |
| IMAGE | ✅ | ✅ | ✅ | Full/Wide/Default | — | — | Alt text enforced |
| BANNER_IMAGE | ✅ | ✅ | ✅ | Full/Wide/Default | — | — | — |
| IMAGE_CAROUSEL | ✅ | ✅ | ✅ | — | — | Autoplay, Interval | — |
| INTERACTIVE_IMAGE | ✅ | ✅ | ✅ | Full/Wide/Default | — | — | — |
| VIDEO | ✅ | ✅ | ✅ | Full/Wide/Default | — | Autoplay, Show Controls | — |
| TWO_COLUMN_IMAGE | ✅ | ✅ | ✅ | — | — | — | Gap control |
| THREE_COLUMN_IMAGE | ✅ | ✅ | ✅ | — | — | — | Gap control |
| IMAGE_GRID | ✅ | ✅ | ✅ | — | — | — | Grid gap |
| AUDIO_PLAYER | ✅ | ✅ | ✅ | — | — | Autoplay | — |
| QUOTE | ✅ | ✅ | ✅ | — | — | — | — |
| QUOTE_LARGE_TEXT | ✅ | ✅ | ✅ | — | — | — | — |
| QUOTE_BOXED | ✅ | ✅ | ✅ | — | — | — | Border color |
| QUOTE_CAROUSEL | ✅ | ✅ | ✅ | — | — | Autoplay, Interval | — |
| QUOTE_WITH_IMAGE | ✅ | ✅ | ✅ | — | — | — | — |
| BULLETED_LIST | ✅ | ✅ | ✅ | — | — | — | — |
| NUMBERED_LIST | ✅ | ✅ | ✅ | — | — | — | — |
| CHECKBOX_LIST | ✅ | ✅ | ✅ | — | — | — | — |
| ACCORDION | ✅ | ✅ | ✅ | — | — | Single/Multiple open | — |
| TAB | ✅ | ✅ | ✅ | — | — | Tab Orientation (H/V) | — |
| QUIZ | ✅ | ✅ | ✅ | — | — | Show feedback, Retry | — |
| SORT_AND_LEARN | ✅ | ✅ | ✅ | — | — | — | — |
| FLASH_CARDS_GRID | ✅ | ✅ | ✅ | — | — | Flip animation | — |
| FLASH_CARDS_STACK | ✅ | ✅ | ✅ | — | — | Flip animation | — |
| BAR_CHART / LINE_CHART / PIE_CHART | ✅ | ✅ | ✅ | — | — | Show legend, Show labels | — |
| ACTION_BUTTON | ✅ | ✅ | ✅ | — | Left/Center/Right | — | — |
| ACTION_BUTTON_GROUP | ✅ | ✅ | ✅ | — | Left/Center/Right | Stack/Inline | — |
| TIMELINE_VIEW | ✅ | ✅ | ✅ | — | — | Orientation (H/V) | — |
| STEP_FLOW | ✅ | ✅ | ✅ | — | — | — | — |
| TABLE | ✅ | ✅ | ✅ | — | — | — | Striped rows toggle |
| CODE_EXAMPLE | ✅ | ✅ | ✅ | — | — | Show copy button | Language selector |
| RESOURCE_FILE | ✅ | ✅ | ✅ | — | — | Allow download toggle | — |
| EMBED | ✅ | ✅ | ✅ | Full/Wide/Default | — | — | — |
| SCENARIO | ✅ | ✅ | ✅ | — | — | — | — |
| TWO_COLUMN_TEXT | ✅ | ✅ | ✅ | — | — | — | Column gap |
| THREE_COLUMN_TEXT | ✅ | ✅ | ✅ | — | — | — | Column gap |

---

## API Integration

### Block Data Shape (Updated)
The `Block` object needs a `config` field:
```typescript
// BEFORE
export interface Block {
  id: string;
  type: BlockType;
  content: any;
  moduleId?: string;
}

// AFTER
export interface Block {
  id: string;
  type: BlockType;
  content: any;
  config?: BlockConfig;  // NEW — optional for backwards compatibility
  moduleId?: string;
}
```

### Backend API Contract
- **PATCH /api/lessons/{lessonId}/blocks/{blockId}** — The `config` field is included in the block payload.
- No new endpoints required — config is part of the block payload.
- Backend must persist the `config` field without modification (opaque JSON).
- **GET /api/lessons/{lessonId}** — Returns blocks including `config` fields.

### Error Handling
- If `config` is missing or null on load, `getDefaultConfig(type)` is used as fallback.
- If a config value is out of range (e.g., padding > 120 from legacy data), it is clamped on load.

---

## Form Specifications

### Configuration Form Controls

#### Slider + Numeric Input (Padding / Corner Radius)
```typescript
interface SliderNumberInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}
```
- Radix `Slider` component for drag interaction.
- `<input type="number" min={min} max={max}>` synced with slider value.
- On blur of numeric input: clamp value to [min, max].
- On slider change: update numeric input in real time.

#### Radio Group (Alignment, Image Width, Behavior)
```typescript
interface RadioOptionGroupProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}
```

#### Toggle Switch (Boolean options)
- Use Radix `Switch` component.
- Label on the left, switch on the right.

---

## State Management

### Local State Pattern (within `BlockSettings`)
```typescript
// In BlockSettings component
const [localConfig, setLocalConfig] = useState<BlockConfig>(
  () => mergeWithDefaults(block?.config, getDefaultConfig(block?.type))
);

// When user changes config
const handleConfigChange = (updates: Partial<BlockConfig>) => {
  setLocalConfig(prev => ({ ...prev, ...updates }));
};

// When user saves block
const saveBlock = () => {
  onBlockUpdate({ ...localBlock, config: localConfig });
};
```

### No Global State Required
Config is managed locally in `BlockSettings` and persisted via the existing `onBlockUpdate` → API save flow. No new context providers are needed.

---

## Error Handling Strategy

| Error Scenario | Handling |
|---|---|
| Config field missing from API response | Use `getDefaultConfig(type)` as fallback |
| Numeric value exceeds max | Clamp to max on blur/change |
| Unknown block type in config map | Render only Common Settings |
| API save failure | Existing toast error handler covers this |
| Legacy block without config field | Treat as all-defaults; no migration needed |

---

## Performance Optimization

- **Debounce slider updates:** Debounce `handleConfigChange` by ~100ms so that rapid slider drags don't trigger re-renders on the parent block list.
- **Memoize `getDefaultConfig`:** Since it is a pure function, results can be memoized per block type.
- **Lazy-load `BlockConfigPanel`:** Use `React.lazy` to code-split the configuration UI — it's only needed when the settings sheet is open.
- **No API call on config change:** Config changes are only sent to the API when the user explicitly clicks "Save" — not on every slider drag.

---

## Accessibility Implementation

- Radix UI `Slider` is fully keyboard accessible (arrow keys to adjust value).
- All form controls have associated `<label>` elements with `htmlFor`.
- Radio groups use `<fieldset>` + `<legend>` pattern.
- Numeric inputs have `aria-describedby` pointing to validation messages.
- Section headings use appropriate heading levels within the sheet.
- Color is not the sole indicator of state (icons + text labels also used).

---

## Testing Requirements

### Unit Tests
- `getDefaultConfig(type)` returns correct defaults for all 33+ block types.
- `mergeWithDefaults(config, defaults)` correctly merges partial config with defaults.
- `SliderNumberInput` clamps values to [min, max] correctly.
- `BlockConfigPanel` renders only applicable controls for each block type.

### Integration Tests
- Block save with `config` field persists and reloads correctly.
- Template creation includes block `config` data.

### E2E Tests (Playwright)
- Open IMAGE block → change top padding → save → reload → verify value persists.
- Open ACCORDION block → set single-open behavior → preview → verify single-open works.

---

## Implementation Plan

### Phase 1: Foundation (Days 1-2)
- Add `config?: BlockConfig` to `Block` interface.
- Create `BlockConfig` TypeScript types for all block types.
- Create `getDefaultConfig` utility.
- Create `BlockConfigPanel` component shell.
- Integrate `BlockConfigPanel` as a tab/section in `BlockSettings`.

### Phase 2: Common Controls (Day 3)
- Implement `CommonConfigSection` with padding and corner radius.
- Wire common config to block render (apply via inline style or CSS vars).
- Test save/load cycle for common config.

### Phase 3: Block-Specific Controls (Days 4-8)
- Implement specific config controls for all block types per the reference matrix.
- Apply specific config in each block's preview renderer.

### Phase 4: Testing & Polish (Days 9-10)
- Write unit tests.
- Visual QA against Articulate reference screenshots.
- Fix regressions; finalize.

---

**Template Version:** 1.0
**Feature:** Block Configuration System
**Created:** May 2026
**Based on:** `.ai/SDLC/requirement-intelligence-process/step-2-ai-expanded-requirements.md`
