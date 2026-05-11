# Decision Path (Scenario) Block Analysis

## 1) Feature Overview

### What is the Decision Path block
- The Decision Path block is a branching interactive learning block where authors create multiple scenes, each scene has ordered content, and learners navigate based on response choices.
- It is a composite block (not a simple text/media block): nested scene/content/response entities with branching references.
- It should be implemented as a single block type in the existing Lesson Editor architecture, with serialized `content` following current block payload conventions.

### Comparison with Articulate Rise Scenario
- Similar to Rise:
  - Scene-driven authoring with character/background context.
  - Dialogue and response-based branching.
  - Learner preview with speech bubble, persona expression, and response buttons.
- Platform-specific adaptation for this codebase:
  - Follows existing block insertion, block settings slideout, save/preview flow, and React Query API mutation patterns.
  - Uses existing UI primitives (`Button`, `Input`, `Textarea`, `Select`, `Switch`, etc.).
  - Keeps compatibility with existing `LessonEditor` create/update payload builder and validation pipeline.

---

## 2) UI Flow Analysis (from references + existing editor patterns)

### Left panel (Scenes + Content list)
- Displays ordered scenes (`1.0 Scene 1`, `2.0 Scene 2`, ...).
- Each scene expands to ordered scene content (`1.1`, `1.2`, etc.).
- Supports:
  - Add Scene
  - Add Content inside selected scene
  - Reorder scenes (drag/drop)
  - Reorder content within a scene (drag/drop)
  - Select scene or scene-content for editing
- Restriction:
  - No cross-scene drag for content.

### Right panel – Scene configuration
- Scene title (editable).
- Background image selector.
- Persona selector (`male` / `female`).
- Scene-level default expression.
- Scene-level toggles:
  - Show character throughout scene.
  - Optional scene-level accessibility description.

### Right panel – Content editor
- Content item types:
  - `dialogue`
  - `text`
- Dialogue content fields:
  - Heading (optional, supports screenshot pattern where heading may be shown).
  - Dialogue text (`required`)
  - Show character toggle
  - Character expression
  - Scene description (accessibility)
  - Audio (future-compatible field; use optional metadata)
- Text content fields:
  - Informational text (`required`)
  - Single next action (`required`)
  - No responses section.

### Right panel – Response configuration (dialogue only)
- Response list (ordered).
- Min 1, max 4 responses.
- Each response:
  - Response text (`required`)
  - Expression
  - Feedback
  - Scene description (accessibility)
  - Next action (`required`), with target when needed.

---

## 3) Data Structure Design

## Top-level block content
```json
{
  "version": 1,
  "settings": {
    "allowBackNavigation": true
  },
  "scenes": []
}
```

## Scene model
```json
{
  "id": "scene_xxx",
  "title": "Scene 1",
  "orderIndex": 1,
  "persona": "female",
  "defaultExpression": "neutral",
  "showCharacter": true,
  "background": {
    "fileId": "",
    "url": "",
    "altText": ""
  },
  "description": "",
  "contents": []
}
```

## Scene content model
```json
{
  "id": "content_xxx",
  "orderIndex": 1,
  "type": "dialogue",
  "heading": "",
  "text": "",
  "showCharacter": true,
  "expression": "neutral",
  "description": "",
  "audio": null,
  "responses": []
}
```

Text type variant:
```json
{
  "id": "content_xxx",
  "orderIndex": 2,
  "type": "text",
  "heading": "",
  "text": "",
  "description": "",
  "nextAction": {
    "type": "NEXT_CONTENT",
    "targetSceneId": null,
    "targetContentId": null
  }
}
```

## Response model (dialogue only)
```json
{
  "id": "response_xxx",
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
```

## Branching action types
- `NEXT_CONTENT`
- `SPECIFIC_CONTENT`
- `ANOTHER_SCENE`
- `NEXT_SCENE`
- `END_SCENARIO`
- `TRY_AGAIN`

---

## 4) All Possible User Scenarios

### Authoring flow scenarios
1. Add Scenario block -> auto initializes with:
   - 1 scene
   - 1 dialogue content
   - 1 response
2. Add scene -> becomes selectable and editable.
3. Delete scene:
   - if only one scene, blocked.
   - if referenced by branching, prompt and prevent until references are updated.
4. Reorder scenes:
   - order indices update.
   - `NEXT_SCENE` semantics follow current order.
5. Add content inside scene:
   - choose `dialogue` or `text`.
6. Reorder content in same scene via drag/drop.
7. Attempt cross-scene move:
   - blocked with warning.
8. Delete content:
   - if referenced by branching, prevent/save-block until fixed.
9. Dialogue <-> Text switching:
   - dialogue -> text: warning modal (responses will be removed).
   - text -> dialogue: initialize responses (min 1).
10. Response operations:
   - add response up to 4.
   - remove response but keep at least 1.
   - reorder responses.

### Learner flow scenarios
1. Learner sees current scene background + character + bubble content.
2. For dialogue content, learner chooses one response.
3. Optional feedback shown.
4. Navigation resolves next action:
   - Next content in same scene
   - Specific content
   - Another scene
   - Next scene
   - End scenario
   - Try again (repeat current content)
5. For text content, learner uses single next action CTA.

---

## 5) Edge Cases

1. Deleting a referenced scene/content:
   - Must invalidate or block deletion until references are repaired.
2. Missing branching action:
   - Response without next action is invalid.
