# Step 3: Impact Analysis — Block Configuration System

> **Template:** `SDLC/requirement-intelligence-process/step-3-impact-analysis.md`
> **Input:** `0-requirement-input.md` + `1-requirement-expansion.md`

---

## Code Impact Assessment

### New Files to Create

| File | Purpose |
|---|---|
| `src/features/editor/utils/blockConfigDefaults.ts` | `getDefaultConfig(type)` utility — returns default config per block type |
| `src/features/editor/utils/blockConfigTypes.ts` | All `BlockConfig` TypeScript interfaces and discriminated union type |
| `src/features/editor/components/blocks/config/BlockConfigPanel.tsx` | Main configuration panel component — hosts Common + Specific config sections |
| `src/features/editor/components/blocks/config/CommonConfigSection.tsx` | Reusable common controls: Top Padding, Bottom Padding, Corner Radius |
| `src/features/editor/components/blocks/config/SliderNumberInput.tsx` | Shared slider + number input control |
| `src/features/editor/components/blocks/config/RadioOptionGroup.tsx` | Shared radio group control for discrete options (alignment, width, behavior) |
| `src/features/editor/components/blocks/config/ToggleOption.tsx` | Shared toggle/switch control for boolean config options |
| `src/features/editor/components/blocks/config/BlockSpecificConfigSection.tsx` | Dispatches to the correct specific config UI per block type |
| `src/features/editor/components/blocks/config/specific/` _(directory)_ | Individual specific config components per block category |
| `src/features/editor/components/blocks/config/specific/ImageConfig.tsx` | Image width controls for IMAGE, BANNER_IMAGE, INTERACTIVE_IMAGE, EMBED |
| `src/features/editor/components/blocks/config/specific/VideoConfig.tsx` | Video autoplay, show controls for VIDEO block |
| `src/features/editor/components/blocks/config/specific/AccordionConfig.tsx` | Accordion open behavior (single/multiple) |
| `src/features/editor/components/blocks/config/specific/TabConfig.tsx` | Tab orientation (horizontal/vertical) |
| `src/features/editor/components/blocks/config/specific/ButtonConfig.tsx` | Button alignment (left/center/right) for ACTION_BUTTON and ACTION_BUTTON_GROUP |
| `src/features/editor/components/blocks/config/specific/ListConfig.tsx` | List style/spacing for BULLETED_LIST, NUMBERED_LIST, CHECKBOX_LIST |
| `src/features/editor/components/blocks/config/specific/ChartConfig.tsx` | Chart display options (show legend, show labels) for chart block types |
| `src/features/editor/components/blocks/config/specific/QuizConfig.tsx` | Quiz feedback and retry settings |
| `src/features/editor/components/blocks/config/specific/AnnouncementConfig.tsx` | Announcement style (Info, Warning, Success, Error) |
| `src/features/editor/components/blocks/config/specific/CarouselConfig.tsx` | Autoplay and interval for IMAGE_CAROUSEL and QUOTE_CAROUSEL |
| `src/features/editor/components/blocks/config/specific/TableConfig.tsx` | Striped rows toggle for TABLE |
| `src/features/editor/components/blocks/config/specific/CodeConfig.tsx` | Language + show copy button for CODE_EXAMPLE |
| `src/features/editor/components/blocks/config/specific/AudioConfig.tsx` | Autoplay for AUDIO_PLAYER |
| `src/features/editor/components/blocks/config/specific/FlashCardConfig.tsx` | Flip animation style for FLASH_CARDS_GRID and FLASH_CARDS_STACK |
| `src/features/editor/components/blocks/config/specific/ColumnConfig.tsx` | Column gap for TWO_COLUMN_TEXT, THREE_COLUMN_TEXT |
| `src/features/editor/components/blocks/config/specific/ResourceConfig.tsx` | Allow download toggle for RESOURCE_FILE |
| `src/features/editor/utils/blockConfigUtils.ts` | Helper: `mergeWithDefaults`, `clampConfigValue`, `applyConfigStyles` |
| `src/features/editor/hooks/useBlockConfig.ts` | Custom hook: resolves final config (merge saved + defaults), returns style props |

---

### Modified Files

