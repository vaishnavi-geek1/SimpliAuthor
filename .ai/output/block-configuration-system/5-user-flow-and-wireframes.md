# User Flow & Wireframe — Block Configuration System

> **Type:** UX Documentation
> **Feature:** Block-Level Configuration Panel for ~33 Authoring Components
> **Created:** May 2026

---

## User Flows

### Flow 1: Author Configures a Block (Primary Flow)

```
START: Author is in Lesson Editor
    │
    ▼
Author clicks on a Block in the canvas
    │
    ▼
BlockSettings Sheet slides open (existing behavior)
    │
    ├── [Content Tab] ← default active tab
    └── [Configuration Tab] ← NEW
    │
    ▼
Author clicks "Configuration" tab
    │
    ▼
Configuration Panel renders:
    ├── ALWAYS: Common Settings (Top Padding, Bottom Padding, Corner Radius)
    └── CONDITIONAL: Block-Specific Settings (depends on block type)
    │
    ▼
Author adjusts settings (sliders, radio buttons, toggles)
    │
    ▼
Author clicks "Save Changes"
    │
    ├── Config saved to block object
    ├── Block updated in lesson state
    └── API call persists the change
    │
    ▼
Sheet closes / stays open (same as existing behavior)
    │
    ▼
Canvas reflects changes in next render
    │
END
```

---

### Flow 2: Author Re-opens Configured Block

```
START: Author has previously saved a block with custom config
    │
    ▼
Author clicks the same block in the canvas
    │
    ▼
BlockSettings Sheet opens
    │
    ▼
Author clicks "Configuration" tab
    │
    ▼
Panel shows PREVIOUSLY SAVED VALUES
  (e.g., Top Padding = 48, Image Width = Wide)
    │
    ▼
Author edits values OR clicks Cancel without changes
    │
    ▼
END
```

---

### Flow 3: Preview Applies Config

```
START: Author clicks "Preview" in the lesson editor
    │
    ▼
Lesson preview renders all blocks
    │
    ▼
For each block:
  ├── Resolve config = savedConfig merged with defaults
  ├── Apply topPadding / bottomPadding to block wrapper
  ├── Apply cornerRadius to block wrapper
  └── Apply block-specific styles (imageWidth, alignment, etc.)
    │
    ▼
Preview displays lesson with all configured styles applied
    │
END
```

---

### Flow 4: Template Usage

```
START: Author saves lesson as template
    │
    ▼
Template stores all block data INCLUDING config fields
    │
    ▼
Another author creates lesson from this template
    │
    ▼
New lesson inherits block configs from template
    │
    ▼
Author opens any block → Configuration tab shows template values
    │
    ▼
Author can override template config per block
    │
END
```

---

## Wireframes (ASCII)

### WF-01: BlockSettings Sheet — Tabs Layout

```
┌──────────────────────────────────────────┐
│  📦 Image Block Settings            ✕   │
├──────────────────────────────────────────┤
│  ┌──────────┐  ┌───────────────────┐    │
│  │ Content  │  │  Configuration ←  │    │  ← Tabs
│  └──────────┘  └───────────────────┘    │
├──────────────────────────────────────────┤
│                                          │
│  ┌──── SPACING ─────────────────────┐   │
│  │                                  │   │
│  │  Top Padding                     │   │
│  │  ━━━━━━━━━●━━━━━━━━━━━━━━  [48] │   │
│  │                                  │   │
│  │  Bottom Padding                  │   │
│  │  ●━━━━━━━━━━━━━━━━━━━━━━━   [0] │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── STYLE ───────────────────────┐   │
│  │                                  │   │
│  │  Corner Radius                   │   │
│  │  ━━━━━●━━━━━━━━━━━━━━━━━━   [8] │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── IMAGE SETTINGS ──────────────┐   │
│  │                                  │   │
│  │  Image Width                     │   │
│  │  ○ Full  ● Wide  ○ Default       │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
├──────────────────────────────────────────┤
│  [Cancel]           [Save Changes]       │
└──────────────────────────────────────────┘
```

---

### WF-02: SliderNumberInput Control

```
  Label Text
  ┌────────────────────────────────┬──────┐
  │ ━━━━━━━━━━●━━━━━━━━━━━━━━━━━━ │  48  │ px
  └────────────────────────────────┴──────┘
       Radix UI Slider (full width)   Input
```
- Slider and number input are always in sync.
- Number input has `min` / `max` attributes to enforce constraints.
- Blur on numeric input clamps the value.

---

