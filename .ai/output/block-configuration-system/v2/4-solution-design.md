# Step 5: Solution Design — Block Configuration System v2

> **Version:** 2.1 *(Updated May 2026 — reflects actual implementation)*
> **Input:** Steps 1–4 (v2)

---

## 1. Architectural Overview ✅ UPDATED

The Block Configuration System v2 adds a **configuration layer** and a **block style layer** to SimpliAuthor's authoring editor.

```
Editor Canvas (SortableBlockItem)
    ↓ user hovers block → inline action bar appears
    ├── [✏️ Edit]    → BlockSettings sheet opens → shows content editor panel
    ├── [⚙️ Config]  → BlockSettings sheet opens → shows BlockConfigPanel directly (NO TABS)
    └── [🎨 Style]   → BlockStylePanel Radix Popover opens INLINE on canvas

BlockSettings Sheet (NO TAB SWITCHER — implemented deviation)
    ├── mode: 'content'  → BlockEditor (existing, unchanged)
    └── mode: 'config'   → BlockConfigPanel
                               ├── SettingGroup: Layout
                               │     ├── SegmentedControl (Content area)
                               │     ├── SegmentedControl (Section spacing)
                               │     └── LinkedSpacingInput (Vertical spacing 0-150)
                               ├── SettingGroup: Shape
                               │     └── SliderNumberInput (Rounded corners 0-50)
                               └── [Block-specific groups via BlockSpecificConfigSection]

    [Update] → onBlockUpdate({ ...block, config: localConfig })

BlockStylePanel (Radix Popover — inline on canvas)
    ├── ColorSwatchGroup (6 presets: Light/Gray/Theme/Theme Tint/Dark/Black)
    ├── ConditionalSection (Custom selected)
    │     ├── HEX input + native color picker
    │     └── ContrastSelector (Auto/Light/Dark)
    └── ConditionalSection (Image selected)
          ├── Image upload / replace
          └── OverlayControls (Light/Dark + opacity)

    → changes persist immediately to block.style (live preview, no save button)

SortableBlockItem (canvas card)
    └── BlockStyleWrapper            ← resolves block.style → background CSS
          └── BlockPreviewBoundary  ← catches render errors gracefully
                └── BlockRenderer  ← REAL renderer (same as learner view)

Preview Renderer (blockRenderer.tsx)
    → switch (block.type as string)  ← cast allows both kebab-case and SNAKE_CASE
    → ~42 UPPERCASE type aliases added
    → default: shows block type name placeholder (never null)
```

---

## 2. Data Design (v2 — Corrected)

### `Block` Interface

```typescript
// src/types/course.ts
export interface Block {
  id: string;
  type: BlockType;
  content: any;
  contentJson?: any;
  moduleId?: string;
  config?: BlockConfig;   // v1 addition — now corrected
  style?: BlockStyle;     // new in v2 — block visual background
}
```

### `CommonBlockConfig` (v2 — CORRECTED)

```typescript
// Replaces the v1 CommonBlockConfig that used topPadding/bottomPadding/cornerRadius
export interface CommonBlockConfig {
  // Section spacing preset
  sectionSpacing: 'narrow' | 'regular' | 'wide';

  // Vertical spacing — linked mode (one value for T + B)
  verticalSpacing: number;        // 0–150, default 25
  verticalSpacingLinked: boolean; // true = linked T+B

  // Vertical spacing — unlinked mode (for Heading, Subheading only)
  verticalSpacingTop?: number;
  verticalSpacingBottom?: number;
}
```

### `getDefaultConfig` (v2)

