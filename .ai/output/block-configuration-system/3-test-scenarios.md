# Step 4: Test Scenarios — Block Configuration System

> **Template:** `SDLC/requirement-intelligence-process/step-4-test-scenarios.md`
> **Input:** `1-requirement-expansion.md` + `2-impact-analysis.md`

---

## Unit Test Scenarios

### Component: `getDefaultConfig` Utility

**Test 1: Returns correct defaults for IMAGE block**
- Setup: Import `getDefaultConfig` from `blockConfigDefaults.ts`
- Action: Call `getDefaultConfig('IMAGE')`
- Expected: `{ topPadding: 0, bottomPadding: 0, cornerRadius: 0, imageWidth: 'default' }`
- Edge Cases: Block type with no specific config returns only common defaults

**Test 2: Returns correct defaults for ACCORDION block**
- Action: Call `getDefaultConfig('ACCORDION')`
- Expected: `{ topPadding: 0, bottomPadding: 0, cornerRadius: 0, accordionBehavior: 'multiple' }`

**Test 3: Returns correct defaults for ACTION_BUTTON block**
- Action: Call `getDefaultConfig('ACTION_BUTTON')`
- Expected: `{ topPadding: 0, bottomPadding: 0, cornerRadius: 0, buttonAlignment: 'center' }`

**Test 4: Returns common-only defaults for TEXT block**
- Action: Call `getDefaultConfig('TEXT')`
- Expected: `{ topPadding: 0, bottomPadding: 0, cornerRadius: 0 }`

**Test 5: Returns common-only defaults for unknown/legacy block type**
- Action: Call `getDefaultConfig('title')`
- Expected: `{ topPadding: 0, bottomPadding: 0, cornerRadius: 0 }`
- Edge Case: No crash on unknown type

**Test 6: All ~33+ block types return a valid config object (parametrized)**
- Action: Test `getDefaultConfig(type)` for each known `BlockType`
- Expected: Every call returns an object with at least `topPadding`, `bottomPadding`, `cornerRadius`

---

### Component: `mergeWithDefaults` Utility

**Test 7: Merges partial config with defaults**
- Setup: `savedConfig = { topPadding: 48 }`, `defaults = { topPadding: 0, bottomPadding: 0, cornerRadius: 0, imageWidth: 'default' }`
- Action: Call `mergeWithDefaults(savedConfig, defaults)`
- Expected: `{ topPadding: 48, bottomPadding: 0, cornerRadius: 0, imageWidth: 'default' }`

**Test 8: Returns defaults when savedConfig is null/undefined**
- Action: `mergeWithDefaults(null, defaults)`, `mergeWithDefaults(undefined, defaults)`
- Expected: Returns `defaults` unchanged

**Test 9: Saved config fully overrides defaults**
- Setup: `savedConfig = { topPadding: 60, bottomPadding: 20, cornerRadius: 8, imageWidth: 'full' }`
- Action: `mergeWithDefaults(savedConfig, defaults)`
- Expected: Saved values take precedence over defaults

---

### Component: `clampConfigValue` Utility

**Test 10: Clamps value above max to max**
- Action: `clampConfigValue(150, 0, 120)`
- Expected: `120`

**Test 11: Clamps value below min to min**
- Action: `clampConfigValue(-5, 0, 120)`
- Expected: `0`

**Test 12: Returns value unchanged when within range**
- Action: `clampConfigValue(48, 0, 120)`
- Expected: `48`

**Test 13: Clamps corner radius correctly (max 30)**
- Action: `clampConfigValue(35, 0, 30)`
- Expected: `30`

---

### Component: `SliderNumberInput`

**Test 14: Renders with correct initial value**
- Setup: Render `<SliderNumberInput value={48} min={0} max={120} onChange={jest.fn()} label="Top Padding" />`
- Expected: Numeric input displays `48`; slider thumb at position 48/120

**Test 15: Calls onChange when slider is dragged**
- Setup: Mock `onChange`
- Action: Simulate slider value change to 60
- Expected: `onChange(60)` is called

**Test 16: Clamps numeric input on blur (above max)**
- Action: Type `150` in input field, trigger blur
- Expected: Input value becomes `120`; `onChange(120)` is called

**Test 17: Clamps numeric input on blur (below min)**
- Action: Type `-10` in input field, trigger blur
- Expected: Input value becomes `0`; `onChange(0)` is called

**Test 18: Numeric input and slider stay in sync**
- Action: Change slider to 75
- Expected: Numeric input displays `75`
- Action: Type `90` in numeric input
- Expected: Slider thumb position updates to 90

**Test 19: Label is associated with input (accessibility)**
- Expected: `<label htmlFor="...">` correctly points to the numeric `<input>`

**Test 20: Slider is keyboard accessible**
- Action: Tab to slider, press ArrowRight key
- Expected: Value increments by step (1)