### WF-03: Accordion Configuration Panel

```
┌──────────────────────────────────────────┐
│  🔽 Accordion Block Settings        ✕   │
├──────────────────────────────────────────┤
│  [ Content ]  [ Configuration ← ]        │
├──────────────────────────────────────────┤
│                                          │
│  ┌──── SPACING ─────────────────────┐   │
│  │  Top Padding    ●━━━━━━━━━   [0] │   │
│  │  Bottom Padding ●━━━━━━━━━   [0] │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── STYLE ───────────────────────┐   │
│  │  Corner Radius  ━━●━━━━━━    [8] │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── ACCORDION SETTINGS ──────────┐   │
│  │                                  │   │
│  │  Open Behavior                   │   │
│  │  ● Allow only one open at a time │   │
│  │  ○ Allow multiple open           │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
├──────────────────────────────────────────┤
│  [Cancel]           [Save Changes]       │
└──────────────────────────────────────────┘
```

---

### WF-04: Button Block Configuration Panel

```
┌──────────────────────────────────────────┐
│  🔘 Action Button Settings          ✕   │
├──────────────────────────────────────────┤
│  [ Content ]  [ Configuration ← ]        │
├──────────────────────────────────────────┤
│                                          │
│  ┌──── SPACING ─────────────────────┐   │
│  │  Top Padding    ━━●━━━━━━   [24] │   │
│  │  Bottom Padding ━━●━━━━━━   [24] │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── BUTTON SETTINGS ─────────────┐   │
│  │                                  │   │
│  │  Alignment                       │   │
│  │  ┌────────┬────────┬────────┐    │   │
│  │  │  Left  │ Center │ Right  │    │   │
│  │  │  [ ]   │  [✓]  │  [ ]  │    │   │
│  │  └────────┴────────┴────────┘    │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
├──────────────────────────────────────────┤
│  [Cancel]           [Save Changes]       │
└──────────────────────────────────────────┘
```

---

### WF-05: Video Block Configuration Panel

```
┌──────────────────────────────────────────┐
│  🎬 Video Block Settings            ✕   │
├──────────────────────────────────────────┤
│  [ Content ]  [ Configuration ← ]        │
├──────────────────────────────────────────┤
│                                          │
│  ┌──── SPACING ─────────────────────┐   │
│  │  Top Padding    ●━━━━━━━━━   [0] │   │
│  │  Bottom Padding ●━━━━━━━━━   [0] │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── VIDEO SETTINGS ──────────────┐   │
│  │                                  │   │
│  │  Video Width                     │   │
│  │  ● Full  ○ Wide  ○ Default       │   │
│  │                                  │   │
│  │  Autoplay              [ ○ Off ] │   │
│  │  Show Controls         [ ● On  ] │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
├──────────────────────────────────────────┤
│  [Cancel]           [Save Changes]       │
└──────────────────────────────────────────┘
```

---

### WF-06: Chart Block Configuration Panel

```
┌──────────────────────────────────────────┐
│  📊 Bar Chart Settings              ✕   │
├──────────────────────────────────────────┤
│  [ Content ]  [ Configuration ← ]        │
├──────────────────────────────────────────┤
│                                          │
│  ┌──── SPACING ─────────────────────┐   │
│  │  Top Padding    ●━━━━━━━━━   [0] │   │
│  │  Bottom Padding ●━━━━━━━━━   [0] │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── CHART SETTINGS ──────────────┐   │
│  │                                  │   │
│  │  Show Legend           [ ● On  ] │   │
│  │  Show Data Labels      [ ○ Off ] │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
├──────────────────────────────────────────┤
│  [Cancel]           [Save Changes]       │
└──────────────────────────────────────────┘
```

---

### WF-07: Quiz Block Configuration Panel

```
┌──────────────────────────────────────────┐
│  ❓ Quiz Block Settings             ✕   │
├──────────────────────────────────────────┤
│  [ Content ]  [ Configuration ← ]        │
├──────────────────────────────────────────┤
│                                          │
│  ┌──── SPACING ─────────────────────┐   │
│  │  Top Padding    ●━━━━━━━━━   [0] │   │
│  │  Bottom Padding ●━━━━━━━━━   [0] │   │
│  └──────────────────────────────────┘   │
│                                          │
│  ┌──── QUIZ SETTINGS ───────────────┐   │
│  │                                  │   │
│  │  Show Feedback         [ ● On  ] │   │
│  │  Allow Retry           [ ● On  ] │   │
│  │                                  │   │
│  └──────────────────────────────────┘   │
│                                          │
├──────────────────────────────────────────┤
│  [Cancel]           [Save Changes]       │
└──────────────────────────────────────────┘
```

