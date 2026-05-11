# Step 4: Test Scenarios — Block Configuration System v2

> **Version:** 2.0
> **Input:** v2/0-requirement-input.md + v2/1-requirement-expansion.md + v2/2-impact-analysis.md

---

## Key Test Differences from v1

| Test Area | v1 | v2 |
|---|---|---|
| Vertical spacing max | 120 | **150** |
| Vertical spacing default | 0 | **25** |
| Corner radius max | 30 | **50** |
| Section spacing | Slider | **SegmentedControl (Narrow/Regular/Wide)** |
| Linked/unlinked spacing | Not tested | ✅ Now required |
| Conditional settings | Basic | ✅ All conditional relationships tested |
| Color picker | Not tested | ✅ HEX input + color picker |
| Block Style Panel | Addendum | ✅ Full test suite |
| TinyMCE toolbar | Addendum | ✅ Full test suite |

---

## Unit Test Scenarios

### `getDefaultConfig` Utility (v2 — updated expectations)

**Test 1: Paragraph returns correct v2 defaults**
- Action: `getDefaultConfig('PARAGRAPH')`
- Expected:
  ```json
  {
    "sectionSpacing": "narrow",
    "verticalSpacing": 25,
    "verticalSpacingLinked": true,
    "contentArea": "regular"
  }
  ```

**Test 2: Heading returns unlinked defaults**
- Action: `getDefaultConfig('HEADING_ONLY')`
- Expected: `{ ..., verticalSpacingLinked: false, verticalSpacingTop: 25, verticalSpacingBottom: 25 }`

**Test 3: Note returns correct defaults**
- Action: `getDefaultConfig('NOTE')`
- Expected includes: `noteSize: 'small'`, `noteColor: '#FFEFE9'`, `showIcon: true`, `iconColor: '#FF631E'`, `roundedCorners: 0`

**Test 4: Button returns correct defaults**
- Action: `getDefaultConfig('BUTTON')`
- Expected includes: `roundedCorners: 20`, `buttonColor: '#FF631E'`, `buttonPlacement: 'right'`, `buttonSize: 'compact'`, `showDescriptionText: true`

**Test 5: Knowledge Check (Multiple Choice) returns correct defaults**
- Action: `getDefaultConfig('MULTIPLE_CHOICE')`
- Expected includes: `correctAnswerColor: '#FF631E'`, `incorrectAnswerColor: '#000000'`

**Test 6: All ~38 block types return valid configs (parametrized)**
- Expected: Every config has at least `sectionSpacing`, `verticalSpacing`, `verticalSpacingLinked`

---

### `SegmentedControl` Component

**Test 7: Renders all options correctly**
- Setup: `<SegmentedControl options={['Compact','Regular','Large']} value="Regular" />`
- Expected: Three buttons rendered; "Regular" is selected (highlighted)

**Test 8: Calls onChange on option click**
- Action: Click "Compact"
- Expected: `onChange('compact')` called

**Test 9: Keyboard accessible**
- Action: Tab to control → ArrowRight to next option → Enter to select
- Expected: Selection changes; `onChange` called

**Test 10: Selected option has correct ARIA attributes**
- Expected: Selected button has `aria-pressed="true"` or `aria-selected="true"`

---

### `ColorPickerInput` Component

**Test 11: Renders HEX input with correct initial value**
- Setup: `<ColorPickerInput value="#FF631E" />`
- Expected: Input shows `#FF631E`; native color picker matches

**Test 12: Valid HEX input calls onChange**
- Action: Type `#2D6A4F` → blur
- Expected: `onChange('#2D6A4F')` called

**Test 13: Invalid HEX is rejected or sanitized**
- Action: Type `not-a-color` → blur
- Expected: Value reverts to previous valid color; no crash

**Test 14: Native color picker updates HEX input**
- Action: Change color picker to red
- Expected: HEX input updates to correct red HEX value

---

### `LinkedSpacingInput` Component

**Test 15: Linked mode — single slider controls both**
- Setup: Linked = true, value = 25
- Action: Drag slider to 60
- Expected: Both top and bottom become 60; `onChange({ top: 60, bottom: 60 })` called

**Test 16: Unlinked mode — separate controls**
- Setup: Linked = false, topValue = 25, bottomValue = 25
- Action: Change top slider to 80
- Expected: Top becomes 80; bottom stays 25

**Test 17: Link/unlink toggle switches mode**
- Setup: Linked = true
- Action: Click unlink icon
- Expected: Shows two separate sliders; current value splits to individual top/bottom

**Test 18: Vertical spacing clamps at 150**
- Action: Type 200 in numeric input → blur
- Expected: Value clamps to 150

**Test 19: Vertical spacing default is 25**
- Setup: Block with no config
- Expected: Slider and input show 25

---

### `ConditionalSection` Component

**Test 20: Hidden when showWhen = false**
- Setup: `<ConditionalSection showWhen={false}><Control /></ConditionalSection>`
- Expected: Control not visible (CSS hidden or not rendered)

**Test 21: Visible when showWhen = true**
- Expected: Control visible and focusable

**Test 22: Smooth transition on show/hide**
- Action: Toggle parent control → showWhen changes
- Expected: CSS transition animation plays (no instant flash)

---

### `BlockConfigPanel` (v2)

**Test 23: Note block shows all 8 settings in correct groups**
- Groups expected: Layout (3), Shape (1), Style (2), Icon (2 — conditional)
- If showIcon = true: Icon color is visible
- If showIcon = false: Icon color is hidden

**Test 24: Statement block — divider conditionals**
- Action: Toggle "Show divider" OFF
- Expected: Divider size and Divider spacing disappear

**Test 25: Button block — size value conditional**
- Action: Select "Regular" button size
- Expected: Button size value slider appears (with range 100–960, default 170)
- Action: Select "Compact"
- Expected: Button size value slider disappears