```typescript
// src/features/editor/utils/blockConfigDefaults.ts

const LINKED_DEFAULTS: CommonBlockConfig = {
  sectionSpacing: 'narrow',
  verticalSpacing: 25,
  verticalSpacingLinked: true,
};

const UNLINKED_DEFAULTS: CommonBlockConfig = {
  sectionSpacing: 'narrow',
  verticalSpacingLinked: false,
  verticalSpacingTop: 25,
  verticalSpacingBottom: 25,
  verticalSpacing: 25,
};

export function getDefaultConfig(type: string): BlockConfig {
  switch (type) {

    // TEXT BLOCKS
    case 'PARAGRAPH':
    case 'PARAGRAPH_WITH_HEADING':
    case 'PARAGRAPH_WITH_SUBHEADING':
      return { ...LINKED_DEFAULTS, contentArea: 'regular' };

    case 'HEADING_ONLY':
    case 'SUBHEADING_ONLY':
      return { ...UNLINKED_DEFAULTS, contentArea: 'regular' };

    case 'TABLE':
      return { ...LINKED_DEFAULTS, contentArea: 'regular', cellSpacing: 'narrow' };

    // ANNOUNCEMENT BLOCKS
    case 'STATEMENT':
      return {
        ...LINKED_DEFAULTS,
        contentArea: 'regular',
        showDivider: true,
        dividerSize: 'small',
        dividerSpacing: 'narrow',
      };

    case 'NOTE':
      return {
        ...LINKED_DEFAULTS,
        contentArea: 'regular',
        roundedCorners: 0,
        noteSize: 'small',
        noteColor: '#FFEFE9',
        showIcon: true,
        iconColor: '#FF631E',
      };

    // QUOTE BLOCKS
    case 'QUOTE':
      return {
        ...LINKED_DEFAULTS,
        contentArea: 'regular',
        quoteSpacing: 'narrow',
        showAuthor: true,
        authorSize: 'small',
      };

    case 'QUOTE_ON_IMAGE':
      return {
        ...LINKED_DEFAULTS,
        contentArea: 'regular',
        quoteSpacing: 'narrow',
        placement: 'left',
        imageOverlay: 'dark',
        overlayOpacity: 25,
        showQuotationIcon: true,
        showAuthor: true,
        authorSize: 'small',
      };

    case 'QUOTE_CAROUSEL':
      return {
        ...LINKED_DEFAULTS,
        contentArea: 'regular',
        showBorder: true,
        quoteSpacing: 'narrow',
        showAuthor: true,
        authorSize: 'small',
      };

    // GALLERY BLOCKS
    case 'IMAGE_CAROUSEL':
    case 'TWO_COLUMN_GRID':
    case 'THREE_COLUMN_GRID':
    case 'FOUR_COLUMN_GRID':
      return { ...LINKED_DEFAULTS, roundedCorners: 0, openImageOnClick: true };

    // MEDIA BLOCKS
    case 'AUDIO_PLAYER':
      return { ...LINKED_DEFAULTS, forwardSeeking: true };

    case 'VIDEO':
      return { ...LINKED_DEFAULTS, videoSize: 'regular', roundedCorners: 0, forwardSeeking: true };

    case 'EMBED':
      return { ...LINKED_DEFAULTS, embedSize: 'regular', showBorder: true };

    case 'ATTACHMENT':
      return { ...LINKED_DEFAULTS };

    // REFERENCE
    case 'CODE_SNIPPET':
      return { ...LINKED_DEFAULTS, codeBackgroundColor: '#FAFAFA' };

    // CHARTS
    case 'LINE_CHART':
      return {
        ...LINKED_DEFAULTS,
        titleStyle: 'h2',
        chartColor: '#FF631E',
        lineStyle: 'curved',
      };

    case 'PIE_CHART':
      return { ...LINKED_DEFAULTS, titleStyle: 'h2', showValuesAs: 'percentage' };

    // LAYOUT & FLOW
    case 'CONTINUE_CHECKPOINT':
      return {
        ...LINKED_DEFAULTS,
        buttonSize: 'regular',
        buttonSizeValue: 760,
        buttonColor: '#FF631E',
        roundedCorners: 0,
      };

    case 'DIVIDER':
      return { ...LINKED_DEFAULTS };

    case 'NUMBERED_DIVIDER':
      return { ...LINKED_DEFAULTS, restartSequence: true, restartAt: 1 };

    case 'SPACER':
      return { ...LINKED_DEFAULTS };

    // KNOWLEDGE CHECK
    case 'MULTIPLE_CHOICE':
    case 'MULTIPLE_RESPONSE':
    case 'FILL_IN_THE_BLANK':
    case 'MATCHING':
      return {
        ...LINKED_DEFAULTS,
        contentArea: 'regular',
        correctAnswerColor: '#FF631E',
        incorrectAnswerColor: '#000000',
      };

    // INTERACTIVE
    case 'ACCORDION':
      return {
        ...LINKED_DEFAULTS,
        headingStyle: 'h2',
        expansionMode: 'single-open',
        openImageOnClick: true,
      };

    case 'TABS':
      return { ...LINKED_DEFAULTS, openImageOnClick: true };

    case 'LABELED_GRAPHIC':
      return {
        ...LINKED_DEFAULTS,
        imageSize: 'compact',
        markerColor: '#FFFFFF',
        roundedCorners: 0,
        openImageOnClick: true,
      };

    case 'PROCESS':
      return {
        ...LINKED_DEFAULTS,
        headingStyle: 'h2',
        showStepLabel: true,
        stepLabelText: '',
        openImageOnClick: true,
      };

    case 'SCENARIO':
      return { ...LINKED_DEFAULTS, headingStyle: 'h2' };

    case 'SORTING_ACTIVITY':
      return { ...LINKED_DEFAULTS };

    case 'TIMELINE':
      return { ...LINKED_DEFAULTS, headingStyle: 'h2/h3', openImageOnClick: true };

    case 'FLASHCARD_GRID':
      return { ...LINKED_DEFAULTS, size: 'auto', showFlipHint: true };

    case 'FLASHCARD_STACK':
      return { ...LINKED_DEFAULTS, showFlipHint: true };

    case 'BUTTON':
      return {
        ...LINKED_DEFAULTS,
        showDescriptionText: true,
        buttonPlacement: 'right',
        buttonSize: 'compact',
        buttonSizeValue: 170,
        buttonColor: '#FF631E',
        roundedCorners: 20,
      };

    case 'BUTTON_STACK':
      return {
        ...LINKED_DEFAULTS,
        showDescriptionText: true,
        buttonPlacement: 'right',
        buttonSize: 'compact',
        buttonSizeValue: 170,
        buttonColor: '#FF631E',
        roundedCorners: 20,
        buttonSpacing: 'narrow',
        buttonSpacingValue: 25,
      };

    default:
      return { ...LINKED_DEFAULTS };
  }
}
```

