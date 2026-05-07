# Step 1: Requirement Input — Block Configuration System

> **Template:** `SDLC/requirement-intelligence-process/step-1-requirement-input-template.md`
> **Feature Folder:** `.ai/output/block-configuration-system/`

---

## Feature Overview

**Feature Name:** Block-Level Configuration Panel for Authoring Components

**Feature Type:** Lesson Editor — Configuration System for Course Authoring Components

**Priority:** High

**Estimated Complexity:** Very Complex

---

## Business Requirements

### Problem Statement
Currently, authoring blocks in SimpliAuthor (the Course Forge editor) do not support per-component configuration settings such as spacing, padding, corner radius, alignment, image width, or component-specific behavioral controls. Authors cannot fine-tune the visual appearance or behavior of each block without resorting to custom workarounds. This limits the quality and consistency of authored course content.

### Business Value
- Empowers course authors to produce professional, polished lesson pages without needing a designer.
- Reduces time-to-publish by allowing styling and layout control directly from the editor.
- Improves learner experience by enabling precise layout control per block.
- Positions SimpliAuthor competitively against tools like Articulate Rise and Lectora.
- Increases platform stickiness by delivering a richer, differentiated authoring experience.

### Success Criteria
- All ~33 block types expose a configuration panel with only applicable settings.
- Configuration settings are persisted per block, survive page refresh, and are correctly applied in preview.
- No existing block editing functionality is broken by this change.
- Settings work consistently in lesson creation, course templates, lesson templates, and preview modes.

---

## User Requirements

### Target Users
- **Course Authors / Instructors** — People who create and publish courses using the SimpliAuthor editor.
- **Course Administrators / Co-Admins** — People who manage templates and oversee course quality.

### User Journey
1. Author opens a lesson in the editor.
2. Author selects a block (e.g., an Image block) — the right panel opens showing the Block Settings sheet.
3. Author switches to a "Configuration" tab (or section) within the settings panel.
4. Author adjusts configuration options (e.g., sets top padding to 40px, corner radius to 8px, sets image width to "Wide").
5. Author saves the block — settings are persisted.
6. Author previews the lesson — configured appearance is reflected.
7. Author can re-open the block and see previously saved values.

### User Stories
- As a **course author**, I want to configure the top and bottom padding of any block so that I can control whitespace between content sections.
- As a **course author**, I want to set the corner radius of applicable blocks so that I can create a consistent visual style.
- As a **course author**, I want to configure the image width (e.g., Full, Wide, Default) on image-based blocks so that I can control image presentation.
- As a **course author**, I want the Accordion block to let me configure whether items open one-at-a-time or multiple-at-once so that I can define the desired interaction.
- As a **course author**, I want the Button block to support alignment controls so that I can position the button left, center, or right.
- As a **course author**, I want my configuration settings to be preserved when I close and reopen the editor so that I don't lose my work.
- As a **course author**, I want to see only the settings applicable to the selected block type so that the interface is not cluttered with irrelevant options.

---

## Functional Requirements

### Core Functionality
1. **Configuration Panel (Tab/Section):** A dedicated "Configuration" section inside the existing `BlockSettings` sheet for each block type.
2. **Common Configuration Controls (applicable to all or most blocks):**
   - **Top Padding:** Slider + numeric input, max value: 120, default: defined per component.
   - **Bottom Padding:** Slider + numeric input, max value: 120, default: defined per component.
   - **Corner Radius:** Slider + numeric input, max value: 30, default: defined per component.
3. **Component-Specific Configuration Controls (per the reference matrix):**
   - Image width/layout options (Full, Wide, Default, etc.)
   - Alignment controls (Left, Center, Right) for buttons and text blocks
   - Accordion open behavior (Single open / Multiple open)
   - Tab style (Horizontal / Vertical)
   - Labeled graphics (Interactive Image) image width
   - Quote style configuration
   - Chart layout settings
   - List style overrides
   - Media player controls (show/hide controls, autoplay)
   - And others as per the attached reference documents
4. **Persistence:** All configuration values are saved with the block's data payload.
5. **Preview Rendering:** Configuration values are applied when rendering blocks in preview.
6. **Default Values:** Each block has predefined default configuration values loaded on first render.
7. **Template Support:** Configuration is included when blocks are exported/used in lesson or course templates.