**Test 26: Quote on Image — overlay opacity conditional**
- Expected: Overlay opacity always visible (overlay is always set, just Light/Dark choice)

**Test 27: Numbered Divider — restart sequence conditional**
- Action: Toggle "Restart sequence" ON
- Expected: "Restart at" numeric stepper appears
- Action: Toggle OFF → stepper disappears

---

## Integration Test Scenarios

**Test 28: Note block save → load preserves all settings**
- Setup: Set noteColor=#2D6A4F, noteSize=large, showIcon=false, roundedCorners=20
- Action: Save → reload → open config
- Expected: All values match

**Test 29: Button block — buttonSizeValue persists only when visible**
- Action: Select Large, set value=500 → save → reload → select Compact
- Expected: Value still stored but control hidden

**Test 30: Multiple Choice correct/incorrect colors persist**
- Action: Set correctAnswerColor=#00AA00, incorrectAnswerColor=#CC0000 → save
- Expected: Colors visible in quiz feedback after save

**Test 31: Knowledge check feedback renders with config color**
- Precondition: correctAnswerColor=#00AA00
- Action: Answer question correctly in preview
- Expected: Correct answer highlight uses #00AA00 (not default #FF631E)

**Test 32: Heading block unlinked spacing persists**
- Action: Set top=60, bottom=0 → save → reload
- Expected: Top=60, Bottom=0; still unlinked

**Test 33: v1 config data does not crash (backwards compat)**
- Setup: Block with old v1 config `{ topPadding: 48, cornerRadius: 8 }`
- Expected: `mergeWithDefaults` normalizes → shows defaults; no error

---

## E2E Test Scenarios

### Journey 1: Paragraph Block Full Flow
1. Open lesson editor with PARAGRAPH block
2. Click pencil icon → Configuration tab
3. Set Content area = Compact
4. Set Section spacing = Wide
5. Set Vertical spacing = 60
6. Save → reload → verify values

### Journey 2: Note Block — Color & Icon
1. Open NOTE block Configuration
2. Change Note color to #2D6A4F
3. Toggle Show Icon OFF
4. Set Rounded corners to 25
5. Save → open preview
6. Expected: Green note background, no icon, rounded corners visible

### Journey 3: Button Block — Full Configuration
1. Open BUTTON block Configuration
2. Set Button placement = Left
3. Set Button size = Large
4. Set Button size value = 400
5. Set Button color = #2D6A4F
6. Set Rounded corners = 25
7. Save → preview
8. Expected: Left-aligned green button, 400px wide, 25px radius

### Journey 4: Knowledge Check Feedback Colors
1. Open MULTIPLE CHOICE block Configuration
2. Set Correct answer color = #00AA00
3. Set Incorrect answer color = #CC0000
4. Save → preview → answer correctly
5. Expected: Green highlight for correct; Red for incorrect

### Journey 5: Timeline Heading Style
1. Open TIMELINE block Configuration
2. Set Heading style = H3/H4
3. Save → preview
4. Expected: Timeline item titles render as H3; sub-items as H4

### Journey 6: Block Style Panel (Sub-Feature A)
1. Hover over any block → click 🎨
2. Select "Theme" background
3. Verify background updates live
4. Select "Custom" → enter #2D6A4F → select Auto contrast
5. Save lesson → preview
6. Expected: Green background; accessible text contrast

### Journey 7: TinyMCE Enhanced Toolbar
1. Click into TEXT block
2. Select text → set font size 24pt
3. Set line height 2
4. Insert math equation E = mc²
5. Save → preview
6. Expected: All formatting and equation render correctly

---

## Acceptance Criteria Checklist (v2)

### Functional
- [ ] All ~38 block types show only their applicable settings
- [ ] `sectionSpacing` (Narrow/Regular/Wide) works for all blocks
- [ ] `verticalSpacing` range is 0–150 with default 25
- [ ] Linked vertical spacing controls both T+B equally
- [ ] Unlinked vertical spacing (Heading, Subheading) has separate T+B controls
- [ ] Corner radius max is 50
- [ ] Content area (Compact/Regular/Large) applies correct max-width to block
- [ ] All conditional settings appear/disappear correctly
- [ ] HEX input + color picker work together for all color settings
- [ ] Config persists after save/refresh/reopen
- [ ] Style Panel (Sub-Feature A) fully functional
- [ ] TinyMCE toolbar (Sub-Feature B) fully functional

### Technical
- [ ] TypeScript strict compliance
- [ ] `SegmentedControl` is keyboard navigable
- [ ] `LinkedSpacingInput` toggle works correctly
- [ ] `ConditionalSection` transitions smoothly
- [ ] `getDefaultConfig` correct for all ~38 block types
- [ ] Unit test coverage ≥ 80% for all new components
- [ ] No regressions in existing block edit/save behavior
- [ ] WCAG 2.1 AA: all controls keyboard navigable, correct ARIA labels

### Quality
- [ ] Visual QA against approved Articulate reference screenshots
- [ ] All 7 E2E journeys pass
- [ ] No console errors in any configuration workflow

---

## Coverage Targets (v2)

| Area | Target |
|---|---|
| `blockConfigDefaults.ts` | 100% |
| `blockConfigUtils.ts` | 100% |
| `SegmentedControl` | 95%+ |
| `ColorPickerInput` | 90%+ |
| `LinkedSpacingInput` | 95%+ |
| `ConditionalSection` | 95%+ |
| `BlockConfigPanel` | 85%+ |
| Specific config components | 80%+ |
| Integration: save/load | 100% of documented scenarios |
| E2E journeys | 100% (7 journeys) |

---

**Version:** 2.0
**Feature:** Block Configuration System
**Created:** May 2026
