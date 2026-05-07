# Step 5: Solution Design Document — Block Configuration System

> **Template:** `SDLC/requirement-intelligence-process/step-5-solution-design.md`
> **Input:** Steps 1–4

---

## 1. Architectural Overview

The Block Configuration System adds a **configuration layer** to the existing SimpliAuthor block editing framework without disrupting existing content editing functionality.

The architecture follows the existing patterns in the codebase:
- **Sheet-based settings UI** (`BlockSettings`) hosts both the existing `BlockEditor` (content) and the new `BlockConfigPanel` (configuration).
- **Local state** within `BlockSettings` manages the in-progress config; config is only persisted when the user clicks "Save".
- **Config is stored with the block** — it is part of the `Block` object's `config` field and saved/loaded via the existing lesson API.
- **Preview rendering** consumes the `config` field from each block to apply CSS classes or inline styles.

### How It Integrates

```
Editor Canvas
    ↓ user clicks block
BlockSettings (Sheet)
    ├── [Content Tab]  →  BlockEditor (existing, unchanged)
    └── [Config Tab]   →  BlockConfigPanel (NEW)
                               ├── CommonConfigSection
                               └── BlockSpecificConfigSection
                                         └── [Specific Config Components per block type]

    [Save] → onBlockUpdate({ ...block, config: localConfig })
                 → Lesson State updated
                   → API persists block with config field

Preview Renderer
    → useBlockConfig(block) resolves config with defaults
    → Applies padding, corner radius, image width, etc.
```

---

## 2. Component Specification

### `BlockSettings` (MODIFIED — existing `blockSetting.tsx`)
**Type:** Client Component
**Responsibilities:**
- Host both Content and Configuration sections (tabs or sectioned layout matching existing UI).
- Manage `localConfig` state alongside existing `localBlock` state.
- On Save: merge `localConfig` into block and call `onBlockUpdate`.

**New State:**
```typescript
const [localConfig, setLocalConfig] = useState<BlockConfig>(
  () => mergeWithDefaults(block?.config, getDefaultConfig(block?.type ?? 'TEXT'))
);
```

**New Handler:**
```typescript
const handleConfigChange = useCallback((updates: Partial<BlockConfig>) => {
  setLocalConfig(prev => ({ ...prev, ...updates }));
}, []);
```

**Updated `saveBlock`:**
```typescript
const blockToSave: Block = { ...localBlock, config: localConfig };
onBlockUpdate(blockToSave);
```

---

### `BlockConfigPanel` (NEW — Client Component)
**Location:** `src/features/editor/components/blocks/config/BlockConfigPanel.tsx`
**Type:** Client Component (`'use client'`)
**Responsibilities:** Render the complete configuration UI for a given block.

**Props Interface:**
```typescript
interface BlockConfigPanelProps {
  block: Block;
  onConfigChange: (updates: Partial<BlockConfig>) => void;
}
```

**Internal State:** None — pure controlled component. Config state lives in `BlockSettings`.

**Render Logic:**
```typescript
export function BlockConfigPanel({ block, onConfigChange }: BlockConfigPanelProps) {
  const config = useBlockConfig(block); // Returns resolved config (saved + defaults)

  return (
    <div className="flex flex-col gap-6 p-4">
      <CommonConfigSection
        topPadding={config.topPadding}
        bottomPadding={config.bottomPadding}
        cornerRadius={config.cornerRadius}
        onChange={(field, value) => onConfigChange({ [field]: value })}
      />
      <BlockSpecificConfigSection
        blockType={block.type}
        config={config}
        onChange={onConfigChange}
      />
    </div>
  );
}
```

---

### `CommonConfigSection` (NEW)
**Location:** `src/features/editor/components/blocks/config/CommonConfigSection.tsx`

**Props:**
```typescript
interface CommonConfigSectionProps {
  topPadding: number;
  bottomPadding: number;
  cornerRadius: number;
  onChange: (field: 'topPadding' | 'bottomPadding' | 'cornerRadius', value: number) => void;
}
```

