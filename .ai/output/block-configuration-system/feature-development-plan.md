# Feature Development Plan
# Block-Level Configuration System

> **Status:** Ready for Development
> **Estimated Effort:** ~10.5 days
> **Priority:** High
> **References:** Steps 0–5 in `.ai/output/block-configuration-system/`

---

## 1. Feature Summary

Add a **Configuration Panel** to all ~33 authoring block types in the SimpliAuthor lesson editor.

Authors can control:
- **Common settings** (every block): Top Padding (0–120), Bottom Padding (0–120), Corner Radius (0–30)
- **Block-specific settings**: image width, alignment, behavior controls, toggles — only shown for applicable blocks

Settings are saved with the block, survive page refresh, and render correctly in editor, lesson preview, and template preview.

---

## 2. Scope — All Blocks & Their Specific Config

| Block Type(s) | Specific Config |
|---|---|
| TEXT, SUMMARY, QUOTE variants, STEP_FLOW, SORT_AND_LEARN, SCENARIO | Common only |
| HEADING_ONLY, SUBHEADING_ONLY, HEADING_TEXT, TEXT_WITH_SUBHEADING | Text Alignment |
| ANNOUNCEMENT, ANNOUNCEMENT_NOTE | Style (Info / Warning / Success / Error) |
| IMAGE, BANNER_IMAGE, INTERACTIVE_IMAGE, EMBED | Width (Full / Wide / Default) |
| VIDEO | Width, Autoplay, Show Controls |
| AUDIO_PLAYER | Autoplay |
| IMAGE_CAROUSEL, QUOTE_CAROUSEL | Autoplay, Interval |
| TWO/THREE_COLUMN_TEXT | Column Gap |
| TWO/THREE_COLUMN_IMAGE, IMAGE_GRID | Image Gap |
| ACCORDION | Open Behavior (Single / Multiple) |
| TAB | Orientation (Horizontal / Vertical) |
| QUIZ | Show Feedback, Allow Retry |
| FLASH_CARDS_GRID, FLASH_CARDS_STACK | Flip Animation (H / V) |
| BAR/LINE/PIE/TREND/DISTRIBUTION CHART | Show Legend, Show Labels |
| ACTION_BUTTON | Button Alignment (Left / Center / Right) |
| ACTION_BUTTON_GROUP | Alignment + Layout (Stack / Inline) |
| TIMELINE_VIEW | Orientation (Horizontal / Vertical) |
| TABLE | Striped Rows |
| CODE_EXAMPLE | Show Copy Button |
| RESOURCE_FILE | Allow Download |

---

## 3. Architecture Decisions

| Decision | Choice | Reason |
|---|---|---|
| Config stored | In `Block.config` field | Consistent with existing block payload; no new API endpoints |
| State management | Local state in `BlockSettings` | Config is block-scoped; no global state needed |
| When config is applied | Only on "Save" click | Matches existing UX pattern; avoids accidental live changes |
| Missing config fallback | `getDefaultConfig(type)` | Backwards compatible with legacy blocks |
| UI location | New "Configuration" tab alongside existing "Content" tab | Keeps content editing clean; config is discoverable |
| Slider control | Radix UI Slider | Already in project; keyboard accessible |

---

## 4. New Files to Create

```
src/
├── types/course.ts                              [MODIFY] Add config?: BlockConfig to Block
│
└── features/editor/
    ├── utils/
    │   ├── blockConfigTypes.ts                  [NEW] All BlockConfig TypeScript interfaces
    │   ├── blockConfigDefaults.ts               [NEW] getDefaultConfig(type) utility
    │   └── blockConfigUtils.ts                  [NEW] mergeWithDefaults, clampConfigValue
    ├── hooks/
    │   └── useBlockConfig.ts                    [NEW] Resolves config with defaults
    └── components/blocks/
        ├── blockSetting.tsx                     [MODIFY] Add config tab + localConfig state
        ├── blockEditor.tsx                      [MODIFY] Pass config to preview renderers
        └── config/                              [NEW DIRECTORY]
            ├── BlockConfigPanel.tsx
            ├── CommonConfigSection.tsx
            ├── BlockSpecificConfigSection.tsx
            ├── SliderNumberInput.tsx
            ├── RadioOptionGroup.tsx
            ├── ToggleOption.tsx
            └── specific/
                ├── ImageConfig.tsx
                ├── VideoConfig.tsx
                ├── AccordionConfig.tsx
                ├── TabConfig.tsx
                ├── ButtonConfig.tsx
                ├── AnnouncementConfig.tsx
                ├── CarouselConfig.tsx
                ├── ChartConfig.tsx
                ├── QuizConfig.tsx
                ├── FlashCardConfig.tsx
                ├── TableConfig.tsx
                ├── CodeConfig.tsx
                ├── AudioConfig.tsx
                ├── ResourceConfig.tsx
                ├── ColumnConfig.tsx
                ├── TimelineConfig.tsx
                └── EmbedConfig.tsx
```