| File | Change Description | Risk |
|---|---|---|
| `src/types/course.ts` | Add `config?: BlockConfig` to `Block` interface | Low — additive, backwards-compatible |
| `src/features/editor/components/blocks/blockSetting.tsx` | Add Configuration tab/section, wire `BlockConfigPanel` | Medium — large file, careful scoping |
| `src/features/editor/components/blocks/blockEditor.tsx` | Pass `config` down to preview renderers where needed | Medium — large file |
| `src/features/editor/components/blocks/preview/*.tsx` (all) | Each preview component must consume `block.config` to apply styles | High — 33+ files to update |
| `src/features/editor/api/` | Confirm `config` is included in block save/load API calls | Low — likely passthrough |

---

### Refactored Files
- `src/features/editor/components/blocks/blockSetting.tsx` — The validation logic (save/load) already exists. We are adding a new config section, but the file's structure should be preserved. Extract `BlockConfigPanel` as a separate imported component to avoid further bloating this file.

### Deleted Files
- None

---

## API Integration Impact

### New Endpoints
- None required. Config is part of the existing block payload.

### Modified Endpoints
- **Backend `PATCH /api/lessons/{lessonId}`** or **`PUT /api/lessons/{lessonId}`** — Must ensure the `config` field in each `block` object is persisted and returned. This is a backend concern.
- **Frontend API client** — No change needed if the API client serializes the full block object (which it does via `apiClient.patch/put`). Verify that `config` is not stripped by any request transformer.

### Error Handling
- If `config` is absent in API response, fallback to `getDefaultConfig(type)`.
- No new error states required on the frontend for this feature.

### Authentication
- No change. Config is scoped to lesson/block level; existing lesson ownership authorization applies.

---

## Architecture Impact

### Component Architecture
- A new `config/` subdirectory is created under `/blocks/`, containing all configuration UI components.
- The feature follows the **feature-based folder structure** per `frontend-rules.md`.
- `BlockSettings` becomes a host for two concerns: **Content Editing** (existing `BlockEditor`) and **Configuration** (new `BlockConfigPanel`). These are cleanly separated by tabs or sections.
- All specific config components are pure UI (no API calls, no side effects). They receive config state as props and emit change events.

### State Management
- **Local state only** in `BlockSettings` — `localConfig` state mirrors `block.config`.
- `localConfig` is initialized from `block.config ?? getDefaultConfig(block.type)`.
- On save: `localConfig` is merged into `localBlock` and passed to `onBlockUpdate`.
- **No global state changes** required.

### Routing
- No new routes.

### Data Flow
```
BlockSettings
  ├── localBlock (existing)
  ├── localConfig (NEW — derived from localBlock.config + defaults)
  │
  ├── [Content Tab] → BlockEditor (existing)
  └── [Config Tab] → BlockConfigPanel
        ├── CommonConfigSection → onChange → setLocalConfig
        └── BlockSpecificConfigSection → onChange → setLocalConfig

  [Save Button] → saveBlock()
    → onBlockUpdate({ ...localBlock, config: localConfig })
      → parent updates lesson state
        → API call persists block with config
```

---

## Performance Impact

### Bundle Size
- Estimated increase: **~15-25 KB** (gzipped) for all new config UI components.
- Mitigation: `BlockConfigPanel` is already inside a lazy-loaded sheet. The specific config sub-components are small and tree-shaken per block type.
- No heavy new dependencies added (Radix UI Slider is already available).

### Load Time
- No impact on initial page load — config components are only rendered when the settings sheet is opened.
- `getDefaultConfig()` is synchronous and trivial (switch statement) — no measurable performance impact.

### Runtime Performance
- Slider `onValueChange` must **not** trigger re-renders of the full block list.
- The `setLocalConfig` state is local to `BlockSettings` — it does not propagate to the lesson or editor canvas until "Save" is clicked.
- This design intentionally decouples configuration from live preview. (Live preview of config could be a future enhancement.)

### Optimization Strategies
- Debounce slider updates: 100ms debounce on `onConfigChange` to avoid rapid state churn.
- `React.memo` on `CommonConfigSection` and specific config components.
- `useCallback` on change handlers in `BlockConfigPanel`.

---

## Testing Impact