**Render:**
```typescript
<section>
  <h3 className="text-sm font-medium text-muted-foreground mb-3">Spacing</h3>
  <SliderNumberInput label="Top Padding" value={topPadding} min={0} max={120}
    onChange={(v) => onChange('topPadding', v)} />
  <SliderNumberInput label="Bottom Padding" value={bottomPadding} min={0} max={120}
    onChange={(v) => onChange('bottomPadding', v)} />
  <h3 className="text-sm font-medium text-muted-foreground mb-3 mt-4">Style</h3>
  <SliderNumberInput label="Corner Radius" value={cornerRadius} min={0} max={30}
    onChange={(v) => onChange('cornerRadius', v)} />
</section>
```

---

### `SliderNumberInput` (NEW — Shared Control)
**Location:** `src/features/editor/components/blocks/config/SliderNumberInput.tsx`

**Props:**
```typescript
interface SliderNumberInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string; // e.g., "px"
  onChange: (value: number) => void;
}
```

**Implementation:**
```typescript
export function SliderNumberInput({ label, value, min, max, step = 1, unit = 'px', onChange }: SliderNumberInputProps) {
  const id = useId();
  
  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseInt(e.target.value, 10);
    if (!isNaN(parsed)) {
      onChange(Math.min(max, Math.max(min, parsed)));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <div className="flex items-center gap-1">
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={handleNumberChange}
            className="w-16 h-7 text-center text-sm border rounded px-1"
          />
          {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
        </div>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
      />
    </div>
  );
}
```

---

### `BlockSpecificConfigSection` (NEW)
**Location:** `src/features/editor/components/blocks/config/BlockSpecificConfigSection.tsx`

**Dispatch Logic (using a lookup map):**
```typescript
const SPECIFIC_CONFIG_MAP: Partial<Record<string, React.ComponentType<SpecificConfigProps>>> = {
  'IMAGE': ImageConfig,
  'BANNER_IMAGE': ImageConfig,
  'INTERACTIVE_IMAGE': ImageConfig,
  'VIDEO': VideoConfig,
  'ACCORDION': AccordionConfig,
  'TAB': TabConfig,
  'ACTION_BUTTON': ButtonConfig,
  'ACTION_BUTTON_GROUP': ButtonConfig,
  'ANNOUNCEMENT': AnnouncementConfig,
  // ... all others
};
```

---

## 3. Data Design

### TypeScript Interfaces

```typescript
// src/features/editor/utils/blockConfigTypes.ts

// Common config present on ALL blocks
export interface CommonBlockConfig {
  topPadding: number;
  bottomPadding: number;
  cornerRadius: number;
}

// Block-specific extensions
export interface ImageBlockConfig extends CommonBlockConfig {
  imageWidth: 'full' | 'wide' | 'default';
}

export interface VideoBlockConfig extends CommonBlockConfig {
  videoWidth: 'full' | 'wide' | 'default';
  autoplay: boolean;
  showControls: boolean;
}

export interface AccordionBlockConfig extends CommonBlockConfig {
  accordionBehavior: 'single' | 'multiple';
}

export interface TabBlockConfig extends CommonBlockConfig {
  tabOrientation: 'horizontal' | 'vertical';
}

export interface ButtonBlockConfig extends CommonBlockConfig {
  buttonAlignment: 'left' | 'center' | 'right';
}

export interface ButtonGroupBlockConfig extends ButtonBlockConfig {
  buttonLayout: 'stack' | 'inline';
}

export interface AnnouncementBlockConfig extends CommonBlockConfig {
  announcementStyle: 'info' | 'warning' | 'success' | 'error';
}

export interface CarouselBlockConfig extends CommonBlockConfig {
  autoplay: boolean;
  autoplayInterval: number; // seconds
}

export interface ChartBlockConfig extends CommonBlockConfig {
  showLegend: boolean;
  showLabels: boolean;
}

export interface QuizBlockConfig extends CommonBlockConfig {
  showFeedback: boolean;
  allowRetry: boolean;
}

export interface TableBlockConfig extends CommonBlockConfig {
  stripedRows: boolean;
}

export interface CodeBlockConfig extends CommonBlockConfig {
  showCopyButton: boolean;
}

export interface ResourceFileBlockConfig extends CommonBlockConfig {
  allowDownload: boolean;
}

export interface AudioBlockConfig extends CommonBlockConfig {
  autoplay: boolean;
}

export interface FlashCardBlockConfig extends CommonBlockConfig {
  flipAnimation: 'horizontal' | 'vertical';
}

export interface ColumnTextBlockConfig extends CommonBlockConfig {
  columnGap: 'small' | 'medium' | 'large';
}

export interface TimelineBlockConfig extends CommonBlockConfig {
  orientation: 'horizontal' | 'vertical';
}

export interface EmbedBlockConfig extends CommonBlockConfig {
  embedWidth: 'full' | 'wide' | 'default';
}

// Union type for all configs
export type BlockConfig =
  | CommonBlockConfig
  | ImageBlockConfig
  | VideoBlockConfig
  | AccordionBlockConfig
  | TabBlockConfig
  | ButtonBlockConfig
  | ButtonGroupBlockConfig
  | AnnouncementBlockConfig
  | CarouselBlockConfig
  | ChartBlockConfig
  | QuizBlockConfig
  | TableBlockConfig
  | CodeBlockConfig
  | ResourceFileBlockConfig
  | AudioBlockConfig
  | FlashCardBlockConfig
  | ColumnTextBlockConfig
  | TimelineBlockConfig
  | EmbedBlockConfig;
```

