# Feature Development Plan — Block Configuration System v2

> **Version:** 2.0
> **Last Updated:** May 2026
> **Based on:** Approved Excel configuration matrix + Sub-Feature A (Style Panel) + Sub-Feature B (TinyMCE)

---

## Executive Summary

This plan delivers per-block configuration settings for **~38 authoring block types** across 9 categories in the SimpliAuthor lesson editor. All settings are sourced directly from the approved Excel configuration matrix.

**Three sub-features in scope:**
1. **Block Config Panel** — per-block settings (spacing, layout, style, behavior)
2. **Block Style Panel** — background styling via inline 🎨 button
3. **TinyMCE Toolbar Enhancement** — full rich-text toolbar with AI, font controls, math

**Total Estimated Effort: ~18.5 days**

---

## Key Corrections from v1

| Item | v1 (Wrong) | v2 (Correct) |
|---|---|---|
| Vertical spacing range | 0–120 | **0–150** |
| Vertical spacing default | 0 | **25** |
| Corner radius max | 30 | **50** |
| Section spacing control | Slider | **Segmented: Narrow/Regular/Wide** |
| Content area | "Image Width" | **Segmented: Compact/Regular/Large** |
| Linked spacing | Not planned | ✅ Per-block linked/unlinked T+B |
| Conditional settings | Partial | ✅ Fully specified |
| Color pickers | Not planned | ✅ HEX input + native picker |
| Total components | ~33 | **~38** |

---

## Component Configuration Matrix (Summary)

| Component | Category | New Controls |
|---|---|---|
| Paragraph | Text | Content area, Section spacing, Vertical spacing (linked) |
| Paragraph + Heading | Text | + Heading spacing |
| Paragraph + Subheading | Text | + Heading spacing |
| Heading | Text | Content area, Section spacing, Vertical spacing (**unlinked**) |
| Subheading | Text | Content area, Section spacing, Vertical spacing (**unlinked**) |
| Table | Text | + Cell spacing |
| Statement | Announcement | + Divider (show/size/spacing — conditional) |
| Note | Announcement | + Rounded corners(50), Note size, Note color, Show icon, Icon color |
| Quote | Quote | + Quote spacing, Show author, Author size |
| Quote on Image | Quote | + Quote spacing, Placement, Overlay, Overlay opacity, Show quotation icon, Author |
| Quote Carousel | Quote | + Show border, Quote spacing, Author |
| Carousel | Gallery/Image | Rounded corners(50), Open image on click |
| 2/3/4 Column Grid | Gallery/Image | Rounded corners(50), Open image on click |
| Audio | Media | Forward seeking |
| Video | Media | Video size, Rounded corners(50), Forward seeking |
| Embed | Media | Embed size, Show border |
| Attachment | Media | Basic layout only |
| Code Snippet | Reference | Code background color |
| Line Chart | Chart | Title style, Chart color, Line style |
| Pie Chart | Chart | Title style, Show values as |
| Continue/Checkpoint | Layout & Flow | Button size, Button size value, Button color, Rounded corners(50) |
| Divider | Layout & Flow | Basic layout only |
| Numbered Divider | Layout & Flow | Restart sequence, Restart at |
| Spacer | Layout & Flow | Basic layout only |
| Multiple Choice | Knowledge Check | Content area + Correct/Incorrect answer colors |
| Multiple Response | Knowledge Check | Content area + Correct/Incorrect answer colors |
| Fill in the Blank | Knowledge Check | Content area + Correct/Incorrect answer colors |
| Matching | Knowledge Check | Content area + Correct/Incorrect answer colors |
| Accordion | Interactive | Heading style, Expansion mode, Open image on click |
| Tabs | Interactive | Open image on click |
| Labeled Graphic | Interactive | Image size, Marker color, Rounded corners(50), Open image on click |
| Process | Interactive | Heading style, Show step label, Step label text |
| Scenario | Interactive | Heading style |
| Sorting Activity | Interactive | Basic layout only |
| Timeline | Interactive | Heading style (H2/H3 pairs), Open image on click |
| Flashcard Grid | Interactive | Size, Show flip hint |
| Flashcard Stack | Interactive | Show flip hint |
| Button | Interactive | Desc text, Placement, Size, Size value, Color, Rounded corners(50) |
| Button Stack | Interactive | Same as Button + Button spacing, Spacing value |

