# Step 1: Requirement Input — Block Configuration System v2

> **Version:** 2.1 *(Updated May 2026 — reflects actual implementation)*
> **Template:** `SDLC/requirement-intelligence-process/step-1-requirement-input-template.md`
> **Feature Folder:** `.ai/output/block-configuration-system/v2/`
> **Source Data:** Excel configuration matrix (May 2026)
> **Implementation Status:** Phase 3 (routing) ✅ | Phase 5 (Style Panel) ✅ | Phase 6 (Preview Rendering) ✅

---

## Feature Overview

**Feature Name:** Block-Level Configuration Panel for Authoring Components (v2)

**Feature Type:** Lesson Editor — Configuration System for Course Authoring Components

**Priority:** High

**Estimated Complexity:** Very Complex

---

## What Changed from v1

| Area | v1 | v2 (This Document) |
|---|---|---|
| Vertical spacing range | 0–120 | 0–150 |
| Vertical spacing default | 0 | 25 |
| Corner radius max | 30 | 50 |
| Content area control | Not defined | Segmented: Compact / Regular / Large |
| Section spacing control | Simple slider | Segmented: Narrow / Regular / Wide |
| Config source | Approximate from screenshots | Exact from approved Excel matrix |
| Component count | ~33 | ~38 (new components added) |
| Background styling | Not in scope | ✅ Sub-Feature A (Style Panel) |
| TinyMCE toolbar | Not in scope | ✅ Sub-Feature B (Toolbar Enhancement) |
| **Config/Style button location** | Inside sheet as a tab | ✅ **INLINE on block canvas beside pencil** |

---

## UX Access Pattern — Inline Block Action Buttons ✅ IMPLEMENTED

> **Critical design decision (implemented):** The Configuration ⚙️ and Style 🎨 buttons appear **directly on the block card** in the lesson editor canvas — NOT inside the BlockSettings sheet. This matches the pattern of the existing pencil (✏️) edit button.

### Block hover action bar (top-right of each block) — **LIVE**
```
[✏️ Edit content]  [⚙️ Configuration]  [🎨 Style]  [🗑️ Delete]
```

| Button | Icon | Action | Status |
|---|---|---|---|
| ✏️ Edit content | `Pencil` | Opens BlockSettings sheet → Content panel directly | ✅ Done |
| ⚙️ Configuration | `Settings2` | Opens BlockSettings sheet → Configuration panel directly | ✅ Done |
| 🎨 Style | `Palette` | Opens `BlockStylePanel` Radix Popover inline on canvas | ✅ Done |
| 🗑️ Delete | `Trash2` | Removes block | ✅ Done |

### ⚠️ IMPORTANT: No tabs inside BlockSettings sheet (implemented deviation)
The final implementation uses **no tab switcher** inside the BlockSettings sheet. Each canvas button opens its specific panel directly — the sheet title changes to "Edit Block" or "Block Configuration" based on the entry point. This avoids any tab-switching requirement.

### BlockStylePanel — implemented as Radix Popover
- Opens **inline on the canvas** anchored to the 🎨 button
- Does **NOT** open a sheet/drawer
- Changes persist immediately to `block.style` on each interaction (live preview)
- Supports: 6 preset backgrounds + Custom HEX + Image with overlay

### Blocks that do NOT show action buttons
`section-break` / `SECTION_BREAK`, `step-marker` / `STEP_MARKER`, `spacing` / `SPACING` — show only the delete button.

---



## Component Categories & Components in Scope

### Text (6 components)
- Paragraph
- Paragraph with Heading
- Paragraph with Subheading
- Heading
- Subheading
- Table

### Announcement (2 components)
- Statement
- Note

### Quote (3 components)
- Quote
- Quote on Image
- Quote Carousel

### Gallery / Image (4 components)
- Carousel
- Two Column Grid
- Three Column Grid
- Four Column Grid

### Media (4 components)
- Audio
- Video
- Embed
- Attachment

### Reference (1 component)
- Code Snippet

### Chart (2 components)
- Line Chart
- Pie Chart

### Layout & Flow (4 components)
- Continue / Checkpoint
- Divider / Section Break
- Numbered Divider / Step Marker
- Spacer / Spacing

### Knowledge Check (4 components)
- Multiple Choice
- Multiple Response
- Fill in the Blank
- Matching