### Updated Block Interface
```typescript
// src/types/course.ts — ADD this field to Block interface
export interface Block {
  id: string;
  type: BlockType;
  content: any;
  config?: BlockConfig;  // NEW — optional, backwards compatible
  moduleId?: string;
  contentJson?: any;
}
```

### Zod Validation Schema
```typescript
// src/features/editor/utils/blockConfigSchema.ts
import { z } from 'zod';

export const commonConfigSchema = z.object({
  topPadding: z.number().min(0).max(120),
  bottomPadding: z.number().min(0).max(120),
  cornerRadius: z.number().min(0).max(30),
});

export const imageConfigSchema = commonConfigSchema.extend({
  imageWidth: z.enum(['full', 'wide', 'default']).optional(),
});

// ... (similar schemas per block type)
```

---

## 4. Logic & State Flow

### Custom Hook: `useBlockConfig`
```typescript
// src/features/editor/hooks/useBlockConfig.ts

export function useBlockConfig(block: Block): BlockConfig {
  return useMemo(() => {
    const defaults = getDefaultConfig(block.type);
    return mergeWithDefaults(block.config, defaults);
  }, [block.type, block.config]);
}
```

**Used in:**
- `BlockConfigPanel` (to initialize the display values)
- Preview components (to apply styles when rendering)

### State Flow in `BlockSettings`
```
1. Sheet opens:
   setLocalConfig(mergeWithDefaults(block.config, getDefaultConfig(block.type)))

2. User adjusts control in BlockConfigPanel:
   handleConfigChange(updates) → setLocalConfig(prev => ({ ...prev, ...updates }))

3. User clicks "Save":
   saveBlock() → onBlockUpdate({ ...localBlock, config: localConfig })

4. Parent (LessonEditor) receives updated block:
   → Updates lesson state
   → Calls API to persist

5. Sheet re-opens same block:
   → block.config now contains saved values
   → localConfig initializes from saved values ✓
```

---

## 5. API & External Integration

### Endpoints
| Method | Endpoint | Change |
|---|---|---|
| PATCH/PUT | `/api/lessons/{id}` | Include `config` in block objects — NO change to endpoint signature |
| GET | `/api/lessons/{id}` | Returns `config` field in blocks — must not be stripped |

