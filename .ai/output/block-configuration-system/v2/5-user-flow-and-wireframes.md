# User Flows & Wireframes — Block Configuration System v2

> **Version:** 2.1 *(Updated May 2026 — reflects actual implementation)*
> **Implementation Status:** Flows 1, 2, 3, 5, 8, 9 ✅ Implemented | Flows 4, 6, 7 🔄 Pending (Phase 4)

---

## Flow 1: Author Opens Configuration Panel for Any Block ✅ IMPLEMENTED

```
Author hovers over block on canvas
    │
    ▼
Inline action bar appears (top-right of block):
  [✏️ Edit content]  [⚙️ Configuration]  [🎨 Style]  [🗑️ Delete]
    │
    ├── [Clicks ✏️ Edit content]
    │       → BlockSettings sheet opens → title: "Edit Block"
    │         Content editor panel renders directly (NO TAB BAR)
    │
    ├── [Clicks ⚙️ Configuration]
    │       → BlockSettings sheet opens → title: "Block Configuration"
    │         BlockConfigPanel renders directly (NO TAB BAR)
    │           ├── Layout (always shown)
    │           │     ├── Content area (Compact / Regular / Large) ← if applicable
    │           │     ├── Section spacing (Narrow / Regular / Wide)
    │           │     └── Vertical spacing (Slider 0–150, linked or unlinked, default 25)
    │           └── [Block-specific groups]
    │
    └── [Clicks 🎨 Style]
            → BlockStylePanel Radix Popover opens INLINE on canvas (anchored to 🎨 button)
            → NO sheet opens — popover sits directly on the canvas
            ├── 6 preset color swatches (Light/Gray/Theme/Theme Tint/Dark/Black)
            ├── Custom: HEX input + color picker + Auto/Light/Dark contrast
            └── Image: upload + overlay type + opacity slider
            → Each change immediately updates block.style (live preview on card)
    │
    ▼
Author adjusts settings
    │
    ▼
For Config: Author clicks "Update"
    → config saved with block → lesson state updated → API persists

For Style: Changes are LIVE (no save button needed)
    → style saved with block automatically on each change
    │
END
```

---

## Flow 2: Author Sets Linked Vertical Spacing

```
Author opens Configuration tab for PARAGRAPH block
    │
    ▼
Sees "Vertical spacing" with single slider (linked mode — default)
Link icon (🔗) shown between T and B labels
    │
    ▼
Author drags slider to 60
    │
    ▼
Both top AND bottom spacing become 60px (linked)
    │
    ▼
Author saves → block renders with 60px top + 60px bottom padding
    │
END
```

---

## Flow 3: Author Uses Unlinked Spacing (Heading Block)

```
Author opens Configuration tab for HEADING block
    │
    ▼
Sees two separate sliders: "Top spacing" and "Bottom spacing"
(Heading block always shows unlinked — no toggle needed)
    │
    ▼
Author sets Top = 80, Bottom = 0
    │
    ▼
Author saves → block renders with 80px top, 0 bottom
    │
END
```

---

## Flow 4: Author Configures Note Block (Conditional Settings)

```
Author opens NOTE block Configuration
    │
    ▼
Layout group:
  - Content area: [Compact] [Regular✓] [Large]
  - Section spacing: [Narrow✓] [Regular] [Wide]
  - Vertical spacing: ━━━●━━━ [25]
    │
    ▼
Shape group:
  - Rounded corners: ━━━●━━━ [0]    (max 50)
    │
    ▼
Style group:
  - Note size: [Small✓] [Regular] [Large]
  - Note color: [🟧] [#FFEFE9 ]
    │
    ▼
Icon group:
  - Show icon: [●─────] ON
  - Icon color: [🟧] [#FF631E ]  ← Visible because Show icon is ON
    │
    ▼
Author toggles "Show icon" OFF
    │
    ▼
Icon color field fades out (ConditionalSection hides it with CSS transition)
    │
    ▼
Author saves
    │
END
```

---

## Flow 5: Author Configures Button Block