---

### Component: `BlockConfigPanel`

**Test 21: Renders Common Settings for all block types**
- Setup: Render `<BlockConfigPanel block={imageBlock} onConfigChange={jest.fn()} />`
- Expected: "Top Padding", "Bottom Padding", "Corner Radius" controls are visible

**Test 22: Renders Image Width control only for IMAGE block**
- Setup: Render with `block.type = 'IMAGE'`
- Expected: "Image Width" radio group is present
- Not Expected: "Button Alignment" control is NOT present

**Test 23: Does NOT render Image Width for TEXT block**
- Setup: Render with `block.type = 'TEXT'`
- Expected: No "Image Width" control rendered

**Test 24: Renders Accordion Behavior only for ACCORDION block**
- Setup: Render with `block.type = 'ACCORDION'`
- Expected: "Open Behavior" radio group is present

**Test 25: Initializes with saved config values**
- Setup: Block with `config: { topPadding: 48, cornerRadius: 8, imageWidth: 'wide' }`
- Expected: Top Padding shows `48`, Corner Radius shows `8`, "Wide" is selected in Image Width

**Test 26: Initializes with defaults when config is missing**
- Setup: Block with no `config` field
- Expected: All controls show default values from `getDefaultConfig`

**Test 27: Calls onConfigChange when any control changes**
- Setup: Mock `onConfigChange`
- Action: Drag Top Padding slider to 60
- Expected: `onConfigChange({ ...currentConfig, topPadding: 60 })` is called

---

### Component: `CommonConfigSection`

**Test 28: Renders all three controls**
- Expected: Top Padding, Bottom Padding, Corner Radius sliders are all present

**Test 29: onChange emits correct field and value**
- Action: Change Bottom Padding to 32
- Expected: `onChange('bottomPadding', 32)` is called

---

## Integration Test Scenarios

### Feature: Block Config Save and Load

**Test 30: Save block with config → API payload includes config**
- Preconditions: User has ACCORDION block open, sets `accordionBehavior: 'single'`, top padding: 24
- Steps:
  1. Click "Save" in BlockSettings sheet
  2. Inspect API call payload
- Expected: Payload includes `config: { topPadding: 24, bottomPadding: 0, cornerRadius: 0, accordionBehavior: 'single' }`
- Error Cases: API failure should show existing toast error; config is NOT lost from local state

**Test 31: Load lesson → block config is applied to settings sheet**
- Preconditions: Lesson has IMAGE block with `config: { topPadding: 48, imageWidth: 'wide' }`
- Steps:
  1. Open the lesson in editor
  2. Open the IMAGE block settings
  3. Navigate to Configuration section
- Expected: Top Padding shows 48; "Wide" is selected for Image Width

**Test 32: Legacy block without config → defaults shown**
- Preconditions: Block in DB has no `config` field
- Steps:
  1. Open legacy block settings
  2. Navigate to Configuration section
- Expected: All controls show default values; no errors thrown

**Test 33: Template creation preserves block config**
- Preconditions: Lesson has blocks with custom config values
- Steps:
  1. Save lesson as template
  2. Create new lesson from template
  3. Open block settings in new lesson
- Expected: Config values from original lesson are present in template-derived lesson

**Test 34: Multiple blocks on same lesson have independent configs**
- Preconditions: Two IMAGE blocks — Block A has `imageWidth: 'full'`, Block B has `imageWidth: 'default'`
- Steps:
  1. Open Block A settings → verify `imageWidth: 'full'`
  2. Open Block B settings → verify `imageWidth: 'default'`
- Expected: No cross-contamination between block configs

---

## Accessibility Test Scenarios

### Feature: Block Configuration Panel

**ARIA Labels**
- All `SliderNumberInput` labels must be associated via `htmlFor` / `aria-labelledby`
- Slider must have `aria-valuemin`, `aria-valuemax`, `aria-valuenow`
- Radio groups must use `<fieldset>` + `<legend>` or `aria-group` equivalent

**Keyboard Navigation**
- Tab to slider → ArrowLeft/ArrowRight adjust value by 1
- Tab to numeric input → can type value, Enter to confirm
- Tab to radio group → ArrowUp/ArrowDown to change selection
- Tab to toggle → Space to toggle

**Screen Reader**
- Slider announces: "Top Padding, 48 of 120"
- Numeric input announces its label and current value
- Radio group announces group label and selected option

**Focus Management**
- When Configuration section is activated, first control receives focus
- No focus trap or unexpected focus loss

**Color Contrast**
- All label text meets 4.5:1 contrast ratio against panel background
- Slider track and thumb meet 3:1 contrast for interactive elements

---

## E2E Test Scenarios (Playwright)

### User Journey 1: Configure IMAGE Block — Persist and Verify

