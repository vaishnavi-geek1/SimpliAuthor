# Requirement Expansion - Scenario (Decision Path Block)

## Feature Goal
Implement a new interactive block named **Scenario (Decision Path Block)** under:
- `Lesson Templates`
- `Insert Block Here`
- `Interactive Element`

This block must replicate the **authoring and learner experience patterns of Articulate Rise Scenario** as closely as possible.

## Product Scope (Exact Rise-aligned behavior)

### Authoring Canvas
- Left navigation panel:
  - Ordered scene list (`1.0 Scene 1`, `2.0 Scene 2`, etc.)
  - Nested content entries per scene (`1.1`, `1.2`, ...)
  - Add scene action
  - Add content within scene action
- Right configuration panel:
  - Scene-level setup:
    - Scene title
    - Background image
    - Character visibility toggle
    - Persona display (male/female set)
  - Content-level setup:
    - Type selector: `Dialogue` or `Text`
    - Heading field (optional)
    - Dialogue/Text body field
    - Character expression selector
    - Accessibility scene description
    - Audio area placeholder/action

### Dialogue Content Behavior
- Required: dialogue text
- Response section:
  - Min responses: 1
  - Max responses: 4
  - Per response:
    - Response text (required)
    - Expression
    - Feedback
    - Accessibility description
    - Next action (required)

### Text Content Behavior
- Required: informational text
- No response list
- Single next action (required)

### Branching Actions
Support all:
- Next content
- Specific content
- Another scene
- Next scene
- End scenario
- Try again

### Initialization Defaults
On inserting block:
- 1 Scene created
- 1 Dialogue content created
- 1 Response created

### Scene/Content Management Rules
- Scene operations:
  - Add / Delete / Reorder
- Content operations:
  - Add / Reorder within same scene
  - Cross-scene movement must be blocked
- Type switching:
  - Dialogue -> Text requires warning (responses removal impact)
  - Text -> Dialogue creates responses section

## Validation Rules (Expanded)
- Block invalid if:
  - No scenes
  - Any scene has no content
  - Dialogue has no responses
  - Dialogue responses > 4
  - Missing required text fields
  - Missing required next action
  - Invalid target references
- Save must be prevented on invalid state

## Learner Preview Requirements
- Full-screen-like scenario visual:
  - Background image
  - Character with expression
  - Dialogue bubble/text card
  - Response buttons
  - Feedback display
  - Navigation based on branching action

## Accessibility Requirements
- Keyboard:
  - Tab navigation
  - Arrow key movement for choices
  - Enter/Space activation
- Screen reader:
  - Announce scene/content changes
  - Announce response/feedback transitions
- Focus management:
  - Move focus to next meaningful interactive target after transition

## Responsive Requirements
- Desktop: split (left navigator + right editor)
- Tablet: scaled split layout
- Mobile: stacked flow (character -> content -> responses)

## API and Data Contract Requirements
- No static mock persistence for final behavior
- Payload must serialize full scenario graph (scenes/contents/responses/actions)
- Keep API shape aligned to existing block save/update conventions