3. Empty required fields:
   - Dialogue text empty.
   - Response text empty.
   - Text content empty.
4. Response overflow:
   - 4 responses max; hide/disable add button at max.
5. No responses on dialogue:
   - invalid (must have at least one).
6. Cross-scene content drag attempt:
   - reject and show toast.
7. Circular branch loops:
   - allowed but should not crash preview; optional warning.
8. `NEXT_SCENE` on last scene:
   - resolves to `END_SCENARIO`.
9. `SPECIFIC_CONTENT` target deleted:
   - validation failure; block save.
10. Persona/expression mismatch:
   - fallback to `neutral`.

---

## 6) Validation Rules Mapping

### Field-level validation
- Scene:
  - title optional (can default to `Scene n`).
  - background optional unless explicitly required by product.
- Dialogue content:
  - `text` required.
- Text content:
  - `text` required.
  - `nextAction` required.
- Response:
  - `text` required.
  - `nextAction` required.

### Block-level validation
- At least 1 scene.
- Every scene must have at least 1 content item.
- Dialogue content must have 1..4 responses.
- All branching references must resolve to existing scene/content where target is required.
- No invalid target type combinations.

### Save restrictions
- Save blocked if any required field missing.
- Save blocked if broken references exist.
- Save blocked if no content/scenes.
- Open block settings for Scenario and focus first invalid section.

---

## 7) Accessibility Plan

- Keyboard navigation:
  - Tab through scene list, content list, and form controls.
  - Arrow keys for response option navigation in preview.
  - Enter/Space to select response.
- Screen reader:
  - Landmark/region labels for scene navigator and editor panel.
  - Announce current scene and content position.
  - Announce branching result (e.g., "Moving to Scene 2").
- Focus management:
  - On scene/content selection, move focus to corresponding editor heading.
  - After branching in preview, focus first interactive element of next content.
  - On validation errors, focus first invalid control and expose inline message.

---

## 8) Responsive Behavior

- Desktop:
  - Split layout (left navigation + right editor).
- Tablet:
  - Reduced left panel width, compact controls.
- Mobile:
  - Stacked layout:
    1) Scene/content navigator
    2) Content editor
    3) Responses
  - Sticky primary actions for add/save where needed.

---

## 9) API Contract (Proposed)

### Request payload (block content)
```json
{
  "version": 1,
  "settings": {
    "allowBackNavigation": true
  },
  "scenes": [
    {
      "id": "scene_1",
      "title": "Scene 1",
      "orderIndex": 1,
      "persona": "male",
      "defaultExpression": "neutral",
      "showCharacter": true,
      "background": {
        "fileId": "file_123",
        "url": "",
        "altText": "Office background"
      },
      "description": "",
      "contents": [
        {
          "id": "content_1",
          "orderIndex": 1,
          "type": "dialogue",
          "heading": "",
          "text": "How would you handle this customer issue?",
          "showCharacter": true,
          "expression": "neutral",
          "description": "",
          "responses": [
            {
              "id": "res_1",
              "orderIndex": 1,
              "text": "I would listen first and clarify details.",
              "expression": "happy",
              "feedback": "Great start.",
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

### Response payload pattern
- Reuses existing bulk create/update model:
  - `type: "SCENARIO"` (or backend-aligned constant).
  - `content` contains full scenario graph.
  - `orderIndex` stays at block level as existing architecture.

### Notes for backend compatibility
- Keep unknown fields tolerated for forward compatibility (`version`, `settings`).
- Preserve IDs as stable client-generated UUIDs to avoid branch breakage on reorder.
- If backend returns transformed IDs, frontend must remap references on fetch.

---

## 10) Component Architecture Proposal

- `editor/scenario/ScenarioEditor.tsx`
  - Authoring UI for scenes, content, responses, branching, and reordering.
- `preview/scenario/ScenarioPreview.tsx`
  - Learner-facing runtime interaction flow.
- `editor/scenario/scenario-utils.ts`
  - Initializers, validation helpers, reference resolution, type switch helpers.
- Existing integration points:
  - `types/course.ts` add block type.
  - `addBlockMenu.tsx` add Scenario in Interactive Elements.
  - `blockEditor.tsx` route to `ScenarioEditor`.
  - `renderBlockPreview.tsx` compact card preview.
  - `preview/blockRenderer.tsx` runtime preview with branching.
  - `LessonEditor.tsx`:
    - parse server block to normalized scenario content
    - create default scenario block
    - serialize scenario content in save payload
    - save-time validation hook
  - `blockSetting.tsx` include Scenario-specific validation in existing switch.

---

## 11) Implementation Constraints Mapping

- No regression:
  - Additive changes only; no behavior changes for existing block types.
- Follow naming conventions:
  - Uppercase block type constant for payload (`SCENARIO`).
  - Existing camelCase content keys in editor state.
- Reuse architecture:
  - Existing block insertion/slideout/save/preview pipeline.
  - Existing dnd-kit strategy for reordering patterns.
  - Existing React Query mutation flow and payload builder approach.

---

## 12) Delivery Checklist

- [x] Documentation completed first (`decision-path-analysis.md`).
- [ ] New Scenario block type integrated end-to-end.
- [ ] Editor authoring UI complete (scenes/content/responses/branching).
- [ ] Learner preview complete (navigation/feedback/background/persona).
- [ ] Validation complete at field + block + save levels.
- [ ] Responsive + accessibility behavior implemented.
- [ ] API serialization/deserialization integrated in `LessonEditor`.

