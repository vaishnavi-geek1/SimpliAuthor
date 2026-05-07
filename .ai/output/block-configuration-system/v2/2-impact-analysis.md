# Step 3: Impact Analysis — Block Configuration System v2

> **Version:** 2.0
> **Input:** v2/0-requirement-input.md + v2/1-requirement-expansion.md

---

## What Changed from v1 Impact Analysis

| Item | v1 | v2 |
|---|---|---|
| `CommonBlockConfig` | `topPadding`, `bottomPadding`, `cornerRadius` | `sectionSpacing`, `verticalSpacing`, `verticalSpacingLinked` |
| Max corner radius | 30 | **50** |
| Vertical spacing range | 0–120 | **0–150** |
| Vertical spacing default | 0 | **25** |
| New control: `SegmentedControl` | Not planned | ✅ New shared component |
| New control: `ColorPickerInput` | Not planned | ✅ New shared component |
| New control: `ConditionalSection` | Not planned | ✅ New wrapper component |
| New control type: Linked/Unlinked spacing | Not planned | ✅ Toggle per block |
| Block Style Panel (`block.style`) | Addendum | ✅ In scope |
| TinyMCE toolbar enhancement | Addendum | ✅ In scope |
| Total components in scope | ~33 | **~38** |

---

## New Files to Create (v2 — Updated List)

### Core Types & Utilities
| File | Purpose |
|---|---|
| `src/features/editor/utils/blockConfigTypes.ts` | All `BlockConfig` TypeScript interfaces (v2 — corrected) |
| `src/features/editor/utils/blockConfigDefaults.ts` | `getDefaultConfig(type)` — correct defaults from excel |
| `src/features/editor/utils/blockConfigUtils.ts` | `mergeWithDefaults`, `clampConfigValue`, `applyConfigStyles` |
| `src/features/editor/utils/blockStyleTypes.ts` | `BlockStyle` interface |
| `src/features/editor/utils/blockStyleUtils.ts` | `getAutoContrast(hex)`, `getBlockStyleClass(type)` |

### Hooks
| File | Purpose |
|---|---|
| `src/features/editor/hooks/useBlockConfig.ts` | Resolves config with defaults |
| `src/features/editor/hooks/useBlockStyle.ts` | Returns CSS props from `block.style` |

### Configuration UI Components
| File | Purpose |
|---|---|
| `src/features/editor/components/blocks/config/BlockConfigPanel.tsx` | Main panel — hosts Setting Groups |
| `src/features/editor/components/blocks/config/SettingGroup.tsx` | Labeled section container with divider |
| `src/features/editor/components/blocks/config/SegmentedControl.tsx` | ✅ NEW — pill button group (Compact/Regular/Large etc.) |
| `src/features/editor/components/blocks/config/SliderNumberInput.tsx` | Slider + numeric input (range 0–150) |
| `src/features/editor/components/blocks/config/LinkedSpacingInput.tsx` | ✅ NEW — linked/unlinked top+bottom vertical spacing |
| `src/features/editor/components/blocks/config/ColorPickerInput.tsx` | ✅ NEW — HEX input + native color picker |
| `src/features/editor/components/blocks/config/DropdownSelect.tsx` | Select dropdown (Radix or native) |
| `src/features/editor/components/blocks/config/ToggleOption.tsx` | Toggle/switch + label |
| `src/features/editor/components/blocks/config/CheckboxOption.tsx` | ✅ NEW — checkbox (for Open on Click, Forward Seeking etc.) |
| `src/features/editor/components/blocks/config/ConditionalSection.tsx` | ✅ NEW — show/hide wrapper with CSS transition |
| `src/features/editor/components/blocks/config/NumericStepper.tsx` | ✅ NEW — number input with +/- buttons (for Restart at) |

### Block-Specific Config Components
| File | Applies To |
|---|---|
| `config/specific/TextBlockConfig.tsx` | Paragraph, Para+Heading, Para+Subheading |
| `config/specific/HeadingBlockConfig.tsx` | Heading, Subheading (unlinked spacing) |
| `config/specific/TableBlockConfig.tsx` | Table (cell spacing) |
| `config/specific/StatementBlockConfig.tsx` | Statement (divider settings) |
| `config/specific/NoteBlockConfig.tsx` | Note (shape, style, icon) |
| `config/specific/QuoteBlockConfig.tsx` | Quote (quote spacing, avatar) |
| `config/specific/QuoteOnImageConfig.tsx` | Quote on Image (overlay, placement, icon, avatar) |
| `config/specific/QuoteCarouselConfig.tsx` | Quote Carousel (border, quote spacing, avatar) |
| `config/specific/GalleryBlockConfig.tsx` | Carousel, 2/3/4 Col Grid (corners, open on click) |
| `config/specific/AudioBlockConfig.tsx` | Audio (forward seeking) |
| `config/specific/VideoBlockConfig.tsx` | Video (size, corners, forward seeking) |
| `config/specific/EmbedBlockConfig.tsx` | Embed (size, border) |
| `config/specific/CodeSnippetBlockConfig.tsx` | Code Snippet (background color) |
| `config/specific/LineChartBlockConfig.tsx` | Line Chart (title style, color, line style) |
| `config/specific/PieChartBlockConfig.tsx` | Pie Chart (title style, show values as) |
| `config/specific/ContinueBlockConfig.tsx` | Continue/Checkpoint (button config) |
| `config/specific/StepMarkerBlockConfig.tsx` | Numbered Divider (numbering restart) |
| `config/specific/KnowledgeCheckConfig.tsx` | MC, MR, FitB, Matching (feedback colors) |
| `config/specific/AccordionBlockConfig.tsx` | Accordion (heading, expansion mode, image click) |
| `config/specific/TabsBlockConfig.tsx` | Tabs (image click) |
| `config/specific/LabeledGraphicConfig.tsx` | Labeled Graphic (image size, marker color, corners) |
| `config/specific/ProcessBlockConfig.tsx` | Process (heading, step label) |
| `config/specific/ScenarioBlockConfig.tsx` | Scenario (heading style) |
| `config/specific/TimelineBlockConfig.tsx` | Timeline (heading, image click) |
| `config/specific/FlashcardGridConfig.tsx` | Flashcard Grid (size, hint) |
| `config/specific/FlashcardStackConfig.tsx` | Flashcard Stack (hint) |
| `config/specific/ButtonBlockConfig.tsx` | Button (description, placement, size, color, corners) |
| `config/specific/ButtonStackConfig.tsx` | Button Stack (same + button spacing) |