### Request/Response Mapping
```json
// Block in API request/response (AFTER)
{
  "id": "block-123",
  "type": "IMAGE",
  "content": { "fileId": "img-456", "altText": "Example" },
  "config": {
    "topPadding": 48,
    "bottomPadding": 0,
    "cornerRadius": 8,
    "imageWidth": "wide"
  }
}
```

### Caching Strategy
- React Query is used for lesson data fetching (`useLesson`).
- On block update via `onBlockUpdate`, the lesson state is updated locally (optimistic update pattern already in place).
- No new caching logic required — config is part of the existing block payload.

---

## 6. User Interface Details

### Layout in `BlockSettings` Sheet
The configuration panel is added as a **second tab** next to the existing content editor tab:

```
┌─────────────────────────────────────────┐
│  [Block Type Name] Settings          ✕  │
│  ─────────────────────────────────────  │
│  [ Content ]  [ Configuration ]         │ ← Tabs
│  ─────────────────────────────────────  │
│                                         │
│  [Configuration Tab Content]            │
│  ┌──── SPACING ────────────────────┐   │
│  │  Top Padding    [==●=====] [48] │   │
│  │  Bottom Padding [●=======] [ 0] │   │
│  └─────────────────────────────────┘   │
│  ┌──── STYLE ──────────────────────┐   │
│  │  Corner Radius  [==●===] [ 8]   │   │
│  └─────────────────────────────────┘   │
│  ┌──── IMAGE SETTINGS ─────────────┐   │
│  │  Image Width                    │   │
│  │  ○ Full  ● Wide  ○ Default      │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ─────────────────────────────────────  │
│  [Cancel]              [Save Changes]   │
└─────────────────────────────────────────┘
```

### Responsive Points
- The settings sheet is a fixed-width side panel (desktop only, as per existing UI).
- Slider controls use `w-full` for their track width — no responsive breakpoints needed.

### Visual Feedback
- **Loading:** No loading state for config panel (synchronous initialization).
- **Save:** Existing "Save" button spinner applies.
- **Validation:** If a numeric input is out of range, it is silently clamped (no error message needed — the clamping is instantaneous and obvious).
- **Empty State:** No empty state — defaults are always applied.

### Design System Alignment
- Sliders use Radix UI `Slider` styled with Tailwind (matching existing UI primitive style).
- Radio groups use Radix `RadioGroup` or simple styled radio buttons matching SimpliAuthor's existing design.
- Section headings use `text-xs uppercase tracking-wider text-muted-foreground` (matching existing settings panel headings).
- Spacing between sections: `gap-6` (1.5rem).
- Panel background: inherits from Sheet content background.

---

## 7. Implementation Roadmap

### Phase 1: Foundation (Days 1-2)
**Goal:** Core types, utilities, and the configuration panel shell are in place.

1. **[Day 1]** Update `Block` interface in `course.ts` — add `config?: BlockConfig`.
2. **[Day 1]** Create `blockConfigTypes.ts` — all `BlockConfig` TypeScript interfaces.
3. **[Day 1]** Create `blockConfigDefaults.ts` — `getDefaultConfig()` for all 33+ block types.
4. **[Day 1]** Create `blockConfigUtils.ts` — `mergeWithDefaults()`, `clampConfigValue()`, `applyConfigStyles()`.
5. **[Day 2]** Create `useBlockConfig.ts` hook.
6. **[Day 2]** Create `SliderNumberInput.tsx` component.
7. **[Day 2]** Create `RadioOptionGroup.tsx` component.
8. **[Day 2]** Create `ToggleOption.tsx` component.
9. **[Day 2]** Create `CommonConfigSection.tsx`.
10. **[Day 2]** Create `BlockConfigPanel.tsx` shell (renders Common + placeholder for Specific).
11. **[Day 2]** Integrate `BlockConfigPanel` into `blockSetting.tsx` as a new tab/section.
12. **[Day 2]** Wire config state (`localConfig`) into `saveBlock()`.

**Deliverable:** Configuration panel visible in the sheet for all blocks, showing Common Settings only.

---

### Phase 2: Block-Specific Controls (Days 3-6)
**Goal:** All block types show their applicable specific configuration controls.