---

## 3. Component Specifications (v2)

### `SegmentedControl` (NEW)

```typescript
// src/features/editor/components/blocks/config/SegmentedControl.tsx
interface SegmentedControlProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

function SegmentedControl({ label, options, value, onChange }: SegmentedControlProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </label>
      <div className="flex bg-muted rounded-md p-0.5 gap-0.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            aria-pressed={value === opt.value}
            className={cn(
              'flex-1 text-sm font-medium py-1 px-2 rounded transition-all',
              value === opt.value
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
```

### `ColorPickerInput` (NEW)

```typescript
// src/features/editor/components/blocks/config/ColorPickerInput.tsx
interface ColorPickerInputProps {
  label: string;
  value: string; // HEX e.g. '#FF631E'
  onChange: (hex: string) => void;
}

function ColorPickerInput({ label, value, onChange }: ColorPickerInputProps) {
  const id = useId();
  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const hex = e.target.value;
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      onChange(hex);
    }
  };
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border"
          aria-label={`${label} color picker`}
        />
        <input
          id={id}
          type="text"
          value={value}
          onChange={handleHexChange}
          maxLength={7}
          className="flex-1 h-8 text-sm border rounded px-2 font-mono uppercase"
          placeholder="#RRGGBB"
        />
      </div>
    </div>
  );
}
```

### `LinkedSpacingInput` (NEW)