### User Interactions
- Slider drag to adjust numeric values.
- Numeric input field for precision entry (with max constraint enforced).
- Radio buttons or segmented control for discrete options (alignment, image width, behavior modes).
- Toggle switches for boolean controls (e.g., autoplay, show controls).
- Visual feedback on the editor canvas as settings change.

### Data Requirements
- Block `config` object added to `Block` interface (optional, with typed sub-interfaces per block type).
- Default config values defined per block type.
- API must accept and return the `config` field when saving/loading lessons.
- No schema migration required for existing blocks (treat missing config as defaults).

---

## Technical Requirements

### Frontend Stack
- **Framework:** Next.js 15+ with App Router
- **Language:** TypeScript 5+ (strict mode)
- **Styling:** Tailwind CSS 3.4+ with custom design system
- **UI Library:** Radix UI primitives (Slider, RadioGroup, Switch, etc.)
- **Forms:** React Hook Form + Zod (for configuration form validation)
- **State:** Local state (`useState`) within `BlockSettings` component; block-level config object persisted via existing `onBlockUpdate` callback

### Integration Points
- `blockSetting.tsx` — Primary host component for the configuration panel UI
- `blockEditor.tsx` — May need to accept and pass config state to child editors
- Block preview components (`/blocks/preview/`) — Must apply config when rendering
- `Block` type in `src/types/course.ts` — Needs `config?: BlockConfig` field added
- API layer (`features/editor/api/`) — Must include config in save/load payloads
- `LessonEditor.tsx` — Passes block data; no structural change needed

### Performance Requirements
- Configuration panel renders instantly (no API calls on open).
- Slider interactions must not cause full block re-renders (debounce or local state).
- Bundle size impact must be minimal — use lazy loading for any heavy slider library if not already present.
- Config defaults are computed synchronously per block type using a `getDefaultConfig(type)` utility.

### Accessibility Requirements
- WCAG 2.1 AA compliance.
- Radix UI Slider is keyboard-navigable.
- All inputs have associated labels.
- Numeric inputs are properly constrained with `min`/`max` attributes.
- Focus is managed correctly when switching between tabs/sections in the settings sheet.

---

## Non-Functional Requirements

### Browser Support
- Chrome 120+, Firefox 120+, Edge 120+, Safari 17+

### Device Support
- Desktop only (the editor UI is not designed for mobile/tablet)

### Security Considerations
- All configuration values are numeric, string enums, or booleans — no free-text that could be injected.
- Max value constraints enforced on both client (input `max`) and schema (Zod validation).
- Config data is associated with block ownership; authorization is already handled at the lesson/course level.

### Internationalization
- All UI labels must use the existing i18n pattern (or be English strings pending i18n integration).
- Numeric input formatting should respect locale where applicable.

---

## Constraints and Assumptions

### Technical Constraints
- The existing `Block` type uses `content: any` — we must add a typed `config` field without breaking existing code.
- The `blockSetting.tsx` file is already large (~900 lines) — new configuration UI must be cleanly separated.
- No new third-party library should be introduced; use Radix UI's Slider primitive and existing UI components.

### Business Constraints
- All 33+ block types must be covered in a single sprint/story — implementation should be phased but complete.
- Visual design must match the approved Articulate screenshots exactly (see reference documents).

### Assumptions
- The backend API already accepts unknown additional fields in the block payload (or will be updated to persist the `config` object).
- Each block type's applicable configuration settings are fully defined in the reference matrix document.
- No A/B testing or feature flagging is required; this feature ships enabled for all users.

---

## Dependencies

### Prerequisite Features
- Existing `BlockSettings` sheet and `BlockEditor` framework must be stable (currently complete).
- Radix UI `Slider` primitive must be installed (verify in `package.json`).

### External Dependencies
- Articulate block-level configuration screenshots (`.ai/input/blocks/Articulate block level configuration screenshots.docx`)
- Articulate block-level configuration matrix (`.ai/input/blocks/Articulate block level configuration.xlsx`)
- Articulate block configuration summary (`.ai/input/blocks/Articulate block configuration summary.docx`)