**Priority order (most-used blocks first):**

1. **[Day 3]** `ImageConfig` → IMAGE, BANNER_IMAGE, INTERACTIVE_IMAGE blocks
2. **[Day 3]** `VideoConfig` → VIDEO block
3. **[Day 3]** `AccordionConfig` → ACCORDION block
4. **[Day 3]** `ButtonConfig` → ACTION_BUTTON, ACTION_BUTTON_GROUP
5. **[Day 4]** `TabConfig` → TAB block
6. **[Day 4]** `QuizConfig` → QUIZ block
7. **[Day 4]** `AnnouncementConfig` → ANNOUNCEMENT, ANNOUNCEMENT_NOTE
8. **[Day 4]** `CarouselConfig` → IMAGE_CAROUSEL, QUOTE_CAROUSEL
9. **[Day 5]** `ChartConfig` → BAR_CHART, LINE_CHART, PIE_CHART, TREND_CHAT, DISTRIBUTION_CHAT
10. **[Day 5]** `FlashCardConfig` → FLASH_CARDS_GRID, FLASH_CARDS_STACK
11. **[Day 5]** `TableConfig` → TABLE
12. **[Day 5]** `CodeConfig` → CODE_EXAMPLE
13. **[Day 6]** `AudioConfig` → AUDIO_PLAYER
14. **[Day 6]** `ResourceConfig` → RESOURCE_FILE
15. **[Day 6]** `ColumnConfig` → TWO_COLUMN_TEXT, THREE_COLUMN_TEXT
16. **[Day 6]** `TimelineConfig` → TIMELINE_VIEW
17. **[Day 6]** `EmbedConfig` → EMBED block

**Deliverable:** All blocks show their correct configuration controls.

---

### Phase 3: Preview Rendering (Days 7-9)
**Goal:** All block preview components consume `block.config` and render accordingly.

**Strategy:** Use `useBlockConfig(block)` hook in each preview component to get resolved config, then apply:
- `paddingTop: config.topPadding`, `paddingBottom: config.bottomPadding` → wrapper `div` inline style
- `borderRadius: config.cornerRadius` → wrapper `div` inline style
- Block-specific styles (image width, alignment, etc.) → conditional CSS classes

**Files to update (all in `/blocks/preview/` or rendered in `blockEditor.tsx`):**
- One preview component per block type (33+ files)
- Apply config via a shared `getConfigStyles(config)` helper that returns style/className objects

---

### Phase 4: Testing & QA (Days 10-11)
1. Write unit tests for all utilities and UI components.
2. Write integration tests for save/load cycle.
3. Visual QA against Articulate reference screenshots.
4. Fix any regressions found.
5. Accessibility audit.

---

### Appendix: File Structure Summary

```
src/
├── types/
│   └── course.ts                          [MODIFY] Add config?: BlockConfig to Block
├── features/
│   └── editor/
│       ├── utils/
│       │   ├── blockConfigTypes.ts        [NEW] All BlockConfig interfaces
│       │   ├── blockConfigDefaults.ts     [NEW] getDefaultConfig(type)
│       │   └── blockConfigUtils.ts        [NEW] mergeWithDefaults, clampConfigValue
│       ├── hooks/
│       │   └── useBlockConfig.ts          [NEW] Resolves config with defaults
│       └── components/
│           └── blocks/
│               ├── blockSetting.tsx       [MODIFY] Add config tab + localConfig state
│               ├── blockEditor.tsx        [MODIFY] Pass config to preview renderers
│               └── config/               [NEW DIRECTORY]
│                   ├── BlockConfigPanel.tsx
│                   ├── CommonConfigSection.tsx
│                   ├── BlockSpecificConfigSection.tsx
│                   ├── SliderNumberInput.tsx
│                   ├── RadioOptionGroup.tsx
│                   ├── ToggleOption.tsx
│                   └── specific/
│                       ├── ImageConfig.tsx
│                       ├── VideoConfig.tsx
│                       ├── AccordionConfig.tsx
│                       ├── TabConfig.tsx
│                       ├── ButtonConfig.tsx
│                       ├── AnnouncementConfig.tsx
│                       ├── CarouselConfig.tsx
│                       ├── ChartConfig.tsx
│                       ├── QuizConfig.tsx
│                       ├── FlashCardConfig.tsx
│                       ├── TableConfig.tsx
│                       ├── CodeConfig.tsx
│                       ├── AudioConfig.tsx
│                       ├── ResourceConfig.tsx
│                       ├── ColumnConfig.tsx
│                       ├── TimelineConfig.tsx
│                       └── EmbedConfig.tsx
```

