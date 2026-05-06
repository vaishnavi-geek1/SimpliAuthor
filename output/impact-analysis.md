# Impact Analysis - Scenario (Decision Path Block)

## Objective
Assess where Scenario block support affects the current lesson template editor stack, while avoiding regressions to existing block behavior.

## Affected Areas

### 1) Block Type System
- Add new block type constant (`SCENARIO`, plus optional legacy alias handling).
- Impact:
  - Block typing unions
  - Type checks in editor and preview routers

### 2) Block Insertion Menu
- Add Scenario item under `Interactive Element`.
- Impact:
  - Insert menu grouping and display order
  - New block default initialization path

### 3) Block Editor Routing
- New editor component must be mounted through existing block editor switch/registry.
- Impact:
  - Block settings slideout content rendering
  - Validation trigger lifecycle

### 4) Lesson Parse + Save Pipelines
- Existing lesson block parse logic must map server content -> scenario editor model.
- Existing save/update payload builders must serialize scenario model -> API content.
- Impact:
  - Create payload and update payload logic
  - Potential versioned content normalization

### 5) Validation Layer
- Scenario requires both:
  - Field-level checks (required values)
  - Graph-level checks (branch targets exist)
- Impact:
  - Save flow guards
  - Error-to-focus behavior in settings panel

### 6) Canvas/Card Preview
- Compact authoring preview summary required for canvas cards.
- Impact:
  - Render helper function updates

### 7) Learner Preview Renderer
- Runtime branch navigation and response flow must be supported.
- Impact:
  - Preview renderer route
  - Local interaction state transitions

## Regression Risk Matrix

### High Risk
- Save payload mapping:
  - Incorrect content schema can break backend persistence.
- Branch reference integrity:
  - Scene/content deletes can orphan actions.

### Medium Risk
- Drag-drop nesting:
  - Content reorder must stay within scene boundary.
- Type switching:
  - Dialogue to text can lose responses if not confirmed.

### Low Risk
- Insert menu visual changes
- Icon mapping updates

## Dependency & Reuse Opportunities
- Reuse existing:
  - DnD kit setup patterns
  - Select/switch/input UI components
  - Block settings validation architecture
  - Save/update mutation flows
  - Existing preview card patterns

## Non-Functional Impact

### Performance
- Scenario block carries nested data; rendering should avoid heavy re-renders.
- Recommended:
  - Scoped state updates
  - Stable IDs
  - Memoized selectors for active scene/content

### Accessibility
- New nested interactive editor expands keyboard path complexity.
- Requires explicit focus and announcement strategy.

### Scalability
- Must support multiple scenes and branching without brittle assumptions (e.g., fixed two-scene logic).

## Risk Mitigation Strategy
- Guard all critical invariants at save time.
- Normalize malformed/missing server content into safe defaults.
- Keep additive implementation only (no behavior change to existing block types).
- Add targeted UI fallback states for incomplete scenario data.