### Team Dependencies
- UI/UX team to confirm final configuration options per block type.
- Backend team to confirm `config` field persistence in the lesson/block API.

---

## Acceptance Criteria

### Functional Acceptance Criteria
- [ ] Each block type shows only its applicable configuration options in the configuration panel.
- [ ] Top and bottom padding sliders enforce a maximum value of 120.
- [ ] Corner radius slider enforces a maximum value of 30.
- [ ] Configuration values are saved when the user clicks "Save" on the block settings sheet.
- [ ] Saved configuration values are reloaded correctly when the settings sheet is reopened.
- [ ] Configuration values are reflected in the editor canvas and lesson preview.
- [ ] Blocks in lesson templates and course templates retain their configuration.
- [ ] Multiple blocks on the same page each retain their own independent configuration.
- [ ] A configuration setting not applicable to a block type is NOT shown for that block.

### Technical Acceptance Criteria
- [ ] `Block` interface in `course.ts` includes a typed `config` optional field.
- [ ] `BlockConfig` types are defined per block type or via a discriminated union.
- [ ] Code follows `frontend-rules.md` (no `any`, strict TypeScript, Radix UI, Tailwind).
- [ ] Unit tests cover the `getDefaultConfig` utility and config rendering logic.
- [ ] Performance: slider interactions do not trigger unnecessary re-renders of the full block list.
- [ ] Cross-browser compatibility confirmed (Chrome, Firefox, Edge, Safari).

### Quality Assurance Criteria
- [ ] Code review completed.
- [ ] Integration tests pass for block save/load with config.
- [ ] Visual regression testing against Articulate reference screenshots.
- [ ] No regressions in existing block editing, saving, or preview functionality.

---

## Risk Assessment

### Technical Risks
- **Large file size of `blockSetting.tsx`:** Adding configuration UI may make it unmaintainable. Mitigation: Extract a `BlockConfigPanel` sub-component.
- **API compatibility:** If the backend doesn't persist the `config` field, settings will be lost on reload. Mitigation: Confirm with backend team early; implement local fallback if needed.
- **Default value drift:** Different block types have different defaults; if defaults are hardcoded inconsistently, they may diverge. Mitigation: Centralize defaults in a single `blockConfigDefaults.ts` file.
- **Preview rendering complexity:** 33+ block preview components each need to consume config. Mitigation: Use a shared `useBlockConfig(block)` hook that returns resolved config with defaults.

### Business Risks
- Delay in UI/UX sign-off on config options per block may block implementation.
- If configuration is not reflected correctly in preview, authors will distrust the tool.

### Mitigation Strategies
- Start implementation with the most-used block types (Text, Image, Video, Accordion) while design is finalized for others.
- Add an automated visual test harness early to catch preview rendering issues.

---

## Success Metrics

### Quantitative Metrics
- 100% of the ~33 listed block types have a configuration panel implemented.
- Zero regressions in existing block save/load behavior (measured by existing test suite).
- Configuration load time < 50ms (synchronous default resolution).

### Qualitative Metrics
- Authors report reduced friction when formatting lessons.
- QA team confirms visual parity with Articulate reference screenshots.
- No increase in support tickets related to block layout/spacing.

---

## Next Steps

### Immediate Actions
1. Review and confirm per-block configuration options from the reference matrix (`.ai/input/blocks/`).
2. Define `BlockConfig` TypeScript interfaces for all 33+ block types.
3. Confirm API `config` field persistence with the backend team.
4. Proceed to Step 2: AI-Expanded Requirements.

### Timeline
- Step 1-3 (Requirements + Impact Analysis): Day 1
- Step 4-5 (Test Scenarios + Solution Design): Day 2
- Implementation Phase 1 (Common controls + 5 key blocks): Days 3-5
- Implementation Phase 2 (All remaining blocks): Days 6-10
- QA and review: Days 11-12

### Stakeholders
- Product Owner (requirement sign-off)
- Lead Frontend Architect (technical design review)
- Backend Engineer (API contract)
- QA Engineer (test scenario validation)
- UI/UX Designer (visual design approval)

---

**Template Version:** 1.0
**Feature:** Block Configuration System
**Created:** May 2026
**Based on:** `.ai/SDLC/requirement-intelligence-process/step-1-requirement-input-template.md`