---

## 5. Key TypeScript Interfaces

### Block (Modified)
```typescript
// src/types/course.ts
export interface Block {
  id: string;
  type: BlockType;
  content: any;
  config?: BlockConfig;   // ← NEW (optional, backwards-compatible)
  moduleId?: string;
  contentJson?: any;
}
```

### Config Types (New)
```typescript
// src/features/editor/utils/blockConfigTypes.ts

export interface CommonBlockConfig {
  topPadding: number;     // 0–120
  bottomPadding: number;  // 0–120
  cornerRadius: number;   // 0–30
}

export interface ImageBlockConfig extends CommonBlockConfig {
  imageWidth: 'full' | 'wide' | 'default';
}

export interface AccordionBlockConfig extends CommonBlockConfig {
  accordionBehavior: 'single' | 'multiple';
}

export interface ButtonBlockConfig extends CommonBlockConfig {
  buttonAlignment: 'left' | 'center' | 'right';
}

export interface VideoBlockConfig extends CommonBlockConfig {
  videoWidth: 'full' | 'wide' | 'default';
  autoplay: boolean;
  showControls: boolean;
}

// ... (similar for each block-specific config)

export type BlockConfig =
  | CommonBlockConfig
  | ImageBlockConfig
  | AccordionBlockConfig
  | ButtonBlockConfig
  | VideoBlockConfig
  | /* all others */;
```

### Core Utilities
```typescript
// blockConfigDefaults.ts
export function getDefaultConfig(type: BlockType): BlockConfig {
  const common = { topPadding: 0, bottomPadding: 0, cornerRadius: 0 };
  switch (type) {
    case 'IMAGE': return { ...common, imageWidth: 'default' };
    case 'ACCORDION': return { ...common, accordionBehavior: 'multiple' };
    case 'ACTION_BUTTON': return { ...common, buttonAlignment: 'center' };
    // ... all block types
    default: return common;
  }
}

// blockConfigUtils.ts
export function mergeWithDefaults(
  saved: Partial<BlockConfig> | undefined | null,
  defaults: BlockConfig
): BlockConfig {
  return { ...defaults, ...saved };
}

export function clampConfigValue(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
```

---

## 6. State Flow in `BlockSettings`

```typescript
// New state alongside existing localBlock
const [localConfig, setLocalConfig] = useState<BlockConfig>(
  () => mergeWithDefaults(block?.config, getDefaultConfig(block?.type ?? 'TEXT'))
);

// Reset when block changes
useEffect(() => {
  if (isOpen) {
    setLocalConfig(mergeWithDefaults(block?.config, getDefaultConfig(block?.type ?? 'TEXT')));
  }
}, [block, isOpen]);

// Handler passed to BlockConfigPanel
const handleConfigChange = useCallback((updates: Partial<BlockConfig>) => {
  setLocalConfig(prev => ({ ...prev, ...updates }));
}, []);

// Merge config when saving
const saveBlock = () => {
  const blockToSave = { ...localBlock, config: localConfig };
  onBlockUpdate(blockToSave);
  // ... existing validation & save logic unchanged
};
```

---

## 7. UI Layout

```
┌──────────────────────────────────────────┐
│  [Block Name] Settings               ✕  │
├──────────────────────────────────────────┤
│  [ Content ]    [ Configuration ← ]      │  ← new tab
├──────────────────────────────────────────┤
│  ── SPACING ──────────────────────────   │
│  Top Padding     ━━━●━━━━━━━━━   [48]   │
│  Bottom Padding  ●━━━━━━━━━━━━   [ 0]   │
│  ── STYLE ────────────────────────────   │
│  Corner Radius   ━━●━━━━━━━━━━   [ 8]   │
│  ── [BLOCK-SPECIFIC SECTION] ─────────   │
│  (e.g. Image Width: ○Full ●Wide ○Default)│
├──────────────────────────────────────────┤
│  [Cancel]            [Save Changes]      │
└──────────────────────────────────────────┘
```

---

## 8. Preview Rendering

Every block preview component consumes `block.config` via `useBlockConfig`:

```typescript
// src/features/editor/hooks/useBlockConfig.ts
export function useBlockConfig(block: Block): BlockConfig {
  return useMemo(
    () => mergeWithDefaults(block.config, getDefaultConfig(block.type)),
    [block.type, block.config]
  );
}

// Usage in any preview component
function ImageBlockPreview({ block }: { block: Block }) {
  const config = useBlockConfig(block);

  return (
    <div style={{
      paddingTop: config.topPadding,
      paddingBottom: config.bottomPadding,
      borderRadius: config.cornerRadius,
    }}>
      <img className={imageWidthClass((config as ImageBlockConfig).imageWidth)} ... />
    </div>
  );
}
```

---

## 9. Implementation Phases

### Phase 1 — Foundation (Days 1–2)
**Goal:** Config infrastructure in place; Common Settings visible in all block panels.

- [ ] Add `config?: BlockConfig` to `Block` interface in `course.ts`
- [ ] Create `blockConfigTypes.ts` — all interfaces
- [ ] Create `blockConfigDefaults.ts` — `getDefaultConfig()` for all 33+ types
- [ ] Create `blockConfigUtils.ts` — `mergeWithDefaults`, `clampConfigValue`
- [ ] Create `useBlockConfig.ts` hook
- [ ] Create `SliderNumberInput.tsx` — Radix Slider + number input
- [ ] Create `RadioOptionGroup.tsx`
- [ ] Create `ToggleOption.tsx`
- [ ] Create `CommonConfigSection.tsx`
- [ ] Create `BlockConfigPanel.tsx` (shell — common only)
- [ ] Integrate Configuration tab into `blockSetting.tsx`
- [ ] Wire `localConfig` state + `saveBlock` update

**✅ Checkpoint:** Config tab visible for all blocks; Common Settings save/reload correctly.

---

### Phase 2 — Block-Specific Controls (Days 3–6)
**Goal:** Every block type shows its applicable specific config controls.

- [ ] `ImageConfig.tsx` → IMAGE, BANNER_IMAGE, INTERACTIVE_IMAGE
- [ ] `VideoConfig.tsx` → VIDEO
- [ ] `AudioConfig.tsx` → AUDIO_PLAYER
- [ ] `AccordionConfig.tsx` → ACCORDION
- [ ] `TabConfig.tsx` → TAB
- [ ] `ButtonConfig.tsx` → ACTION_BUTTON, ACTION_BUTTON_GROUP
- [ ] `AnnouncementConfig.tsx` → ANNOUNCEMENT, ANNOUNCEMENT_NOTE
- [ ] `CarouselConfig.tsx` → IMAGE_CAROUSEL, QUOTE_CAROUSEL
- [ ] `ChartConfig.tsx` → BAR/LINE/PIE/TREND/DISTRIBUTION CHART
- [ ] `QuizConfig.tsx` → QUIZ
- [ ] `FlashCardConfig.tsx` → FLASH_CARDS_GRID, FLASH_CARDS_STACK
- [ ] `TableConfig.tsx` → TABLE
- [ ] `CodeConfig.tsx` → CODE_EXAMPLE
- [ ] `ResourceConfig.tsx` → RESOURCE_FILE
- [ ] `ColumnConfig.tsx` → TWO/THREE_COLUMN_TEXT
- [ ] `TimelineConfig.tsx` → TIMELINE_VIEW
- [ ] `EmbedConfig.tsx` → EMBED
- [ ] Wire all into `BlockSpecificConfigSection.tsx` lookup map

**✅ Checkpoint:** Every block shows correct specific settings; no wrong options on wrong blocks.

---

### Phase 3 — Preview Rendering (Days 7–9)
**Goal:** All block preview components apply `block.config` when rendering.

- [ ] Update each block preview component to call `useBlockConfig(block)`
- [ ] Apply `paddingTop`, `paddingBottom`, `borderRadius` on block wrapper
- [ ] Apply block-specific styles (imageWidth CSS class, alignment class, etc.)
- [ ] Verify in editor view, lesson preview, lesson template preview, course template preview

**✅ Checkpoint:** Configured blocks render correctly in all preview contexts.

---

### Phase 4 — Testing & QA (Days 10–11)
**Goal:** All tests pass; visual parity with Articulate reference screenshots.