**Preconditions:** Author is logged in; lesson with one IMAGE block exists
**Steps:**
1. Navigate to lesson editor
2. Click on IMAGE block → BlockSettings sheet opens
3. Click "Configuration" tab
4. Set Top Padding to 48 (drag slider)
5. Set Corner Radius to 8 (type in numeric input)
6. Select "Wide" for Image Width
7. Click "Save"
8. Reload the page
9. Open the same IMAGE block settings
10. Navigate to Configuration tab

**Expected:** Top Padding = 48, Corner Radius = 8, Image Width = Wide (values persisted)
**Alternative Path:** If slider is hard to drag, type directly in numeric input

---

### User Journey 2: Preview Applies Config

**Preconditions:** IMAGE block with `imageWidth: 'wide'`, `topPadding: 48` saved
**Steps:**
1. Click "Preview" button in lesson editor
2. Observe the IMAGE block in preview

**Expected:**
- IMAGE renders at "wide" width (wider than default content width)
- Block has 48px top margin/padding applied
- No layout breakage

---

### User Journey 3: ACCORDION Single-Open Behavior

**Preconditions:** ACCORDION block with 3 items saved with `accordionBehavior: 'single'`
**Steps:**
1. Open lesson in preview
2. Click to open Accordion Item 1
3. Click to open Accordion Item 2

**Expected:** Item 1 closes when Item 2 opens (single-open enforced)

---

### User Journey 4: Course Template Preview

**Preconditions:** Course template has blocks with custom config
**Steps:**
1. Navigate to Templates
2. Preview the course template
3. Observe configured blocks

**Expected:** Config values are reflected correctly; no layout breakage in template preview

---

## Performance Test Scenarios

**Slider Render Performance**
- Rapid slider drag (10 moves/second) should not lag or cause visual jank
- Measurement: No frame drops below 60 FPS during slider interaction

**Config Panel Open Time**
- Settings sheet open → Configuration section renders in < 100ms
- Measurement: React DevTools Profiler

**Bundle Impact**
- All new config components gzipped should add < 25 KB to editor bundle
- Measurement: Next.js bundle analyzer

**Memory Usage**
- No memory leaks from slider event listeners
- Measurement: Chrome Memory tab — heap usage stable after repeated open/close cycles

---

## Security Test Scenarios

**Numeric Input Validation**
- Typing `<script>alert(1)</script>` in a numeric input → value is coerced to NaN → clamped to 0
- Slider only emits numeric values — no injection vector

**Authorization**
- Attempting to save block config via API without authentication → 401 response
- Attempting to edit another user's block via API → 403 response (existing auth; no change needed)

**Data Protection**
- Config object contains no PII or sensitive data
- Config is not logged to external services

---

## Acceptance Criteria Checklist

### Functional
- [ ] All ~33 block types have a configuration panel showing only their applicable settings
- [ ] Top and bottom padding enforce max value of 120
- [ ] Corner radius enforces max value of 30
- [ ] Configuration settings are saved with the block on "Save"
- [ ] Settings persist after page refresh
- [ ] Settings are correctly restored when block settings are reopened
- [ ] Settings render correctly in editor view
- [ ] Settings render correctly in lesson preview
- [ ] Settings render correctly in lesson template preview
- [ ] Settings render correctly in course template preview
- [ ] Multiple blocks each retain their own independent configuration
- [ ] A setting not applicable to a block type is NOT shown for that block

### Technical
- [ ] TypeScript strict compliance — no `any` in config-related code
- [ ] Radix UI Slider used for all slider controls
- [ ] `getDefaultConfig` utility tested for all block types
- [ ] Unit test coverage ≥ 80% for all new utils and components
- [ ] No regressions in existing block edit/save behavior
- [ ] Accessibility: all controls keyboard-navigable, ARIA labels correct
- [ ] Performance: slider interactions < 100ms response time

### Quality
- [ ] Code review completed
- [ ] Visual QA against Articulate reference screenshots completed
- [ ] E2E tests pass for all 4 user journeys above
- [ ] No console errors in any configuration workflow

---

## Test Coverage Targets

| Area | Target Coverage |
|---|---|
| `blockConfigDefaults.ts` | 100% (pure utility) |
| `blockConfigUtils.ts` | 100% (pure utility) |
| `BlockConfigPanel.tsx` | 85%+ |
| `CommonConfigSection.tsx` | 90%+ |
| `SliderNumberInput.tsx` | 90%+ |
| Specific config components | 80%+ |
| Integration: save/load cycle | 100% of documented scenarios |
| E2E: critical user journeys | 100% of documented journeys |

---

**Template Version:** 1.0
**Feature:** Block Configuration System
**Created:** May 2026
**Based on:** `.ai/SDLC/requirement-intelligence-process/step-4-test-scenarios.md`