### Unit Tests (New)
| Test | Location |
|---|---|
| `getDefaultConfig` returns correct defaults for all block types | `blockConfigDefaults.test.ts` |
| `mergeWithDefaults` correctly merges partial config with defaults | `blockConfigUtils.test.ts` |
| `clampConfigValue` clamps to [min, max] correctly | `blockConfigUtils.test.ts` |
| `SliderNumberInput` renders with correct value and calls onChange | `SliderNumberInput.test.tsx` |
| `SliderNumberInput` clamps on blur | `SliderNumberInput.test.tsx` |
| `BlockConfigPanel` renders only applicable controls for IMAGE type | `BlockConfigPanel.test.tsx` |
| `BlockConfigPanel` renders only applicable controls for ACCORDION type | `BlockConfigPanel.test.tsx` |
| `CommonConfigSection` calls onChange correctly | `CommonConfigSection.test.tsx` |

### Integration Tests (New)
| Test | Scope |
|---|---|
| Save IMAGE block with config → API receives config field | API integration test |
| Load block with config → BlockSettings shows correct values | Component integration test |
| Template creation preserves block config | Template API integration test |

### E2E Tests (New — Playwright)
| Test | Scenario |
|---|---|
| Open IMAGE block → set padding 48 → save → reload → verify 48 | Full persistence flow |
| Open ACCORDION block → set single-open → preview → verify behavior | Preview rendering |
| Multiple blocks → each has independent config | Isolation test |

### Existing Tests to Update
- Any snapshot tests on `BlockSettings` will need to be updated to account for the new Configuration section.
- Any E2E tests that click "Save" on a block settings sheet should still pass (config is optional and additive).

---

## Dependency Impact

### New Packages
- **None** — Radix UI `Slider` is already available. No new packages required.

### Version Updates
- None

### Breaking Changes
- The `Block` interface gains an optional `config` field — this is backwards compatible. All consumers of `Block` that do not use `config` continue to work without change.
- Preview components that don't yet consume `config` will simply render with defaults — no visual regression for existing content.

---

## Risk Assessment

### Technical Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| `blockSetting.tsx` becomes unmaintainable (already 900+ lines) | High | Medium | Extract `BlockConfigPanel` into separate file; never inline config logic in `blockSetting.tsx` |
| Preview components for all 33+ blocks need updating | High | High | Create `useBlockConfig` hook; update one preview at a time with tests |
| Backend strips unknown fields from block payload | Medium | High | Confirm with backend team; add integration test for config persistence |
| Slider performance causes jank | Low | Medium | Debounce; local state; no canvas re-render until Save |
| Config defaults drift from reference specs | Medium | Medium | Single source of truth: `blockConfigDefaults.ts`; cross-check with reference matrix |

### Timeline Risks
- 33+ block types is a large surface area — underestimating the per-block preview update work is the primary timeline risk.
- Mitigation: Phase the work; prioritize the most-used blocks first.

### Quality Risks
- Visual parity with Articulate reference screenshots requires careful CSS implementation.
- Mitigation: Assign dedicated QA time for visual regression review.

---

## Implementation Priority

### High Priority (Must Have — Sprint 1)
- `Block` type update with `config` field
- `BlockConfig` types for all block types
- `getDefaultConfig` utility
- `BlockConfigPanel` with Common Settings (padding, corner radius)
- Integration into `BlockSettings` sheet
- Config save/load cycle (API persistence)
- Preview rendering for: TEXT, IMAGE, VIDEO, ACCORDION, ACTION_BUTTON

### Medium Priority (Should Have — Sprint 1 continuation)
- Specific config for: QUOTE variants, LIST variants, TAB, QUIZ, CHARTS, TIMELINE, TABLE
- All carousel-type blocks
- ANNOUNCEMENT/CALLOUT variants

### Low Priority (Nice to Have — Sprint 2)
- Live preview of config changes as sliders are dragged (before saving)
- Config reset to defaults button
- Copy config from one block to another

### Future Considerations
- Block-level theme presets (save a config as a named style)
- Global default config settings at the course/template level

---

## Effort Estimation

