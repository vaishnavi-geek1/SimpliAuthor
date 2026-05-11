# Step 2: AI-Expanded Requirements — Block Configuration System v2

> **Version:** 2.1 *(Updated May 2026 — reflects actual implementation)*
> **Source:** Excel configuration matrix (May 2026) + Sub-Feature A (Style Panel) + Sub-Feature B (TinyMCE)

---

## Key Changes from v1

| Spec | v1 | v2 (Correct) |
|---|---|---|
| Vertical spacing range | 0–120 | **0–150** |
| Vertical spacing default | 0 | **25** |
| Corner radius max | 30 | **50** |
| Section spacing control | Top/Bottom sliders | **Segmented: Narrow/Regular/Wide** |
| Content area | "Image Width" concept | **Segmented: Compact/Regular/Large** |
| Linked vs unlinked spacing | Not defined | **Defined per block (see matrix)** |
| Conditional settings | Partial | **Fully specified** |

---

## Implementation Status (May 2026)

| Scenario | Status | Notes |
|---|---|---|
| Canvas action bar (✏️/⚙️/🎨 buttons) | ✅ Done | In `SortableBlockItem` |
| No-tab routing (each button opens correct panel directly) | ✅ Done | Via `initialTab` prop |
| BlockStylePanel (🎨 Radix Popover) | ✅ Done | 6 presets + Custom HEX + Image |
| BlockStyleWrapper (live background on canvas card) | ✅ Done | New component |
| BlockPreviewBoundary (error boundary) | ✅ Done | New component |
| Full real BlockRenderer in canvas (all UPPERCASE types) | ✅ Done | ~42 type aliases added |
| Per-block config UI (Scenarios 1–6 below) | 🔄 In Progress | Phase 4 ongoing |
| Backend save/load of `config` + `style` | ⏳ Pending | Phase 6 follow-up |
| TinyMCE toolbar enhancement | ⏳ Pending | Phase 7 |

---

## Functional Scenarios (Updated)

### Scenario 1: Author Configures Paragraph Block
1. Author hovers over a PARAGRAPH block — inline action bar appears.
2. Author clicks ⚙️ Configuration.
3. `BlockSettings` sheet opens with title **"Block Configuration"** — **no tab bar shown**.
4. `BlockConfigPanel` renders directly with:
   - **Layout:** Content area (Compact/Regular/Large), Section spacing (Narrow/Regular/Wide), Vertical spacing slider (0–150, default 25, linked T+B)
5. Author sets Vertical spacing to 40 → both top and bottom become 40px.
6. Author clicks Update → saved.

### Scenario 2: Author Configures Heading Block (Unlinked spacing)
1. Author opens HEADING block Configuration.
2. Vertical spacing shows **two separate controls** (unlinked): Top spacing and Bottom spacing.
3. Author sets Top = 60, Bottom = 0.
4. Author saves → block renders with 60px top, 0px bottom padding.