---

## New Shared Components Required

| Component | Type | Purpose |
|---|---|---|
| `SegmentedControl` | UI | Compact/Regular/Large, Narrow/Regular/Wide, H1–H5, etc. |
| `ColorPickerInput` | UI | HEX input + native `<input type="color">` |
| `LinkedSpacingInput` | UI | Single or dual (linked/unlinked) vertical spacing |
| `ConditionalSection` | UI | Smooth show/hide wrapper for conditional controls |
| `CheckboxOption` | UI | For: Open image on click, Forward seeking, Show border, etc. |
| `DropdownSelect` | UI | For: Video size, Placement, Expansion mode, Line style, etc. |
| `NumericStepper` | UI | For: Restart at (Numbered Divider) |
| `SettingGroup` | UI | Labeled section wrapper with heading |

---

## Implementation Phases

### Phase 1: Foundation (Days 1–2)

**Goal:** Core infrastructure in place.

- [ ] Create `blockConfigTypes.ts` — all v2 interfaces (`CommonBlockConfig` with `sectionSpacing`, `verticalSpacing`, `verticalSpacingLinked`)
- [ ] Create `blockConfigDefaults.ts` — v2 `getDefaultConfig()` for all ~38 block types
- [ ] Create `blockConfigUtils.ts` — `mergeWithDefaults`, `clampConfigValue` (0-150, 0-50)
- [ ] Create `blockStyleTypes.ts` — `BlockStyle` interface
- [ ] Create `blockStyleUtils.ts` — `getAutoContrast(hex)`, `getBlockStyleClass(type)`
- [ ] Update `Block` interface in `course.ts` — add `config?: BlockConfig`, `style?: BlockStyle`
- [ ] Create `useBlockConfig.ts` hook
- [ ] Create `useBlockStyle.ts` hook

**Deliverable:** All types and utilities ready; no UI yet.

---

### Phase 2: Shared UI Controls (Days 3–4)

**Goal:** All reusable control components built and tested.

- [ ] `SegmentedControl.tsx` — Narrow/Regular/Wide; Compact/Regular/Large; H1-H5; etc.
- [ ] `ColorPickerInput.tsx` — HEX input + native picker
- [ ] `LinkedSpacingInput.tsx` — linked/unlinked 0-150 vertical spacing
- [ ] `ConditionalSection.tsx` — animated show/hide
- [ ] `SliderNumberInput.tsx` — updated for 0-150 range and 0-50 corner radius
- [ ] `ToggleOption.tsx` — existing (verify)
- [ ] `CheckboxOption.tsx` — for boolean options (Open on click, Forward seeking)
- [ ] `DropdownSelect.tsx` — select/dropdown
- [ ] `NumericStepper.tsx` — +/- buttons
- [ ] `SettingGroup.tsx` — labeled section wrapper
- [ ] Unit tests for all new controls

**Deliverable:** Full control library; no block-specific logic yet.

---

### Phase 3: `BlockConfigPanel` + Setting Groups Integration (Day 5)

**Goal:** Configuration tab wired into BlockSettings sheet.

- [ ] Create `BlockConfigPanel.tsx` — renders common Layout group + dispatches to specific
- [ ] Update `blockSetting.tsx` — add Configuration tab; manage `localConfig` state
- [ ] Wire `localConfig` into `saveBlock()` → `onBlockUpdate`
- [ ] Create `BlockSpecificConfigSection.tsx` — maps block type to specific config component

**Deliverable:** Configuration tab visible for all blocks. Shows Layout group; specific groups pending.

---

### Phase 4: Block-Specific Config UIs (Days 6–10)

**Goal:** All ~38 block types have their full config UI.

#### Priority Group 1 — Most-used blocks (Days 6–7)
- [ ] `TextBlockConfig.tsx` → Paragraph, Para+Heading, Para+Subheading
- [ ] `HeadingBlockConfig.tsx` → Heading, Subheading (unlinked)
- [ ] `TableBlockConfig.tsx` → Table (cell spacing)
- [ ] `StatementBlockConfig.tsx` → Statement (divider with conditionals)
- [ ] `NoteBlockConfig.tsx` → Note (full: shape, style, icon)
- [ ] `QuoteBlockConfig.tsx` → Quote
- [ ] `QuoteOnImageConfig.tsx` → Quote on Image (overlay, placement, icon, avatar)
- [ ] `QuoteCarouselConfig.tsx` → Quote Carousel