- [ ] Unit tests: `getDefaultConfig`, `mergeWithDefaults`, `clampConfigValue`, `SliderNumberInput`
- [ ] Unit tests: `BlockConfigPanel` renders correct controls per block type
- [ ] Integration tests: save block with config → API payload includes config; reload → values restored
- [ ] E2E (Playwright): IMAGE block → set padding + image width → save → reload → verify
- [ ] E2E: ACCORDION → single-open → preview → verify behavior
- [ ] E2E: Multiple blocks maintain independent configs
- [ ] Visual QA against Articulate reference screenshots (`.ai/input/blocks/`)
- [ ] Accessibility audit: keyboard nav, ARIA labels, focus management
- [ ] No regressions in existing block save/edit/preview flows

**✅ Checkpoint:** All acceptance criteria verified; no regressions.

---

## 10. Acceptance Criteria

- [ ] Each block shows only applicable config options — no wrong options shown
- [ ] Top/Bottom Padding: max value enforced at 120
- [ ] Corner Radius: max value enforced at 30
- [ ] Config saves with block on "Save"
- [ ] Config persists after page refresh
- [ ] Config is restored when block settings reopened
- [ ] Config renders correctly in editor view
- [ ] Config renders correctly in lesson preview
- [ ] Config renders correctly in lesson template preview
- [ ] Config renders correctly in course template preview
- [ ] Multiple blocks retain independent configs
- [ ] No regressions in existing block editing or saving

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| `blockSetting.tsx` already 900+ lines | Extract `BlockConfigPanel` as separate component — never inline config logic |
| Backend may strip unknown `config` field | Confirm with backend team before Phase 3; add integration test |
| 33+ preview components need updating | Use shared `useBlockConfig` hook; update all in Phase 3 systematically |
| Slider performance jank | Local state only; no canvas re-render until Save clicked |
| Default values diverge from reference specs | Single source of truth: `blockConfigDefaults.ts` |

---

## 12. Reference Documents

| Document | Path |
|---|---|
| Requirement Input | `.ai/output/block-configuration-system/0-requirement-input.md` |
| Expanded Requirements + Config Matrix | `.ai/output/block-configuration-system/1-requirement-expansion.md` |
| Impact Analysis + File List | `.ai/output/block-configuration-system/2-impact-analysis.md` |
| Test Scenarios (34 unit + E2E) | `.ai/output/block-configuration-system/3-test-scenarios.md` |
| Solution Design + Code Stubs | `.ai/output/block-configuration-system/4-solution-design.md` |
| User Flows + Wireframes | `.ai/output/block-configuration-system/5-user-flow-and-wireframes.md` |
| Frontend Rules | `.ai/rules/frontend-rules.md` |
| Articulate Config Screenshots | `.ai/input/blocks/Articulate block level configuration screenshots.docx` |
| Articulate Config Matrix | `.ai/input/blocks/Articulate block level configuration.xlsx` |
| Articulate Config Summary | `.ai/input/blocks/Articulate block configuration summary.docx` |

---

**Plan Version:** 1.0
**Feature:** Block Configuration System
**Created:** May 2026
**Ready to implement:** Start with Phase 1

---

## Addendum: Additional Sub-Features

> **Added:** May 2026 — based on updated requirements.

---

## Sub-Feature A: Block Style Panel (Background Styling)

### What It Is
A **Style icon button** (🎨) appears inline on each block in the lesson editor canvas, beside the existing pencil icon. Clicking it opens a `BlockStylePanel` popover that lets authors configure the block's visual background.

### Background Options
| Option | Behavior |
|---|---|
| Light / Gray / Dark / Black | Preset background colors |
| Theme / Theme Tint | Course theme colors |
| Custom | HEX input + color picker; Auto/Light/Dark contrast mode |
| Image | Upload/Replace/Crop image; Light/Dark overlay + opacity (0–100%) |

### Updated `Block` Type
```typescript
export interface Block {
  // ... existing fields
  config?: BlockConfig;
  style?: BlockStyle;   // NEW
}

export interface BlockStyle {
  backgroundType: 'light' | 'gray' | 'theme' | 'theme-tint' | 'dark' | 'black' | 'custom' | 'image';
  customColor?: string;
  contrastMode?: 'auto' | 'light' | 'dark';
  backgroundImage?: { fileId: string; url: string };
  overlayType?: 'light' | 'dark';
  overlayOpacity?: number; // 0–100
}
```