```
Author opens BUTTON block Configuration
    │
    ▼
Layout group:
  - Section spacing: [Narrow✓] [Regular] [Wide]
  - Vertical spacing: ━━━●━━━ [25]
  - Button placement: [Left / Right▾] → Right
  - Button size: [Compact✓] [Regular] [Large]
  - Button size value: (HIDDEN — Compact selected, not customizable)
    │
    ▼
Author selects "Large" from Button size
    │
    ▼
Button size value slider APPEARS (conditional)
━━━━━━━━━●━━━━━━ [170]  (range: numeric)
    │
    ▼
Author drags to 400
    │
    ▼
Style group:
  - Button color: [🟧] [#FF631E ]
    │
    ▼
Shape group:
  - Rounded corners: ━━━●━━━ [20]  (max 50)
    │
    ▼
Content Display group:
  - Show description text: [●─────] ON
    │
    ▼
Author saves
    │
END
```

---

## Flow 6: Author Configures Quote on Image

```
Author opens QUOTE ON IMAGE block Configuration
    │
    ▼
Layout group:
  - Content area: [Compact] [Regular✓] [Large]
  - Section spacing: [Narrow✓] [Regular] [Wide]
  - Vertical spacing: ━━━●━━━ [25]
    │
    ▼
Quote Layout group:
  - Quote spacing: [Narrow✓] [Regular] [Wide]
  - Placement: [Left▾] → Left / Center / Right
    │
    ▼
Image Overlay group:
  - Image overlay: [Light / Dark▾] → Dark
  - Overlay opacity: ━━━●━━━ [25]  (always visible with overlay)
    │
    ▼
Icon group:
  - Show quotation icon: [●─────] ON
    │
    ▼
Avatar group:
  - Show author: [●─────] ON
  - Author size: [Small✓] [Regular] [Large]  (conditional — shown because Show author is ON)
    │
    ▼
Author saves
    │
END
```

---

## Flow 7: Block Style Panel (Background Styling)

```
Author hovers block → clicks 🎨 Style icon
    │
    ▼
BlockStylePanel popover opens:
┌─────────────────────────────┐
│  Style               [✕]    │
│  ─────────────────────      │
│  Background                 │
│  ┌──┐ ┌──┐ ┌──┐ ┌──┐      │
│  │  │ │  │ │  │ │  │      │
│  │L │ │Gr│ │Th│ │Tt│      │
│  └──┘ └──┘ └──┘ └──┘      │
│  ┌──┐ ┌──┐ ┌──┐            │
│  │Dk│ │Bk│ │Cu│ [Image]   │
│  └──┘ └──┘ └──┘            │
└─────────────────────────────┘
    │
    ├── [Clicks preset (Light/Gray/Theme/etc.)]
    │       → Block background updates instantly
    │
    ├── [Clicks Custom]
    │       → Custom color section expands:
    │         [🟧] [#FF631E ]  HEX + picker
    │         Contrast: ● Auto  ○ Light  ○ Dark
    │
    └── [Clicks Image]
            → Image picker appears:
              📤 Upload / 🔄 Replace / ✂️ Crop / ❌ Remove
            → Overlay section appears:
              Overlay: ○ None ● Dark ○ Light
              Opacity: ━━━●━━━ [25%]
    │
    ▼
Author closes popover (changes apply to block immediately in editor)
    │
    ▼
Author saves lesson → block.style persisted
    │
END
```

---

## Wireframes

### WF-00: Block Canvas — Inline Action Buttons

```
┌──────────────────────────────────────────────────────────┐
│  ≡  STEP FLOW                    [✏️] [⚙️] [🎨] [🗑️]     │  ← action bar on hover
│     INTERACTIVE PROCESS                                  │
│     3 slides (1 step + Intro/Summary)                   │
└──────────────────────────────────────────────────────────┘

Buttons (left to right):
  ✏️  Pencil     → Opens BlockSettings on CONTENT tab
  ⚙️  Settings2  → Opens BlockSettings on CONFIGURATION tab directly
  🎨  Palette    → Opens BlockStylePanel popover
  🗑️  Trash2     → Confirms and deletes block

Note: ✏️ ⚙️ 🎨 are hidden for blocks: section-break, step-marker, spacing
      🗑️ is always visible (except TITLE block)
```

---