---

## Block-to-Configuration Mapping (Quick Reference)

| Block | Common | Specific Controls |
|---|---|---|
| TEXT, SUMMARY | ✅ | — |
| HEADING_ONLY, SUBHEADING_ONLY, HEADING_TEXT, TEXT_WITH_SUBHEADING | ✅ | Text Alignment |
| ANNOUNCEMENT, ANNOUNCEMENT_NOTE | ✅ | Style (Info / Warning / Success / Error) |
| IMAGE, BANNER_IMAGE, INTERACTIVE_IMAGE | ✅ | Image Width (Full / Wide / Default) |
| VIDEO | ✅ | Video Width, Autoplay, Show Controls |
| AUDIO_PLAYER | ✅ | Autoplay |
| IMAGE_CAROUSEL | ✅ | Autoplay, Interval (seconds) |
| QUOTE_CAROUSEL | ✅ | Autoplay, Interval (seconds) |
| TWO/THREE_COLUMN_TEXT | ✅ | Column Gap (Small / Medium / Large) |
| TWO/THREE_COLUMN_IMAGE | ✅ | Image Gap (Small / Medium / Large) |
| QUOTE, QUOTE_LARGE_TEXT, QUOTE_BOXED, QUOTE_WITH_IMAGE | ✅ | — |
| BULLETED_LIST, NUMBERED_LIST, CHECKBOX_LIST | ✅ | — |
| ACCORDION | ✅ | Open Behavior (Single / Multiple) |
| TAB | ✅ | Tab Orientation (Horizontal / Vertical) |
| QUIZ | ✅ | Show Feedback, Allow Retry |
| SORT_AND_LEARN | ✅ | — |
| FLASH_CARDS_GRID, FLASH_CARDS_STACK | ✅ | Flip Animation (Horizontal / Vertical) |
| BAR/LINE/PIE/TREND/DISTRIBUTION CHART | ✅ | Show Legend, Show Labels |
| ACTION_BUTTON | ✅ | Button Alignment (Left / Center / Right) |
| ACTION_BUTTON_GROUP | ✅ | Alignment, Layout (Stack / Inline) |
| TIMELINE_VIEW | ✅ | Orientation (Horizontal / Vertical) |
| STEP_FLOW | ✅ | — |
| TABLE | ✅ | Striped Rows (On / Off) |
| CODE_EXAMPLE | ✅ | Show Copy Button |
| RESOURCE_FILE | ✅ | Allow Download |
| EMBED | ✅ | Embed Width (Full / Wide / Default) |
| SCENARIO | ✅ | — |

> **Common Settings** = Top Padding (0–120) + Bottom Padding (0–120) + Corner Radius (0–30)

---

## State Transitions

```
[Block Selected]
      │
      ▼
[Sheet Open] ──→ [Config Tab] ──→ [User Adjusts Controls]
      │                                       │
      │                              [localConfig updated]
      │                                       │
      │                              [User clicks Save]
      │                                       │
      ▼                                       ▼
[Sheet Closed]                   [block.config = localConfig]
                                              │
                                    [API persists block]
                                              │
                                    [Canvas/Preview updated]
```

---

## Design Decisions & Notes

1. **Tab vs Section:** The configuration options are placed in a **separate tab** ("Configuration") alongside the existing "Content" tab. This keeps the content editing experience clean and uncluttered, while making configuration discoverable.

2. **Save on Explicit Action Only:** Configuration changes are NOT applied live to the canvas. They are applied only after the user clicks "Save Changes." This matches the existing block editing UX pattern and prevents accidental live changes.

3. **Clamping vs Error Messages:** When a user enters a value outside the allowed range in the numeric input, the value is silently clamped on blur. No error toast is shown — the behavior is self-evident from the slider position.

4. **Component-Specific Sections Are Conditional:** If a block type has no specific configuration, only the Common Settings section is shown. The heading "Block Settings" is omitted in that case.

5. **No Visual Preview in Panel:** The configuration panel does not show a mini-preview of how the block will look. This is a deliberate simplicity choice for v1 — a live preview can be added as a future enhancement.

6. **Defaults Are Always Applied:** Even if a block has never been configured, `getDefaultConfig(type)` ensures the preview always receives a valid config object. This prevents `undefined` style crashes.

---

**Document Version:** 1.0
**Feature:** Block Configuration System
**Created:** May 2026