---

**Template Version:** 1.0
**Feature:** Block Configuration System
**Created:** May 2026
**Based on:** `.ai/SDLC/requirement-intelligence-process/step-5-solution-design.md`

---

## Addendum: Solution Design for Additional Sub-Features

---

### Sub-Feature A: Block Style Panel — Design

#### Updated `Block` Interface
```typescript
// src/types/course.ts
export interface Block {
  id: string;
  type: BlockType;
  content: any;
  config?: BlockConfig;
  style?: BlockStyle;   // NEW — block-level visual style
  moduleId?: string;
  contentJson?: any;
}
```

#### `BlockStyle` Interface
```typescript
// src/features/editor/utils/blockStyleTypes.ts
export interface BlockStyle {
  backgroundType: 'light' | 'gray' | 'theme' | 'theme-tint' | 'dark' | 'black' | 'custom' | 'image';
  customColor?: string;
  contrastMode?: 'auto' | 'light' | 'dark';
  backgroundImage?: { fileId: string; url: string; altText?: string };
  overlayType?: 'light' | 'dark';
  overlayOpacity?: number; // 0–100
}
```

#### `BlockStylePanel` Component Design

**Entry Point — `SortableBlockItem.tsx`**
The Style icon button appears on block hover, beside the pencil icon:
```typescript
<div className="block-actions">
  <PencilIcon onClick={openBlockSettings} />
  <PaletteIcon onClick={() => setStylePanelOpen(true)} />  {/* NEW */}
  <TrashIcon onClick={deleteBlock} />
</div>
```

**Popover Architecture:**
```typescript
<Popover open={styleOpen} onOpenChange={setStyleOpen}>
  <PopoverTrigger asChild>
    <PaletteButton />
  </PopoverTrigger>
  <PopoverContent>
    <BlockStylePanel
      block={block}
      onStyleChange={handleStyleChange}
    />
  </PopoverContent>
</Popover>
```

**`BlockStylePanel` Internal Layout:**
```typescript
function BlockStylePanel({ block, onStyleChange }) {
  const style = block.style ?? { backgroundType: 'light' };

  return (
    <div className="flex flex-col gap-4 p-3 w-64">
      <h3>Style</h3>
      <ColorSwatchGroup value={style.backgroundType} onChange={...} />

      {style.backgroundType === 'custom' && (
        <>
          <CustomColorPicker value={style.customColor} onChange={...} />
          <ContrastSelector value={style.contrastMode} onChange={...} />
        </>
      )}

      {style.backgroundType === 'image' && (
        <>
          <ImageBackgroundPicker value={style.backgroundImage} onChange={...} />
          <OverlayControls
            type={style.overlayType}
            opacity={style.overlayOpacity}
            onChange={...}
          />
        </>
      )}
    </div>
  );
}
```