```
┌────────────────────────────────────────────────┐
│  Paragraph Settings                        [✕]  │
│  ──────────────────────────────────────────    │
│  [ Content ]  [ Configuration ]                │
│  ──────────────────────────────────────────    │
│                                                 │
│  LAYOUT                                         │
│  Content area                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │ Compact  │ │ Regular✓ │ │  Large   │        │
│  └──────────┘ └──────────┘ └──────────┘        │
│                                                 │
│  Section spacing                                │
│  ┌────────┐ ┌────────┐ ┌────────┐             │
│  │ Narrow✓│ │Regular │ │  Wide  │             │
│  └────────┘ └────────┘ └────────┘             │
│                                                 │
│  Vertical spacing (linked)                      │
│  ━━━━━━━━━━━●━━━━━━━━━━  [25]  🔗             │
│  Top + Bottom                                   │
│                                                 │
│  ──────────────────────────────────────────    │
│  [Cancel]                    [Save Changes]     │
└────────────────────────────────────────────────┘
```

---

### WF-02: BlockSettings — Configuration Tab (Heading Block — Unlinked)

```
┌────────────────────────────────────────────────┐
│  Heading Settings                          [✕]  │
│  [ Content ]  [ Configuration ]                │
│  ──────────────────────────────────────────    │
│                                                 │
│  LAYOUT                                         │
│  Content area                                   │
│  [Compact] [Regular✓] [Large]                  │
│                                                 │
│  Section spacing                                │
│  [Narrow✓] [Regular] [Wide]                    │
│                                                 │
│  Top spacing                        [🔓 Unlink] │
│  ━━━━━━━━━━━●━━━━━━━━━━  [60]                  │
│  Bottom spacing                                 │
│  ●━━━━━━━━━━━━━━━━━━━━━  [0]                   │
│                                                 │
│  ──────────────────────────────────────────    │
│  [Cancel]                    [Save Changes]     │
└────────────────────────────────────────────────┘
```

---

### WF-03: BlockSettings — Note Block (All Setting Groups)

```
┌────────────────────────────────────────────────┐
│  Note Settings                             [✕]  │
│  [ Content ]  [ Configuration ]                │
│  ──────────────────────────────────────────    │
│                                                 │
│  LAYOUT                                         │
│  Content area  [Compact][Regular✓][Large]       │
│  Section spacing  [Narrow✓][Regular][Wide]      │
│  Vertical spacing  ━━━●━━━  [25]  🔗           │
│                                                 │
│  SHAPE                                          │
│  Rounded corners (0–50)                         │
│  ●━━━━━━━━━━━━━━━━━━━━  [0]                    │
│                                                 │
│  STYLE                                          │
│  Note size  [Small✓][Regular][Large]            │
│  Note color   [🟧] [#FFEFE9        ]           │
│                                                 │
│  ICON                                           │
│  Show icon  [●──────] ON                        │
│  Icon color   [🟧] [#FF631E        ]  ← shown  │
│                                                 │
│  ──────────────────────────────────────────    │
│  [Cancel]                    [Save Changes]     │
└────────────────────────────────────────────────┘
```

---

### WF-04: Block Style Panel States

```
STATE 1: Preset selected (Theme)
┌──────────────────────────────┐
│  Style                  [✕]  │
│  Background                   │
│  [L][Gr][Th✓][Tt][Dk][Bk]   │
│  [Custom] [Image]             │
└──────────────────────────────┘

STATE 2: Custom selected
┌──────────────────────────────┐
│  Style                  [✕]  │
│  Background                   │
│  [L][Gr][Th][Tt][Dk][Bk]    │
│  [Custom✓] [Image]           │
│  ─────────────────────────   │
│  Custom Color                 │
│  [🟧] [#2D6A4F        ]      │
│  Contrast                     │
│  ● Auto  ○ Light  ○ Dark     │
└──────────────────────────────┘

STATE 3: Image selected
┌──────────────────────────────┐
│  Style                  [✕]  │
│  Background                   │
│  [L][Gr][Th][Tt][Dk][Bk]    │
│  [Custom] [Image✓]           │
│  ─────────────────────────   │
│  📤 Upload  🔄 Replace  ✂️ Crop│
│  ─────────────────────────   │
│  Overlay                      │
│  ○ None  ● Dark  ○ Light     │
│  Opacity                      │
│  ━━━━━━━●━━━━━━  [25%]       │
└──────────────────────────────┘
```

---