---

## Addendum: Test Scenarios for Additional Sub-Features

---

### Sub-Feature A: Block Style Panel — Test Scenarios

**Test A1: Style button is visible on block hover**
- Setup: Lesson editor with one TEXT block
- Action: Hover over the block
- Expected: Style icon button appears beside the pencil icon

**Test A2: Style panel opens on click**
- Action: Click the Style icon button
- Expected: Popover opens showing 8 background color swatches

**Test A3: Preset color applied correctly**
- Action: Click "Theme" swatch
- Expected: Block background applies the course theme color; text contrast adjusts

**Test A4: Custom HEX input updates background**
- Action: Click "Custom" → type `#FF6B35` in HEX input
- Expected: Block background becomes `#FF6B35`

**Test A5: Auto contrast calculates 4.5:1 ratio**
- Setup: Custom color `#1A1A2E` (very dark)
- Action: Select "Auto" contrast
- Expected: Text color switches to light (white or near-white) to achieve 4.5:1

**Test A6: Manual Light/Dark contrast does not auto-adjust**
- Action: Select "Dark" contrast manually on a light background
- Expected: Dark text applied; no automatic switching if color changes

**Test A7: Image background shows overlay controls**
- Action: Select "Image" → upload a photo
- Expected: Overlay section appears with Light/Dark options and opacity slider (0–100%)

**Test A8: Dark overlay darkens background and lightens text**
- Action: Select "Dark" overlay at 50% opacity
- Expected: `rgba(0,0,0,0.5)` overlay applied; text becomes lighter

**Test A9: Block style persists after save**
- Action: Apply "Theme Tint" background → click Save lesson → reload page
- Expected: Block still shows Theme Tint background

**Test A10: Block style renders in lesson preview**
- Action: Open lesson preview
- Expected: All configured background styles render correctly; no white-flash or missing styles

**E2E Journey A1: Custom color + auto contrast + save + preview**
1. Open a TEXT block style panel
2. Select Custom → enter `#2D6A4F`
3. Set contrast to Auto
4. Save lesson
5. Open preview
- Expected: Block has green background; text is light-colored; 4.5:1 contrast maintained

**E2E Journey A2: Image background with dark overlay**
1. Open any block style panel
2. Select Image → upload photo
3. Set Dark overlay at 50%
4. Save → open preview
- Expected: Photo is background; dark overlay applied; text is legible

---

### Sub-Feature B: Enhanced TinyMCE Toolbar — Test Scenarios

**Test B1: Font size dropdown shows 6–144pt range**
- Setup: Open any text block
- Action: Click Font Size control in toolbar
- Expected: Range 6–144pt visible; current selection highlighted

**Test B2: Default font size is 17pt for body text**
- Setup: New TEXT block with no formatting
- Action: Click into text
- Expected: Font size selector shows 17pt

**Test B3: Setting font size 24pt persists on save**
- Action: Select text → set font size 24pt → save block
- Expected: Block content HTML contains `font-size: 24pt` (or equivalent)

**Test B4: Line height selector applies correctly**
- Action: Click inside paragraph → select Line Height → choose 2.0
- Expected: CSS `line-height: 2` applied to paragraph

**Test B5: Letter spacing applies correctly**
- Action: Select text → choose Letter Spacing 3
- Expected: CSS `letter-spacing: 3px` applied

**Test B6: Math equation dialog opens**
- Action: Position cursor in text → click √ (Math) button
- Expected: LaTeX editor dialog opens

**Test B7: Math equation inserts inline**
- Action: Type `x^2 + y^2 = r^2` in LaTeX dialog → click Insert
- Expected: Rendered equation appears inline in the text block

**Test B8: "Edit with AI" button launches AI panel**
- Action: Select text → click ✨ (AI) button
- Expected: Existing AI Assistant panel opens with selected text pre-loaded

**Test B9: Bullet style color change works**
- Action: Create bulleted list → click Bullet Styles → select red color
- Expected: Bullet points render in red

**Test B10: Clear Formatting removes all inline styles**
- Action: Apply Bold + 24pt + red color → click Clear Formatting
- Expected: Text returns to default styling

**Test B11: Undo/Redo work correctly**
- Action: Apply Bold → click Undo
- Expected: Bold is removed
- Action: Click Redo
- Expected: Bold is re-applied

**Accessibility Test B12: Toolbar keyboard navigation**
- Action: Tab into TinyMCE toolbar
- Expected: Each toolbar button is focusable and activatable via keyboard

**E2E Journey B1: Full formatting workflow**
1. Open TEXT block
2. Select a sentence → set font size 24pt
3. Select another sentence → set line-height 2
4. Insert math equation `E = mc^2`
5. Save block
6. Open lesson preview
- Expected: All formatting is visible and correctly rendered in preview