```typescript
// src/features/editor/components/blocks/config/LinkedSpacingInput.tsx
interface LinkedSpacingInputProps {
  linked: boolean;
  value: number;        // when linked
  topValue?: number;    // when unlinked
  bottomValue?: number; // when unlinked
  onLinkedChange: (value: number) => void;
  onTopChange: (value: number) => void;
  onBottomChange: (value: number) => void;
  onToggleLink: () => void;
}
// Renders:
// - If linked: single SliderNumberInput for "Vertical Spacing" (0–150)
// - If unlinked: two SliderNumberInputs (Top, Bottom) side by side with link toggle
```

### `ConditionalSection` (NEW)

```typescript
// src/features/editor/components/blocks/config/ConditionalSection.tsx
interface ConditionalSectionProps {
  showWhen: boolean;
  children: React.ReactNode;
}
function ConditionalSection({ showWhen, children }: ConditionalSectionProps) {
  return (
    <div
      className={cn(
        'overflow-hidden transition-all duration-200',
        showWhen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
      )}
    >
      {children}
    </div>
  );
}
```

### `SettingGroup` (NEW)

```typescript
// src/features/editor/components/blocks/config/SettingGroup.tsx
interface SettingGroupProps {
  title: string;
  children: React.ReactNode;
}
function SettingGroup({ title, children }: SettingGroupProps) {
  return (
    <section className="flex flex-col gap-3">
      <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </h4>
      <div className="flex flex-col gap-4">
        {children}
      </div>
    </section>
  );
}
```

### Example: `NoteBlockConfig` specific component

```typescript
// src/features/editor/components/blocks/config/specific/NoteBlockConfig.tsx
export function NoteBlockConfig({ config, onChange }: SpecificConfigProps) {
  return (
    <>
      <SettingGroup title="Shape">
        <SliderNumberInput
          label="Rounded corners"
          value={config.roundedCorners ?? 0}
          min={0} max={50}
          onChange={(v) => onChange({ roundedCorners: v })}
        />
      </SettingGroup>

      <SettingGroup title="Style">
        <SegmentedControl
          label="Note size"
          options={[
            { value: 'small', label: 'Small' },
            { value: 'regular', label: 'Regular' },
            { value: 'large', label: 'Large' },
          ]}
          value={config.noteSize ?? 'small'}
          onChange={(v) => onChange({ noteSize: v })}
        />
        <ColorPickerInput
          label="Note color"
          value={config.noteColor ?? '#FFEFE9'}
          onChange={(v) => onChange({ noteColor: v })}
        />
      </SettingGroup>

      <SettingGroup title="Icon">
        <ToggleOption
          label="Show icon"
          value={config.showIcon ?? true}
          onChange={(v) => onChange({ showIcon: v })}
        />
        <ConditionalSection showWhen={config.showIcon !== false}>
          <ColorPickerInput
            label="Icon color"
            value={config.iconColor ?? '#FF631E'}
            onChange={(v) => onChange({ iconColor: v })}
          />
        </ConditionalSection>
      </SettingGroup>
    </>
  );
}
```

### `BlockConfigPanel` (v2 — Common Layout section)

```typescript
// Common Layout section always rendered first
<SettingGroup title="Layout">
  {hasContentArea(block.type) && (
    <SegmentedControl
      label="Content area"
      options={[
        { value: 'compact', label: 'Compact' },
        { value: 'regular', label: 'Regular' },
        { value: 'large', label: 'Large' },
      ]}
      value={config.contentArea ?? 'regular'}
      onChange={(v) => onConfigChange({ contentArea: v })}
    />
  )}
  <SegmentedControl
    label="Section spacing"
    options={[
      { value: 'narrow', label: 'Narrow' },
      { value: 'regular', label: 'Regular' },
      { value: 'wide', label: 'Wide' },
    ]}
    value={config.sectionSpacing ?? 'narrow'}
    onChange={(v) => onConfigChange({ sectionSpacing: v })}
  />
  <LinkedSpacingInput
    linked={config.verticalSpacingLinked}
    value={config.verticalSpacing ?? 25}
    topValue={config.verticalSpacingTop}
    bottomValue={config.verticalSpacingBottom}
    onLinkedChange={(v) => onConfigChange({ verticalSpacing: v })}
    onTopChange={(v) => onConfigChange({ verticalSpacingTop: v })}
    onBottomChange={(v) => onConfigChange({ verticalSpacingBottom: v })}
    onToggleLink={() => onConfigChange({ verticalSpacingLinked: !config.verticalSpacingLinked })}
  />
</SettingGroup>
```