### WF-05: TinyMCE Enhanced Toolbar Layout

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [✨AI] │ [B][I][U][S] │ [X₁][X¹] │ [17pt▾] │ [1.5▾] │ [0▾] │ [A🎨][🖊] │ [🔗] │
│ [¶▾] │ [≡▾] │ [1.][•] │ [⊙Styles] │ [→indent][←indent] │ [√Math] │ [↖][◈] │ [↺][↻] │
└─────────────────────────────────────────────────────────────────────────────────┘

Key:
  ✨AI    = Edit with AI (custom button)
  B I U S = Bold, Italic, Underline, Strikethrough
  X₁ X¹  = Subscript, Superscript
  17pt▾   = Font Size (6–144pt, default 17pt)
  1.5▾    = Line Height (1–4)
  0▾      = Letter Spacing (-2 to 10)
  A🎨 🖊  = Font color + Text background color
  🔗      = Hyperlink
  ¶▾      = Paragraph format (H1–H6, Normal)
  ≡▾      = Text alignment (L/C/R/J)
  1. •    = Ordered + Unordered List
  ⊙Styles = Bullet Styles (color + size)
  →← indent = Increase/Decrease Indent
  √Math   = Math Equation (LaTeX)
  ↖       = Select All
  ◈       = Clear Formatting
  ↺ ↻     = Undo / Redo
```

---

### WF-06: Knowledge Check — Feedback Colors

```
┌────────────────────────────────────────────────┐
│  Multiple Choice Settings                  [✕]  │
│  [ Content ]  [ Configuration ]                │
│  ──────────────────────────────────────────    │
│  LAYOUT                                         │
│  Content area  [Compact][Regular✓][Large]       │
│  Section spacing  [Narrow✓][Regular][Wide]      │
│  Vertical spacing  ━━━●━━━  [25]  🔗           │
│                                                 │
│  FEEDBACK STYLE                                 │
│  Correct answer color                           │
│  [🟧] [#FF631E        ]                        │
│                                                 │
│  Incorrect answer color                         │
│  [⬛] [#000000        ]                        │
│                                                 │
│  ──────────────────────────────────────────    │
│  [Cancel]                    [Save Changes]     │
└────────────────────────────────────────────────┘
```

---

### WF-07: Button Stack — Full Configuration

```
┌────────────────────────────────────────────────┐
│  Button Stack Settings                     [✕]  │
│  [ Content ]  [ Configuration ]                │
│  ──────────────────────────────────────────    │
│  LAYOUT                                         │
│  Section spacing  [Narrow✓][Regular][Wide]      │
│  Vertical spacing  ━━━●━━━  [25]  🔗           │
│  Button placement  [Left / Right▾]  Right       │
│  Button size  [Compact✓][Regular][Large]        │
│  Button size value  ━━━●━━━  [170]  ← hidden   │
│  Button spacing  [Narrow✓][Regular][Wide]       │
│  Spacing value  ━━━●━━━  [25]  ← hidden         │
│                                                 │
│  CONTENT DISPLAY                                │
│  Show description text  [●──────] ON            │
│                                                 │
│  STYLE                                          │
│  Button color  [🟧] [#FF631E        ]          │
│                                                 │
│  SHAPE                                          │
│  Rounded corners (0–50)  ━━━●━━━  [20]         │
│  ──────────────────────────────────────────    │
│  [Cancel]                    [Save Changes]     │
└────────────────────────────────────────────────┘
```

---

## Design Decisions (v2)

1. **Segmented control** is used instead of radio buttons for small option sets (≤4) to save vertical space.
2. **Linked/Unlinked** toggle is an inline icon button beside the vertical spacing control, not a separate section.
3. **Conditional settings** use `ConditionalSection` with CSS max-height transition — no jarring layout jumps.
4. **ColorPickerInput** uses native `<input type="color">` beside the HEX field — no third-party color picker library needed.
5. **Corner radius max is 50** (confirmed from excel) — `SliderNumberInput` updated to use `max={50}`.
6. **Vertical spacing max is 150, default is 25** — `SliderNumberInput` updated for all blocks.
7. **Style Panel** opens as a Radix `Popover` (already available) not a sheet — keeps authors on the canvas.

---

**Version:** 2.0
**Feature:** Block Configuration System
**Created:** May 2026