| Phase | Task | Estimate |
|---|---|---|
| Setup | Types, utilities, defaults | 0.5 day |
| Foundation | BlockConfigPanel + Common controls | 1 day |
| Integration | Wire into BlockSettings, save/load | 0.5 day |
| Specific controls | All block-specific config UIs | 3 days |
| Preview rendering | Apply config in all 33+ preview components | 3 days |
| Testing | Unit + integration + E2E | 1.5 days |
| QA & visual review | Against Articulate reference | 1 day |
| **Total** | | **~10.5 days** |

---

**Template Version:** 1.0
**Feature:** Block Configuration System
**Created:** May 2026
**Based on:** `.ai/SDLC/requirement-intelligence-process/step-3-impact-analysis.md`

---

## Addendum: Impact Analysis for Additional Sub-Features

---

### Sub-Feature A: Block Style Panel — Impact

#### New Files

| File | Purpose |
|---|---|
| `src/features/editor/utils/blockStyleTypes.ts` | `BlockStyle` TypeScript interface |
| `src/features/editor/utils/blockStyleUtils.ts` | `getContrastColor(hex)`, `applyBlockStyle(style)` utilities |
| `src/features/editor/components/blocks/style/BlockStylePanel.tsx` | Popover panel — full background style UI |
| `src/features/editor/components/blocks/style/ColorSwatchGroup.tsx` | 8 preset color swatches |
| `src/features/editor/components/blocks/style/CustomColorPicker.tsx` | HEX input + `<input type="color">` + contrast selector |
| `src/features/editor/components/blocks/style/ContrastSelector.tsx` | Auto / Light / Dark radio group |
| `src/features/editor/components/blocks/style/ImageBackgroundPicker.tsx` | Upload / Replace / Crop controls (reuses existing image library) |
| `src/features/editor/components/blocks/style/OverlayControls.tsx` | Light/Dark toggle + opacity slider |
| `src/features/editor/hooks/useBlockStyle.ts` | Resolves final CSS class/style from `block.style` |

#### Modified Files

| File | Change |
|---|---|
| `src/types/course.ts` | Add `style?: BlockStyle` to `Block` interface |
| `src/features/editor/components/blocks/common/SortableBlockItem.tsx` | Add `BlockStyleButton` beside existing pencil icon |
| `src/features/editor/components/blocks/preview/*.tsx` (all) | Apply background style via `useBlockStyle(block)` |
| `src/features/editor/api/` | Confirm `style` field is included in block payload |

#### New Packages Required
- **None** — Radix UI `Popover` + `Slider` already available. Native `<input type="color">` used for color picker. Image upload reuses existing file library UI.

#### Effort Addition
| Task | Estimate |
|---|---|
| Types + utilities (`BlockStyle`, contrast calc) | 0.5 day |
| `BlockStylePanel` + sub-components | 1.5 days |
| `SortableBlockItem` style button integration | 0.5 day |
| Preview rendering for all blocks | 1 day |
| Testing | 0.5 day |
| **Sub-total** | **~4 days** |

---

### Sub-Feature B: Enhanced TinyMCE Toolbar — Impact

#### Modified Files

| File | Change |
|---|---|
| TinyMCE config file (in `src/lib/` or `src/components/`) | Add plugins: `fontsize`, `lineheight`, `letterspacing`, `tiny_mce_wiris` or LaTeX equivalent. Update `toolbar` string to include all new controls. |
| Shared `RichTextEditor` wrapper (if exists) | Update to pass new toolbar/plugin config |
| `blockEditor.tsx` | If TinyMCE config is inline, update the toolbar string there |

#### New Packages Required
| Package | Purpose |
|---|---|
| `@wiris/mathtype-tinymce6` OR `tinymce-mathjax` | LaTeX math equation editor plugin |

> Verify TinyMCE version compatibility before selecting math plugin.

#### Effort Addition
| Task | Estimate |
|---|---|
| Research + install math equation plugin | 0.5 day |
| Update TinyMCE toolbar config | 0.5 day |
| Test all new toolbar controls | 0.5 day |
| **Sub-total** | **~1.5 days** |

---

### Updated Total Effort Estimate

| Area | Original | Addendum |
|---|---|---|
| Block Configuration Panel (all 33 blocks) | ~10.5 days | — |
| Block Style Panel (Sub-Feature A) | — | +4 days |
| TinyMCE Toolbar Enhancement (Sub-Feature B) | — | +1.5 days |
| **Revised Total** | | **~16 days** |