---

## 4. Block Mapping (Component Name → Block Type)

| Component (Excel) | Block Type Code |
|---|---|
| Paragraph | `PARAGRAPH` |
| Paragraph with Heading | `PARAGRAPH_WITH_HEADING` |
| Paragraph with Subheading | `PARAGRAPH_WITH_SUBHEADING` |
| Heading | `HEADING_ONLY` |
| Subheading | `SUBHEADING_ONLY` |
| Table | `TABLE` |
| Statement | `STATEMENT` (ANNOUNCEMENT) |
| Note | `NOTE` (ANNOUNCEMENT_NOTE) |
| Quote | `QUOTE` |
| Quote on Image | `QUOTE_ON_IMAGE` |
| Quote Carousel | `QUOTE_CAROUSEL` |
| Carousel | `IMAGE_CAROUSEL` |
| Two/Three/Four Column Grid | `TWO_COLUMN_GRID` / `THREE_COLUMN_GRID` / `FOUR_COLUMN_GRID` |
| Audio | `AUDIO_PLAYER` |
| Video | `VIDEO` |
| Embed | `EMBED` |
| Attachment | `ATTACHMENT` |
| Code Snippet | `CODE_SNIPPET` |
| Line Chart | `LINE_CHART` |
| Pie Chart | `PIE_CHART` |
| Continue / Checkpoint | `CONTINUE_CHECKPOINT` |
| Divider / Section Break | `DIVIDER` |
| Numbered Divider / Step Marker | `NUMBERED_DIVIDER` |
| Spacer / Spacing | `SPACER` |
| Multiple Choice | `MULTIPLE_CHOICE` |
| Multiple Response | `MULTIPLE_RESPONSE` |
| Fill in the Blank | `FILL_IN_THE_BLANK` |
| Matching | `MATCHING` |
| Accordion | `ACCORDION` |
| Tabs | `TABS` |
| Labeled Graphic | `LABELED_GRAPHIC` |
| Process | `PROCESS` |
| Scenario | `SCENARIO` |
| Sorting Activity | `SORTING_ACTIVITY` |
| Timeline | `TIMELINE_VIEW` |
| Flashcard Grid | `FLASHCARD_GRID` |
| Flashcard Stack | `FLASHCARD_STACK` |
| Button | `BUTTON` |
| Button Stack | `BUTTON_STACK` |

---

## 5. Preview Rendering (v2)

### `useBlockConfig` Hook (unchanged API, updated defaults)
```typescript
export function useBlockConfig(block: Block): BlockConfig {
  return useMemo(() => {
    const defaults = getDefaultConfig(block.type); // v2 defaults
    return mergeWithDefaults(block.config, defaults);
  }, [block.type, block.config]);
}
```

### Applying config in preview
```typescript
// Pattern for all preview wrappers
function BlockPreviewWrapper({ block, children }) {
  const config = useBlockConfig(block);
  const styleProps = useBlockStyle(block);
  const styleClass = getBlockStyleClass(block.style?.backgroundType);
  const contentAreaClass = getContentAreaClass(config.contentArea); // 'max-w-sm' | 'max-w-2xl' | 'max-w-5xl'

  const spacingStyle: React.CSSProperties = config.verticalSpacingLinked
    ? { paddingTop: config.verticalSpacing, paddingBottom: config.verticalSpacing }
    : { paddingTop: config.verticalSpacingTop, paddingBottom: config.verticalSpacingBottom };

  return (
    <div className={cn('block-wrapper', styleClass)} style={{ ...styleProps, ...spacingStyle }}>
      {/* Background image overlay */}
      {block.style?.backgroundType === 'image' && block.style.overlayType && (
        <div className="absolute inset-0" style={{
          backgroundColor: block.style.overlayType === 'dark'
            ? `rgba(0,0,0,${(block.style.overlayOpacity ?? 25) / 100})`
            : `rgba(255,255,255,${(block.style.overlayOpacity ?? 25) / 100})`
        }} />
      )}
      <div className={cn('block-content', contentAreaClass)}>
        {children}
      </div>
    </div>
  );
}
```