### New Files
```
src/features/editor/
├── utils/
│   ├── blockStyleTypes.ts         [NEW]
│   └── blockStyleUtils.ts         [NEW] getAutoContrast(), applyBlockStyle()
├── hooks/
│   └── useBlockStyle.ts           [NEW] Returns CSS props from block.style
└── components/blocks/
    └── style/                     [NEW DIRECTORY]
        ├── BlockStylePanel.tsx
        ├── ColorSwatchGroup.tsx
        ├── CustomColorPicker.tsx
        ├── ContrastSelector.tsx
        ├── ImageBackgroundPicker.tsx
        └── OverlayControls.tsx
```

### Modified Files
- `src/types/course.ts` — Add `style?: BlockStyle` to `Block`
- `SortableBlockItem.tsx` — Add 🎨 style button beside pencil icon
- All block preview components — Apply `useBlockStyle(block)` to block wrapper

### Implementation Phase (Days 12–15)
- [ ] Create `blockStyleTypes.ts` + `blockStyleUtils.ts` + `useBlockStyle.ts`
- [ ] Create `BlockStylePanel.tsx` + all sub-components
- [ ] Add style button to `SortableBlockItem.tsx`
- [ ] Apply `useBlockStyle` in all block preview wrappers
- [ ] Wire `block.style` into lesson save/load API
- [ ] Test all 8 background types + overlay + custom color

### Acceptance Criteria
- [ ] Style button (🎨) visible beside pencil on block hover
- [ ] All 8 background types are selectable and render correctly
- [ ] Custom HEX color with Auto/Light/Dark contrast works
- [ ] Auto contrast achieves 4.5:1 WCAG ratio
- [ ] Image background supports Upload, Replace, Crop
- [ ] Light/Dark overlay with opacity (0–100%) works
- [ ] Dark overlay → text becomes lighter; Light overlay → text darker
- [ ] Block style persists on save and renders in preview

---

## Sub-Feature B: Enhanced TinyMCE Text Formatting Toolbar

### What It Is
The existing TinyMCE rich-text editor toolbar is enhanced with the full set of formatting controls needed for professional course authoring.

### Full Toolbar Controls

| Control | Detail |
|---|---|
| ✨ Edit with AI | Opens AI Assistant with selected text |
| Bold, Italic, Underline, Strikethrough | Standard inline formatting |
| Subscript, Superscript | X₁, X¹ |
| **Font Size** | Range: 6–144pt; Default: 17pt |
| **Line Height** | Range: 1–4 |
| **Letter Spacing** | Range: -2 to 10 |
| Color | Font color + text background color (HEX picker) |
| URL / Hyperlink | Insert link on selected text |
| Paragraph Format | H1–H6 + Normal |
| Align | Left / Center / Right / Justify |
| Ordered List / Bulleted List | Standard lists |
| **Bullet Styles** | Color + size of bullets/numbers |
| Decrease/Increase Indent | Paragraph indent |
| **Math Equation** | LaTeX editor dialog (√) |
| Select All | Select all text in block |
| Clear Formatting | Remove all inline styles |
| Undo / Redo | Format history |

### Files to Modify
- TinyMCE config file (locate in `src/lib/` or shared `RichTextEditor` component)
- `blockEditor.tsx` (if toolbar config is inline)

### New Package Required
```
@wiris/mathtype-tinymce6   (or tinymce-mathjax as fallback)
```
> Verify TinyMCE version compatibility before installing.

### Implementation Phase (Days 15–16)
- [ ] Locate existing TinyMCE init config file
- [ ] Research + install LaTeX math plugin (verify TinyMCE version compatibility)
- [ ] Update `plugins` and `toolbar` config strings
- [ ] Set `font_size_formats` (6–144pt, default 17pt)
- [ ] Set `line_height_formats` (1–4)
- [ ] Register "Edit with AI" custom button (`aidraft`)
- [ ] Test all toolbar controls end-to-end
- [ ] Test math equation insert + save + preview render

### Acceptance Criteria
- [ ] All 18 toolbar controls visible and functional
- [ ] Font Size range 6–144pt, default 17pt on body text
- [ ] Line Height (1–4) and Letter Spacing (-2 to 10) work
- [ ] Math equation inserts and renders in preview
- [ ] "Edit with AI" launches existing AI Assistant panel
- [ ] Bullet Styles color/size works
- [ ] Undo/Redo work after any formatting action
- [ ] All formatting persists on save and shows in lesson preview

---

## Updated Total Effort Estimate

| Feature | Estimate |
|---|---|
| Block Configuration Panel (33 blocks) | ~10.5 days |
| Block Style Panel (Sub-Feature A) | ~4 days |
| Enhanced TinyMCE Toolbar (Sub-Feature B) | ~1.5 days |
| **Total** | **~16 days** |