### Block Style Panel Components
| File | Purpose |
|---|---|
| `src/features/editor/components/blocks/style/BlockStylePanel.tsx` | Full style popover |
| `src/features/editor/components/blocks/style/ColorSwatchGroup.tsx` | 8 preset swatches |
| `src/features/editor/components/blocks/style/CustomColorPicker.tsx` | HEX + picker + contrast |
| `src/features/editor/components/blocks/style/ContrastSelector.tsx` | Auto/Light/Dark radio |
| `src/features/editor/components/blocks/style/ImageBackgroundPicker.tsx` | Upload/replace/crop |
| `src/features/editor/components/blocks/style/OverlayControls.tsx` | Overlay type + opacity |

---

## Modified Files (v2)

| File | Change | Risk |
|---|---|---|
| `src/types/course.ts` | Add `config?: BlockConfig`, `style?: BlockStyle` to `Block` | Low — additive |
| `src/features/editor/components/blocks/blockSetting.tsx` | Add Configuration tab, wire `BlockConfigPanel` | Medium |
| `src/features/editor/components/blocks/blockEditor.tsx` | Pass config to preview renderers | Medium |
| `src/features/editor/components/blocks/common/SortableBlockItem.tsx` | Add 🎨 style button | Low |
| `src/features/editor/components/blocks/preview/*.tsx` (~38 files) | Consume `block.config` via `useBlockConfig` | High |
| TinyMCE config file | Update toolbar + plugins | Low |

---

## New Packages Required (v2)

| Package | Purpose |
|---|---|
| `@wiris/mathtype-tinymce6` (or alternative) | Math equation editor for TinyMCE |

> All other controls use existing primitives: Radix UI Slider, native `<input type="color">`, Radix Popover.

---

## API Impact (v2)

- `config` and `style` fields added to block payload.
- Backend must persist these fields without stripping them.
- No new endpoints required.
- Verify with backend: does current schema allow arbitrary JSON in `config`?

---

## Performance Impact (v2)

| Concern | Analysis |
|---|---|
| Bundle size | +20–35 KB (gzipped) for new config components |
| Render perf | Slider debounced at 100ms; no canvas re-render on config change |
| Color picker | Native browser element — zero JS overhead |
| Segmented control | Pure CSS + React — no perf concern |

---

## Risk Assessment (v2)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| ~38 preview files need updating | High | High | `useBlockConfig` hook; update in batches |
| Linked/unlinked spacing logic | Medium | Medium | `LinkedSpacingInput` encapsulates all logic |
| Conditional settings complexity | Medium | Medium | `ConditionalSection` wrapper |
| Color picker HEX validation | Low | Low | Parse + fallback to default if invalid |
| v1 config data incompatibility | Medium | Medium | `mergeWithDefaults` normalizes old data |

---

## Effort Estimation (v2)

| Phase | Task | Estimate |
|---|---|---|
| Setup | Types, defaults, utils (v2) | 0.5 day |
| New shared controls | SegmentedControl, ColorPickerInput, ConditionalSection, LinkedSpacingInput, CheckboxOption, NumericStepper | 1.5 days |
| Block config panel | BlockConfigPanel shell + SettingGroup | 0.5 day |
| Specific configs (28 components) | All specific config UIs | 4 days |
| BlockSettings integration | Tab + localConfig wiring | 0.5 day |
| Preview rendering (~38 blocks) | Apply config in all previews | 3 days |
| Block Style Panel | All 6 sub-components + hook | 4 days |
| TinyMCE enhancement | Plugin install + toolbar config | 1.5 days |
| Testing | Unit + integration + E2E | 2 days |
| QA & visual review | Against reference screenshots | 1 day |
| **Total** | | **~18.5 days** |

---

**Version:** 2.0
**Feature:** Block Configuration System
**Created:** May 2026