### Scenario 3: Author Configures Note Block
1. Author opens NOTE block Configuration.
2. Settings visible:
   - Layout: Content area, Section spacing, Vertical spacing (linked)
   - Shape: Rounded corners (0–50)
   - Style: Note size (Small/Regular/Large), Note color (HEX, default #FFEFE9)
   - Icon: Show icon (toggle), Icon color (HEX, default #FF631E, conditional)
3. Author toggles "Show icon" OFF → Icon color control disappears.
4. Author changes Note color to #2D6A4F → block background updates after save.

### Scenario 4: Author Configures Quote on Image Block
1. Author opens QUOTE ON IMAGE block Configuration.
2. Settings visible:
   - Layout: Content area, Section spacing, Vertical spacing
   - Quote Layout: Quote spacing, Placement (Left/Center/Right dropdown)
   - Image Overlay: Type (Light/Dark), Opacity slider (%)
   - Icon: Show quotation icon (toggle)
   - Avatar: Show author (toggle), Author size (conditional)
3. Author sets Overlay = Dark, Opacity = 40% → text becomes lighter automatically.
4. Author sets Placement = Center → quote text centers over the image.

### Scenario 5: Author Configures Button Block
1. Author opens BUTTON block Configuration.
2. Settings:
   - Layout: Section spacing, Vertical spacing
   - Content Display: Show description text (toggle)
   - Layout: Button placement (Left/Right), Button size (Compact/Regular/Large), Button size value (conditional slider 100–960px, default 170)
   - Style: Button color (HEX, default #FF631E)
   - Shape: Rounded corners (0–50, default 20)
3. Author selects "Compact" → Button size value slider disappears.
4. Author selects "Large" → slider appears; author drags to 500px.

### Scenario 6: Conditional Settings Appear/Disappear
1. Statement block: Author toggles "Show divider" OFF → Divider size and Divider spacing controls disappear.
2. Note block: Author toggles "Show icon" OFF → Icon color control disappears.
3. Button: Author selects "Regular" for Button size → Button size value slider appears.
4. Numbered Divider: Author toggles "Restart sequence" ON → "Restart at" number input appears.

---

## Component Specifications

### `BlockConfigPanel` (updated)
- Now organized into **Setting Groups** (Layout, Shape, Style, Icon, Avatar, Quote Layout, etc.)
- Each group is rendered as a labeled section with visual separator.
- Conditional controls are managed by `showWhen` logic tied to parent control value.

### New Control Types (v2 additions)

#### `SegmentedControl` (NEW — replaces some RadioOptionGroup uses)
```typescript
interface SegmentedControlProps {
  label: string;
  options: string[]; // e.g. ['Compact', 'Regular', 'Large']
  value: string;
  onChange: (value: string) => void;
}
```
Renders as a horizontal button group (pill/tab style). Used for: Content area, Section spacing, Heading style, etc.

#### `ColorPickerInput` (NEW)
```typescript
interface ColorPickerInputProps {
  label: string;
  value: string; // HEX
  onChange: (hex: string) => void;
}
```
Renders as: HEX text input + native `<input type="color">` picker side by side.
Used for: Note color, Icon color, Button color, Chart color, Feedback colors.

#### `DropdownSelect` (existing pattern — formalized)
```typescript
interface DropdownSelectProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}
```
Used for: Video size, Embed size, Expansion mode, Placement, Line style, etc.

#### `ConditionalSection` (NEW — wrapper)
```typescript
interface ConditionalSectionProps {
  showWhen: boolean;
  children: React.ReactNode;
}
```
Wraps controls that only appear when a parent toggle/control has a specific value. Uses CSS transition for smooth show/hide.

#### Linked vs Unlinked Vertical Spacing
- **Linked:** Single `SliderNumberInput` controls both top and bottom padding equally.
- **Unlinked:** Two separate `SliderNumberInput` controls (Top, Bottom) with a link/unlink toggle icon between them.
- Determined per block type from the excel matrix.

---

## Updated TypeScript Interfaces

### `CommonBlockConfig` (v2 — UPDATED)
```typescript
export interface CommonBlockConfig {
  // Section spacing (preset)
  sectionSpacing: 'narrow' | 'regular' | 'wide';
  // Vertical spacing (custom, 0–150)
  verticalSpacing: number;         // used when T+B are linked
  verticalSpacingTop?: number;     // used when T+B are unlinked
  verticalSpacingBottom?: number;  // used when T+B are unlinked
  verticalSpacingLinked: boolean;  // true = linked, false = separate T+B
}
```

### Block-Specific Config Interfaces (v2 — CORRECTED)

```typescript
// Content Area (Text blocks and some others)
export interface WithContentArea {
  contentArea: 'compact' | 'regular' | 'large';
}

// Shape
export interface WithRoundedCorners {
  roundedCorners: number; // 0–50
}

// Heading / Subheading block
export interface HeadingBlockConfig extends CommonBlockConfig, WithContentArea {
  // vertical spacing is UNLINKED (separate top/bottom)
}

// Table
export interface TableBlockConfig extends CommonBlockConfig, WithContentArea {
  cellSpacing: 'narrow' | 'regular' | 'wide';
}

// Statement (ANNOUNCEMENT)
export interface StatementBlockConfig extends CommonBlockConfig, WithContentArea {
  showDivider: boolean;
  dividerSize?: 'small' | 'regular' | 'large';    // conditional
  dividerSpacing?: 'narrow' | 'regular' | 'wide'; // conditional
}

// Note (ANNOUNCEMENT_NOTE)
export interface NoteBlockConfig extends CommonBlockConfig, WithContentArea, WithRoundedCorners {
  noteSize: 'small' | 'regular' | 'large';
  noteColor: string; // HEX, default #FFEFE9
  showIcon: boolean;
  iconColor?: string; // HEX, conditional, default #FF631E
}

// Quote
export interface QuoteBlockConfig extends CommonBlockConfig, WithContentArea {
  quoteSpacing: 'narrow' | 'regular' | 'wide';
  showAuthor: boolean;
  authorSize?: 'small' | 'regular' | 'large'; // conditional
}

// Quote on Image
export interface QuoteOnImageBlockConfig extends CommonBlockConfig, WithContentArea {
  quoteSpacing: 'narrow' | 'regular' | 'wide';
  placement: 'left' | 'center' | 'right';
  imageOverlay: 'light' | 'dark';
  overlayOpacity: number; // 0–100
  showQuotationIcon: boolean;
  showAuthor: boolean;
  authorSize?: 'small' | 'regular' | 'large';
}

// Quote Carousel
export interface QuoteCarouselBlockConfig extends CommonBlockConfig, WithContentArea {
  showBorder: boolean;
  quoteSpacing: 'narrow' | 'regular' | 'wide';
  showAuthor: boolean;
  authorSize?: 'small' | 'regular' | 'large';
}

// Gallery blocks (Carousel, 2/3/4 Col Grid)
export interface GalleryBlockConfig extends CommonBlockConfig, WithRoundedCorners {
  openImageOnClick: boolean;
}

// Audio
export interface AudioBlockConfig extends CommonBlockConfig {
  forwardSeeking: boolean;
}

// Video
export interface VideoBlockConfig extends CommonBlockConfig, WithRoundedCorners {
  videoSize: 'compact' | 'regular' | 'large';
  forwardSeeking: boolean;
}

// Embed
export interface EmbedBlockConfig extends CommonBlockConfig {
  embedSize: 'compact' | 'regular' | 'large';
  showBorder: boolean;
}

// Code Snippet
export interface CodeSnippetBlockConfig extends CommonBlockConfig {
  codeBackgroundColor: string; // HEX, default #FAFAFA
}

// Line Chart
export interface LineChartBlockConfig extends CommonBlockConfig {
  titleStyle: 'h1' | 'h2' | 'h3' | 'h4' | 'h5';
  chartColor: string; // HEX, default #FF631E
  lineStyle: 'straight' | 'curved';
}

// Pie Chart
export interface PieChartBlockConfig extends CommonBlockConfig {
  titleStyle: 'h1' | 'h2' | 'h3' | 'h4' | 'h5';
  showValuesAs: 'numeric' | 'percentage';
}

// Continue / Checkpoint
export interface ContinueBlockConfig extends CommonBlockConfig {
  buttonSize: 'compact' | 'regular' | 'large';
  buttonSizeValue?: number; // 100–960, conditional
  buttonColor: string; // HEX, default #FF631E
  roundedCorners: number; // 0–50
}

// Numbered Divider / Step Marker
export interface StepMarkerBlockConfig extends CommonBlockConfig {
  restartSequence: boolean;
  restartAt?: number; // conditional
}

// Knowledge Check blocks (Multiple Choice, Multiple Response, Fill in Blank, Matching)
export interface KnowledgeCheckBlockConfig extends CommonBlockConfig, WithContentArea {
  correctAnswerColor: string; // HEX, default #FF631E
  incorrectAnswerColor: string; // HEX, default #000000
}

// Accordion
export interface AccordionBlockConfig extends CommonBlockConfig {
  headingStyle: 'h1' | 'h2' | 'h3' | 'h4' | 'h5';
  expansionMode: 'multi-open' | 'single-open';
  openImageOnClick: boolean;
}

// Tabs
export interface TabsBlockConfig extends CommonBlockConfig {
  openImageOnClick: boolean;
}

// Labeled Graphic
export interface LabeledGraphicBlockConfig extends CommonBlockConfig, WithRoundedCorners {
  imageSize: 'compact' | 'regular' | 'large';
  markerColor: string; // HEX, default #FFFFFF
  openImageOnClick: boolean;
}

// Process
export interface ProcessBlockConfig extends CommonBlockConfig {
  headingStyle: 'h1' | 'h2' | 'h3' | 'h4' | 'h5';
  showStepLabel: boolean;
  stepLabelText?: string; // conditional
  openImageOnClick: boolean;
}

// Scenario
export interface ScenarioBlockConfig extends CommonBlockConfig {
  headingStyle: 'h1' | 'h2' | 'h3' | 'h4' | 'h5';
}

// Timeline
export interface TimelineBlockConfig extends CommonBlockConfig {
  headingStyle: 'h2/h3' | 'h3/h4' | 'h4/h5';
  openImageOnClick: boolean;
}

// Flashcard Grid
export interface FlashcardGridBlockConfig extends CommonBlockConfig {
  size: 'auto' | string;
  showFlipHint: boolean;
}

// Flashcard Stack
export interface FlashcardStackBlockConfig extends CommonBlockConfig {
  showFlipHint: boolean;
}

// Button
export interface ButtonBlockConfig extends CommonBlockConfig, WithRoundedCorners {
  showDescriptionText: boolean;
  buttonPlacement: 'left' | 'right';
  buttonSize: 'compact' | 'regular' | 'large';
  buttonSizeValue?: number; // conditional
  buttonColor: string; // HEX, default #FF631E
}

// Button Stack
export interface ButtonStackBlockConfig extends CommonBlockConfig, WithRoundedCorners {
  showDescriptionText: boolean;
  buttonPlacement: 'left' | 'right';
  buttonSize: 'compact' | 'regular' | 'large';
  buttonSizeValue?: number;
  buttonColor: string;
  buttonSpacing: 'narrow' | 'regular' | 'wide';
  buttonSpacingValue?: number; // conditional
}
```

---

## Updated `getDefaultConfig` (v2 — Key Defaults)

```typescript
const commonDefaults: CommonBlockConfig = {
  sectionSpacing: 'narrow',
  verticalSpacing: 25,
  verticalSpacingLinked: true,
};

// Blocks with unlinked vertical spacing:
// HEADING_ONLY, SUBHEADING_ONLY
const unlinkedDefaults: Partial<CommonBlockConfig> = {
  verticalSpacingTop: 25,
  verticalSpacingBottom: 25,
  verticalSpacingLinked: false,
};
```

---

## API Changes (v2)

### Updated Block Payload
```json
{
  "id": "block-123",
  "type": "NOTE",
  "content": { ... },
  "config": {
    "sectionSpacing": "narrow",
    "verticalSpacing": 25,
    "verticalSpacingLinked": true,
    "contentArea": "regular",
    "roundedCorners": 8,
    "noteSize": "regular",
    "noteColor": "#FFEFE9",
    "showIcon": true,
    "iconColor": "#FF631E"
  },
  "style": {
    "backgroundType": "light"
  }
}
```

---

## State Management (v2 — Updated)

The same local state pattern applies, but `localConfig` is now typed more precisely:

```typescript
// In BlockSettings
const [localConfig, setLocalConfig] = useState<BlockConfig>(
  () => mergeWithDefaults(block?.config, getDefaultConfig(block?.type))
);
```

`getDefaultConfig` now returns correct defaults per the excel matrix (including `sectionSpacing: 'narrow'`, `verticalSpacing: 25`, and the correct linked/unlinked behavior).

---

## Performance Considerations (v2)

- Color picker: Use native `<input type="color">` — no new library needed.
- Segmented control: Pure CSS + React state — lightweight.
- Conditional rendering: Use `ConditionalSection` wrapper with CSS transition.
- `getDefaultConfig` remains pure/synchronous — performance unchanged.

---

**Version:** 2.0
**Feature:** Block Configuration System
**Created:** May 2026