#### `useBlockStyle` Hook
```typescript
// src/features/editor/hooks/useBlockStyle.ts
export function useBlockStyle(block: Block): React.CSSProperties {
  return useMemo(() => {
    const s = block.style;
    if (!s) return {};

    switch (s.backgroundType) {
      case 'custom':
        return { backgroundColor: s.customColor };
      case 'image':
        return {
          backgroundImage: `url(${s.backgroundImage?.url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative',
        };
      case 'theme':
        return {}; // CSS class handles this
      // ... preset cases return {} (handled by CSS classes)
      default:
        return {};
    }
  }, [block.style]);
}
```

#### Auto Contrast Utility
```typescript
// src/features/editor/utils/blockStyleUtils.ts
export function getAutoContrast(hexColor: string): 'light' | 'dark' {
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  // W3C luminance formula
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? 'dark' : 'light';
}
```

#### Style in Block Wrapper (Preview)
```typescript
// In each block preview wrapper
function BlockWrapper({ block, children }) {
  const styleProps = useBlockStyle(block);
  const styleClass = getBlockStyleClass(block.style?.backgroundType); // CSS class

  return (
    <div
      className={cn('block-wrapper', styleClass)}
      style={styleProps}
    >
      {block.style?.backgroundType === 'image' && block.style?.overlayType && (
        <div
          className="block-overlay"
          style={{
            backgroundColor: block.style.overlayType === 'dark'
              ? `rgba(0,0,0,${(block.style.overlayOpacity ?? 50) / 100})`
              : `rgba(255,255,255,${(block.style.overlayOpacity ?? 50) / 100})`,
          }}
        />
      )}
      {children}
    </div>
  );
}
```

---

### Sub-Feature B: Enhanced TinyMCE Toolbar — Design

#### File to Locate and Modify
Find the TinyMCE initialization file (likely `src/lib/tinymce.ts`, `src/components/RichTextEditor.tsx`, or inline in `blockEditor.tsx`).

#### Updated TinyMCE `init` Configuration
```typescript
const tinyMceConfig = {
  plugins: [
    'advlist', 'autolink', 'lists', 'link', 'image', 'charmap',
    'searchreplace', 'code', 'table', 'wordcount',
    // New additions:
    'fontsize',        // custom font size ranges
    'lineheight',      // line height control
    'letterspacing',   // letter spacing control (custom plugin or CSS approach)
    'math',            // LaTeX equation editor
  ],
  toolbar: [
    'aidraft',                                    // AI edit button
    'bold italic underline strikethrough',
    'sub sup',
    'fontsize',
    'lineheight',
    'letterspacing',
    'forecolor backcolor',
    'link',
    'blocks',                                     // paragraph format / headings
    'alignleft aligncenter alignright alignjustify',
    'numlist bullist',
    'advlist',                                    // bullet styles
    'outdent indent',
    'math',
    'selectall removeformat',
    'undo redo',
  ].join(' | '),
  font_size_formats: '6pt 7pt 8pt 9pt 10pt 11pt 12pt 14pt 16pt 17pt 18pt 21pt 24pt 28pt 32pt 36pt 42pt 48pt 56pt 64pt 72pt 84pt 96pt 120pt 144pt',
  line_height_formats: '1 1.2 1.4 1.6 1.8 2 2.5 3 4',
  content_style: 'body { font-size: 17pt; }', // default body font size
};
```

#### "Edit with AI" Custom Button
```typescript
setup: (editor) => {
  editor.ui.registry.addButton('aidraft', {
    icon: 'ai',
    tooltip: 'Edit with AI',
    onAction: () => {
      const selectedText = editor.selection.getContent({ format: 'text' });
      openAiAssistantPanel(selectedText);
    },
  });
},
```

#### Math Equation Integration
- Install `@wiris/mathtype-tinymce6` (or `tinymce-mathjax` as fallback).
- Register plugin in TinyMCE init.
- The plugin adds the `math` toolbar button automatically.
- Equations are stored as MathML or LaTeX inline in the HTML content.

#### File Structure Addition
```
src/
└── features/editor/
    └── components/blocks/
        └── style/                         [NEW DIRECTORY]
            ├── BlockStylePanel.tsx
            ├── ColorSwatchGroup.tsx
            ├── CustomColorPicker.tsx
            ├── ContrastSelector.tsx
            ├── ImageBackgroundPicker.tsx
            └── OverlayControls.tsx
    └── utils/
        ├── blockStyleTypes.ts             [NEW]
        └── blockStyleUtils.ts             [NEW]
    └── hooks/
        └── useBlockStyle.ts               [NEW]