### Interactive (12 components)
- Accordion
- Tabs
- Labeled Graphic
- Process
- Scenario
- Sorting Activity
- Timeline
- Flashcard Grid
- Flashcard Stack
- Button
- Button Stack
- *(plus previously existing blocks: SORT_AND_LEARN, STEP_FLOW)*

**Total: ~42 component-setting groups across ~38 distinct block types**

---

## Business Requirements

### Problem Statement
Authors cannot configure per-block settings (layout, spacing, style, behavior) in the SimpliAuthor editor. This limits visual and pedagogical variety across lesson content.

### Business Value
- Enables professional-quality course layouts matching the Articulate Rise standard.
- Reduces time-to-publish by providing direct layout control in the editor.
- Differentiates the platform with per-block design flexibility.

### Success Criteria
- All ~38 block types expose their approved configuration options.
- Config persists per block across save/refresh/template.
- Style Panel (background) and TinyMCE toolbar enhancements are delivered.

---

## Functional Requirements (v2 — Corrected)

### Common Settings (apply to ALL blocks)
All blocks must support **Section spacing** (preset) and **Vertical spacing** (custom):

| Setting | Control | Options / Range | Default |
|---|---|---|---|
| Section spacing | Segmented control | Narrow / Regular / Wide | Narrow |
| Vertical spacing | Slider + numeric input | 0–150 | 25 |

> **Note (v2 change):** Vertical spacing range is **0–150** (not 0–120). Default is **25** (not 0).  
> Top and bottom spacing behavior varies per block — some are **linked**, some are **unlinked** (separate top/bottom controls).

### Content Area Width (applies to Text-based and some other blocks)
For blocks that support it:

| Setting | Control | Options | Default |
|---|---|---|---|
| Content area | Segmented control | Compact / Regular / Large | Regular |

### Shape (rounded corners — applies to specific blocks)

| Setting | Control | Range | Default |
|---|---|---|---|
| Rounded corners | Slider + numeric input | 0–50 | 0 (or 20 for buttons) |

> **Note (v2 change):** Corner radius max is **50** (not 30 as in v1).

---

## Complete Block Configuration Matrix (from Excel)

### Text Category

#### Paragraph
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |

#### Paragraph with Heading
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Layout | Heading spacing | Segmented | Narrow / Regular / Wide | Narrow |

#### Paragraph with Subheading
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Layout | Heading spacing | Segmented | Narrow / Regular / Wide | Narrow |

#### Heading
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (unlinked T+B) |

#### Subheading
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (unlinked T+B) |

#### Table
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Table Layout | Cell spacing | Segmented | Narrow / Regular / Wide | Narrow |

---

### Announcement Category

#### Statement
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Divider | Show divider | Toggle | On / Off | On |
| Divider | Divider size | Segmented | Small / Regular / Large | Small (conditional) |
| Divider | Divider spacing | Segmented | Narrow / Regular / Wide | Narrow (conditional) |

#### Note
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Shape | Rounded corners | Slider + number | 0–50 | 0 |
| Style | Note size | Segmented | Small / Regular / Large | Small |
| Style | Note color | Color picker / HEX | HEX | #FFEFE9 |
| Icon | Show icon | Toggle | On / Off | On |
| Icon | Icon color | Color picker / HEX | HEX | #FF631E (conditional) |

---

### Quote Category

#### Quote
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Quote Layout | Quote spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Avatar | Show author | Toggle | On / Off | On |
| Avatar | Author size | Segmented | Small / Regular / Large | Small (conditional) |

#### Quote on Image
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Quote Layout | Quote spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Quote Layout | Placement | Dropdown | Left / Center / Right | Left |
| Image Overlay | Image overlay | Dropdown | Light / Dark | Dark |
| Image Overlay | Overlay opacity | Slider + number | % | 25 (conditional) |
| Icon | Show quotation icon | Toggle | On / Off | On |
| Avatar | Show author | Toggle | On / Off | On |
| Avatar | Author size | Segmented | Small / Regular / Large | Small (conditional) |

#### Quote Carousel
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Border | Show border | Checkbox | On / Off | On |
| Quote Layout | Quote spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Avatar | Show author | Toggle | On / Off | On |
| Avatar | Author size | Segmented | Small / Regular / Large | Small (conditional) |