---

## 6. File Structure (v2 — Actual as Implemented)

```
src/
├── types/
│   └── course.ts                              [MODIFY] Block + BlockConfig + BlockStyle
├── features/editor/
│   ├── utils/
│   │   ├── blockConfigTypes.ts                ✅ EXISTS — all v2 interfaces + BlockStyle
│   │   ├── blockConfigDefaults.ts             ✅ EXISTS — v2 defaults
│   │   └── blockConfigUtils.ts                ✅ EXISTS — getAutoContrast, mergeWithDefaults
│   └── components/blocks/
│       ├── blockSetting.tsx                   ✅ MODIFIED — no tabs, initialTab prop routing
│       ├── BlockStylePanel.tsx                ✅ NEW — Radix Popover for block styling
│       ├── common/
│       │   ├── SortableBlockItem.tsx          ✅ MODIFIED — action bar + BlockRenderer + BlockStyleWrapper
│       │   ├── BlockStyleWrapper.tsx          ✅ NEW — canvas card background style resolver
│       │   └── BlockPreviewBoundary.tsx       ✅ NEW — error boundary for block previews
│       ├── config/                            ✅ EXISTS (partial implementation)
│       │   ├── BlockConfigPanel.tsx
│       │   ├── SettingGroup.tsx
│       │   ├── SegmentedControl.tsx
│       │   ├── ColorPickerInput.tsx
│       │   ├── LinkedSpacingInput.tsx
│       │   ├── ConditionalSection.tsx
│       │   ├── SliderNumberInput.tsx
│       │   ├── ToggleOption.tsx
│       │   ├── CheckboxOption.tsx
│       │   ├── DropdownSelect.tsx
│       │   ├── NumericStepper.tsx
│       │   └── specific/                      ┄ PARTIAL — some block configs built
│       │       ├── TextBlockConfig.tsx
│       │       ├── HeadingBlockConfig.tsx
│       │       ├── TableBlockConfig.tsx
│       │       ├── StatementBlockConfig.tsx
│       │       ├── NoteBlockConfig.tsx
│       │       ├── QuoteBlockConfig.tsx
│       │       ├── QuoteOnImageConfig.tsx
│       │       ├── QuoteCarouselConfig.tsx
│       │       ├── GalleryBlockConfig.tsx
│       │       ├── AudioBlockConfig.tsx
│       │       ├── VideoBlockConfig.tsx
│       │       ├── EmbedBlockConfig.tsx
│       │       ├── CodeSnippetBlockConfig.tsx     ✅ EXISTS
│       │       ├── LineChartBlockConfig.tsx
│       │       ├── PieChartBlockConfig.tsx
│       │       ├── ContinueBlockConfig.tsx
│       │       ├── StepMarkerBlockConfig.tsx
│       │       ├── KnowledgeCheckConfig.tsx
│       │       ├── AccordionBlockConfig.tsx
│       │       ├── TabsBlockConfig.tsx
│       │       ├── LabeledGraphicConfig.tsx
│       │       ├── ProcessBlockConfig.tsx
│       │       ├── ScenarioBlockConfig.tsx
│       │       ├── TimelineBlockConfig.tsx
│       │       ├── FlashcardGridConfig.tsx
│       │       ├── FlashcardStackConfig.tsx
│       │       ├── ButtonBlockConfig.tsx
│       │       └── ButtonStackConfig.tsx
│       └── preview/
│           └── blockRenderer.tsx              ✅ MODIFIED — all UPPERCASE aliases, error guards, placeholder default
```

---

**Version:** 2.0
**Feature:** Block Configuration System
**Created:** May 2026