#### Priority Group 2 — Media & Interactive (Days 8–9)
- [ ] `GalleryBlockConfig.tsx` → Carousel, 2/3/4 Column Grid
- [ ] `AudioBlockConfig.tsx` → Audio (forward seeking)
- [ ] `VideoBlockConfig.tsx` → Video (size, corners, seeking)
- [ ] `EmbedBlockConfig.tsx` → Embed (size, border)
- [ ] `CodeSnippetBlockConfig.tsx` → Code Snippet (bg color)
- [ ] `AccordionBlockConfig.tsx` → Accordion (heading, expansion, image click)
- [ ] `TabsBlockConfig.tsx` → Tabs (image click)
- [ ] `LabeledGraphicConfig.tsx` → Labeled Graphic (image size, marker, corners)
- [ ] `ProcessBlockConfig.tsx` → Process (heading, step label)

#### Priority Group 3 — Charts, Flows, Quiz (Day 10)
- [ ] `LineChartBlockConfig.tsx` → Line Chart
- [ ] `PieChartBlockConfig.tsx` → Pie Chart
- [ ] `ContinueBlockConfig.tsx` → Continue/Checkpoint (button)
- [ ] `StepMarkerBlockConfig.tsx` → Numbered Divider (restart)
- [ ] `KnowledgeCheckConfig.tsx` → MC, MR, FitB, Matching (feedback colors)
- [ ] `ScenarioBlockConfig.tsx` → Scenario (heading)
- [ ] `TimelineBlockConfig.tsx` → Timeline (heading, image click)
- [ ] `FlashcardGridConfig.tsx` → Flashcard Grid (size, hint)
- [ ] `FlashcardStackConfig.tsx` → Flashcard Stack (hint)
- [ ] `ButtonBlockConfig.tsx` → Button (full)
- [ ] `ButtonStackConfig.tsx` → Button Stack (full + spacing)

**Deliverable:** All blocks show correct, full configuration UI.

---

### Phase 5: Block Style Panel (Days 11–13)

**Goal:** 🎨 style button functional with full background styling.

- [ ] `ColorSwatchGroup.tsx` — 8 preset swatches
- [ ] `CustomColorPicker.tsx` — HEX + picker
- [ ] `ContrastSelector.tsx` — Auto/Light/Dark
- [ ] `ImageBackgroundPicker.tsx` — Upload/Replace/Crop (reuse existing image library)
- [ ] `OverlayControls.tsx` — Light/Dark + opacity slider
- [ ] `BlockStylePanel.tsx` — full popover with all sections + conditional rendering
- [ ] Update `SortableBlockItem.tsx` — add 🎨 button beside pencil
- [ ] Wire `block.style` into lesson save/load
- [ ] Test all 8 background types, custom color, image + overlay

**Deliverable:** Style Panel fully functional.

---

### Phase 6: Preview Rendering (Days 14–16)

**Goal:** All blocks apply `block.config` and `block.style` in editor/preview.

Strategy — update `BlockPreviewWrapper` (shared) first, then verify each block:
- [ ] Update shared block wrapper: apply `sectionSpacing`, `verticalSpacing`, `contentArea`, `block.style`
- [ ] Verify each of the ~38 block types renders config correctly
- [ ] Test linked vs unlinked spacing renders correctly
- [ ] Test content area width classes (Compact/Regular/Large → CSS max-width)
- [ ] Test custom background colors with auto-contrast text

**Deliverable:** Config visually applied in editor canvas + lesson preview.

---

### Phase 7: TinyMCE Toolbar Enhancement (Days 17–18)

**Goal:** Enhanced toolbar with all 18 controls.