---

### Gallery / Image Category

#### Carousel / Two Column Grid / Three Column Grid / Four Column Grid
*(All four share the same settings)*

| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Shape | Rounded corners | Slider + number | 0–50 | 0 |
| Interaction | Open image on click | Checkbox | On / Off | On |

---

### Media Category

#### Audio
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Playback | Forward seeking | Checkbox | On / Off | On |

#### Video
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Media Layout | Video size | Dropdown | Compact / Regular / Large | Regular |
| Shape | Rounded corners | Slider + number | 0–50 | 0 |
| Playback | Forward seeking | Checkbox | On / Off | On |

#### Embed
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Media Layout | Embed size | Dropdown | Compact / Regular / Large | Regular |
| Border | Show border | Checkbox | On / Off | On |

#### Attachment
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |

---

### Reference Category

#### Code Snippet
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Style | Code background color | Color picker / HEX | Theme colors, custom HEX | #FAFAFA |

---

### Chart Category

#### Line Chart
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Heading | Title style | Segmented | H1 / H2 / H3 / H4 / H5 | H2 |
| Style | Chart color | Color picker / HEX | HEX | #FF631E |
| Style | Line style | Dropdown | Straight / Curved | Curved |

#### Pie Chart
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Heading | Title style | Segmented | H1 / H2 / H3 / H4 / H5 | H2 |
| Data Display | Show values as | Dropdown | Numeric / Percentage | Percentage |

---

### Layout & Flow Category

#### Continue / Checkpoint
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Button | Button size | Segmented | Compact / Regular / Large | Regular |
| Button | Button size value | Slider + number | 100–960 | 760 (conditional) |
| Button | Button color | Color picker / HEX | HEX | #FF631E |
| Button | Rounded corners | Slider + number | 0–50 | 0 |

#### Divider / Section Break
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |

#### Numbered Divider / Step Marker
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Numbering | Restart sequence | Toggle | On / Off | On |
| Numbering | Restart at | Numeric stepper | Numeric | 1 (conditional) |

#### Spacer / Spacing
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |

---

### Knowledge Check Category

#### Multiple Choice / Multiple Response / Fill in the Blank / Matching
*(All four share the same settings)*

| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Content area | Segmented | Compact / Regular / Large | Regular |
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Feedback Style | Correct answer color | Color picker / HEX | HEX | #FF631E |
| Feedback Style | Incorrect answer color | Color picker / HEX | HEX | #000000 |

---

### Interactive Category

#### Accordion
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Heading | Heading style | Segmented | H1 / H2 / H3 / H4 / H5 | H2 |
| Behavior | Expansion mode | Dropdown | Multi Open / Single Open | Single Open |
| Interaction | Open image on click | Checkbox | On / Off | On |

#### Tabs
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Interaction | Open image on click | Checkbox | On / Off | On |

#### Labeled Graphic
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Media Layout | Image size | Dropdown | Compact / Regular / Large | Compact |
| Style | Marker color | Color picker / HEX | HEX | #FFFFFF |
| Shape | Rounded corners | Slider + number | 0–50 | 0 |
| Interaction | Open image on click | Checkbox | On / Off | On |

#### Process
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Heading | Heading style | Segmented | H1 / H2 / H3 / H4 / H5 | H2 |
| Label | Show step label | Toggle | On / Off | On |
| Label | Step label text | Text input | Free text | Empty (conditional) |
| Interaction | Open image on click | Checkbox | On / Off | On |

#### Scenario
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Heading | Heading style | Segmented | H1 / H2 / H3 / H4 / H5 | H2 |

#### Sorting Activity
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |

#### Timeline
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Heading | Heading style | Segmented | H2/H3 / H3/H4 / H4/H5 | H2/H3 |
| Interaction | Open image on click | Checkbox | On / Off | On |

#### Flashcard Grid
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Layout | Size | Dropdown | Auto (+ others) | Auto |
| Hint | Interactive card hint | Checkbox | On / Off | On |

#### Flashcard Stack
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Hint | Interactive card hint | Checkbox | On / Off | On |

