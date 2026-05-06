# Solution Design - Scenario (Decision Path Block)

## Design Intent
Provide a Rise-like Scenario authoring + preview experience using existing lesson block architecture, without altering behavior of existing block types.

## Proposed Architecture

### New Editor Component
- `ScenarioEditor`
  - Manages:
    - Scene list (left panel)
    - Content list per selected scene
    - Right panel configuration forms
    - Dialogue response management
    - Branch action target selectors

### New Preview Component
- `ScenarioPreview`
  - Manages runtime learner state:
    - current scene index
    - current content index
    - response selection + feedback
    - branch navigation resolution

### Existing Integration Points
- Block type union update
- Add block menu update (Interactive section)
- Block editor routing update
- Compact block preview summary update
- Runtime preview renderer update
- Lesson parse/save pipeline update
- Block-level validation update

## Data Model Design

```json
{
  "version": 1,
  "settings": { "allowBackNavigation": true },
  "scenes": [
    {
      "id": "scene_x",
      "title": "Scene 1",
      "orderIndex": 1,
      "persona": "female",
      "defaultExpression": "neutral",
      "showCharacter": true,
      "background": { "fileId": null, "url": "", "altText": "" },
      "description": "",
      "contents": [
        {
          "id": "content_x",
          "orderIndex": 1,
          "type": "dialogue",
          "heading": "",
          "text": "",
          "showCharacter": true,
          "expression": "neutral",
          "description": "",
          "responses": [
            {
              "id": "res_x",
              "orderIndex": 1,
              "text": "",
              "expression": "neutral",
              "feedback": "",
              "description": "",
              "nextAction": {
                "type": "NEXT_CONTENT",
                "targetSceneId": null,
                "targetContentId": null
              }
            }
          ]
        }
      ]
    }
  ]
}
```

## Behavior Flows

### Insert Flow
1. User clicks `Insert Block Here` -> `Interactive Element` -> `Scenario`.
2. System creates default scenario content:
   - 1 scene
   - 1 dialogue content
   - 1 response
3. Settings panel opens for immediate authoring.

### Authoring Flow
1. Scene selected in left panel.
2. Scene/content forms displayed in right panel.
3. For dialogue content, response list editable with min/max constraints.
4. Branch actions mapped through dropdowns to scene/content targets.

### Preview Flow
1. Show scene visual context (background/character).
2. Render current content bubble/panel.
3. If dialogue: render responses.
4. On choice: show feedback (if any), resolve next action.
5. Update scene/content pointer.

## Validation Design

### In-editor constraints
- Response add disabled at 4.
- Response delete disabled at 1.
- Type switch confirmation for destructive conversion.

### Save-time constraints
- At least one scene.
- At least one content per scene.
- Required text fields filled.
- Dialogue response count 1..4.
- Required next action selected.
- Target IDs valid when action type requires target.

## Accessibility Design
- Semantically labeled panels:
  - Scene navigator
  - Content navigator
  - Content editor
  - Response editor
- Keyboard:
  - Tab sequence across nested controls
  - Enter/Space for action triggers
  - Arrow support for response navigation in preview
- Focus:
  - Move focus after scene/content transitions
  - Error focus on first invalid field

## Responsive Design
- Desktop:
  - 2-column editor split.
- Tablet:
  - Narrow left panel, right panel remains primary.
- Mobile:
  - Stacked sequence:
    1) scene/content nav
    2) editor fields
    3) response section

## API Design
- Block payload remains standard block wrapper:
  - `type: "SCENARIO"`
  - `content: <scenario graph>`
  - `orderIndex` managed at block level
- Parse path normalizes incomplete server payloads to safe defaults.

## Delivery Phasing
1. Type + insertion + routing skeleton
2. Scenario editor authoring UI
3. Save/parse integration
4. Validation hardening
5. Learner preview polish
6. Accessibility + responsive QA