- [ ] Locate existing TinyMCE init config file
- [ ] Install math equation plugin (verify TinyMCE version; use `@wiris/mathtype-tinymce6` or alternative)
- [ ] Update `toolbar` config string with all controls
- [ ] Set `font_size_formats`: `6pt 7pt ... 144pt` (default 17pt)
- [ ] Set `line_height_formats`: `1 1.2 1.4 1.6 1.8 2 2.5 3 4`
- [ ] Register `aidraft` custom button (launches existing AI Assistant)
- [ ] Configure letter spacing (custom plugin or CSS approach)
- [ ] Test all 18 toolbar controls
- [ ] Test math equation insert + save + preview render

**Deliverable:** Full TinyMCE toolbar operational.

---

### Phase 8: Testing & QA (Days 18–19, parallel with Phase 7)

- [ ] Unit tests: `SegmentedControl`, `ColorPickerInput`, `LinkedSpacingInput`, `ConditionalSection`
- [ ] Unit tests: `getDefaultConfig` for all ~38 block types
- [ ] Integration tests: save/load cycle for complex blocks (Note, Button, Quote on Image)
- [ ] E2E tests: 7 user journeys (from test scenarios doc)
- [ ] Visual QA: compare against approved Excel reference and Articulate screenshots
- [ ] Accessibility audit: keyboard nav, ARIA labels, contrast ratios
- [ ] Fix regressions

---

## Acceptance Criteria

### Configuration Panel
- [ ] All ~38 block types show correct settings per excel matrix
- [ ] Section spacing (Narrow/Regular/Wide) works for all blocks
- [ ] Vertical spacing range 0–150, default 25
- [ ] Linked vertical spacing controls both T+B; unlinked shows separate controls
- [ ] Heading and Subheading blocks have unlinked spacing by default
- [ ] Content area (Compact/Regular/Large) works for applicable blocks
- [ ] Corner radius max is 50
- [ ] All conditional settings appear/hide correctly with transitions
- [ ] HEX color inputs accept valid HEX and reject invalid
- [ ] All settings persist after save + page reload
- [ ] Settings restore when block settings panel reopens

### Block Style Panel
- [ ] 🎨 style button visible on block hover beside pencil
- [ ] All 8 background types selectable and render correctly
- [ ] Custom HEX color + Auto/Light/Dark contrast mode works
- [ ] Auto contrast achieves 4.5:1 WCAG ratio
- [ ] Image background supports Upload, Replace, Crop
- [ ] Overlay (Light/Dark) + opacity 0–100% works
- [ ] Block style persists on save + renders in preview

### TinyMCE Toolbar
- [ ] All 18 controls visible and functional
- [ ] Font size 6–144pt, default 17pt
- [ ] Line height 1–4; Letter spacing -2 to 10
- [ ] Math equation dialog opens and inserts correctly
- [ ] "Edit with AI" launches existing AI Assistant
- [ ] All formatting persists on save + renders in preview

---

## Updated Effort Summary

| Phase | Description | Estimate |
|---|---|---|
| 1 | Foundation (types, utils, hooks) | 2 days |
| 2 | Shared UI controls (8 new components) | 2 days |
| 3 | BlockConfigPanel + BlockSettings wiring | 1 day |
| 4 | Block-specific config UIs (~28 components) | 5 days |
| 5 | Block Style Panel | 3 days |
| 6 | Preview rendering (~38 blocks) | 3 days |
| 7 | TinyMCE toolbar enhancement | 1.5 days |
| 8 | Testing, QA, visual review | 2 days |
| **Total** | | **~19.5 days** |

---

## Dependencies & Risks

| Risk | Impact | Mitigation |
|---|---|---|
| ~38 preview components need updating | High | Shared `BlockPreviewWrapper` reduces individual effort |
| Backend strips `config`/`style` fields | High | Verify with backend before testing; add integration test |
| Math plugin TinyMCE version incompatibility | Medium | Research first (Phase 7 Day 1); have fallback plan |
| Linked/unlinked logic per block type | Medium | Single source of truth in `getDefaultConfig` |
| Conditional settings complexity | Medium | `ConditionalSection` encapsulates show/hide logic |
| v1 config data migration | Low | `mergeWithDefaults` normalizes old data; no crash |

---

**Version:** 2.0
**Feature:** Block Configuration System
**Created:** May 2026
**Ready to implement:** ✅ Start with Phase 1