#### Button
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Content Display | Show description text | Toggle | On / Off | On |
| Layout | Button placement | Dropdown | Left / Right | Right |
| Layout | Button size | Segmented | Compact / Regular / Large | Compact |
| Layout | Button size value | Slider + number | Numeric | 170 (conditional) |
| Style | Button color | Color picker / HEX | HEX | #FF631E |
| Shape | Rounded corners | Slider + number | 0–50 | 20 |

#### Button Stack
| Setting Group | Setting Name | Control | Options | Default |
|---|---|---|---|---|
| Layout | Section spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Vertical spacing | Slider + number | 0–150 | 25 (linked T+B) |
| Content Display | Show description text | Toggle | On / Off | On |
| Layout | Button placement | Dropdown | Left / Right | Right |
| Layout | Button size | Segmented | Compact / Regular / Large | Compact |
| Layout | Button size value | Slider + number | Numeric | 170 (conditional) |
| Style | Button color | Color picker / HEX | HEX | #FF631E |
| Shape | Rounded corners | Slider + number | 0–50 | 20 |
| Layout | Button spacing | Segmented | Narrow / Regular / Wide | Narrow |
| Layout | Spacing value | Slider + number | Numeric | 25 (conditional) |

---

## Sub-Feature A: Block Style Panel (Background Styling)

**Entry Point:** Style icon (🎨) beside pencil icon on each block in canvas.

| Setting | Control | Options | Default |
|---|---|---|---|
| Background type | Color swatch group | Light / Gray / Theme / Theme Tint / Dark / Black / Custom / Image | Light |
| Custom color | HEX input + color picker | HEX | — |
| Contrast mode | Radio | Auto / Light / Dark | Auto |
| Background image | File picker (upload/replace/crop) | — | — |
| Overlay type | Toggle | Light / Dark | Dark |
| Overlay opacity | Slider + number | 0–100% | 25 |

---

## Sub-Feature C: Enhanced TinyMCE Text Formatting Toolbar

All 18 toolbar controls as specified (see v1 addendum — unchanged in v2).

---

## Acceptance Criteria (v2 — with implementation status)

### Canvas UX
- [x] ✏️ Edit, ⚙️ Config, 🎨 Style buttons visible on block hover
- [x] Each button opens its specific panel with no tab-switching required
- [x] Blocks with no configurable content (section-break, step-marker, spacing) show only Delete

### Block Style Panel (Sub-Feature A)
- [x] 🎨 style button opens Radix Popover inline on canvas
- [x] 6 preset background types (Light, Gray, Theme, Theme Tint, Dark, Black)
- [x] Custom HEX color + Auto/Light/Dark contrast mode
- [x] Image background with overlay (Light/Dark) + opacity 0–100%
- [x] Style changes apply to `block.style` immediately (live preview in canvas)
- [x] `BlockStyleWrapper` applies resolved background CSS to canvas card

### Preview Rendering (Phase 6)
- [x] All ~42 block type strings (both SCREAMING_SNAKE_CASE and kebab-case) render correctly in canvas preview
- [x] `BlockRenderer` used directly in `SortableBlockItem` (same as learner view)
- [x] `BlockPreviewBoundary` error boundary prevents individual block crashes from breaking canvas
- [x] Block previews render at natural height (no fixed max-height clip)
- [x] Title block renders prominently with `text-2xl font-bold` and underline
- [x] Vertical spacing from `block.config` reflected as padding in canvas preview
- [x] Background style from `block.style` applied live via `BlockStyleWrapper`

### Block Config Panel (Phase 4 — in progress)
- [ ] All ~38 block types show only their applicable config options
- [ ] Section spacing (Narrow/Regular/Wide) works for all blocks
- [ ] Vertical spacing range is 0–150; default is 25
- [ ] Linked T+B spacing works correctly (single control for both)
- [ ] Unlinked T+B spacing works (separate top + bottom controls for Heading/Subheading)
- [ ] Content area (Compact/Regular/Large) works for applicable blocks
- [ ] Corner radius max is 50
- [ ] All color pickers support HEX entry
- [ ] Conditional settings only appear when their parent control is enabled

### Remaining
- [ ] TinyMCE toolbar (Sub-Feature C) fully functional
- [ ] Config + style persists after save/refresh (backend integration)
- [ ] All settings render correctly in lesson learner preview

---

**Version:** 2.0
**Feature:** Block Configuration System
**Created:** May 2026
**Based on:** Excel configuration matrix (approved May 2026)
