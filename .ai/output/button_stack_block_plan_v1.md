# Implementation Plan: Button Stack Block (v1)

This document outlines the implementation details for the `ACTION_BUTTON_GROUP` block, which allows users to display multiple call-to-action buttons in a list.

## 1. Data Model & Types
- **Block Type**: `ACTION_BUTTON_GROUP`
- **Content Structure**:
  ```typescript
  interface ButtonStackItem {
    id: string;
    buttonText: string;
    supportingText?: string;
    actionType: 'WEB_LINK' | 'INTERNAL_LINK' | 'EMAIL' | 'NAVIGATE_LESSON' | 'EXIT_COURSE';
    destination: string;
  }

  interface ButtonStackContent {
    items: ButtonStackItem[];
  }
  ```

## 2. Editor UI Integration
- **File**: `src/features/editor/components/blocks/addBlockMenu.tsx`
    - Add "Button Stack" under the "Interactive" category.
- **File**: `src/features/editor/components/blocks/blockSetting.tsx`
    - Add validation for `ACTION_BUTTON_GROUP`:
        - Minimum 2 buttons required.
        - Each button must have a non-empty `buttonText` (max 100 chars).
        - Each button (except `EXIT_COURSE`) must have a non-empty `destination`.
        - Validate email formats and URLs.

## 3. Block Editor Component
- **New File**: `src/features/editor/components/blocks/editor/interactive/ButtonStackEditor.tsx`
    - **Management**:
        - List of buttons with drag-and-drop reordering.
        - "Add Button" button.
        - Delete button for each item (disabled if only 2 items remain).
    - **Per Item Fields**:
        - **Button Label**: Input (max 100 chars).
        - **Supporting Text**: Textarea.
        - **Action Type**: Select dropdown.
        - **Destination**: Conditional input.
    - **Logic**:
        - Use `crypto.randomUUID()` for unique item IDs to support stable reordering.

## 4. Preview & Rendering
- **File**: `src/features/editor/components/blocks/preview/blockRenderer.tsx`
    - Render a vertical stack of buttons.
    - **Layout**:
        - Desktop: Row-based (Description left, Button right).
        - Mobile: Stacked (Description top, Button bottom, full-width button).
    - **Truncation**: Labels > 20 chars truncated with ellipsis.

## 5. Execution Steps
1. Add `ACTION_BUTTON_GROUP` to `BlockType` (if not present) and Insertion Menu.
2. Update `LessonEditor.tsx` with normalization, payload, and initialization logic.
3. Create `ButtonStackEditor.tsx`.
4. Update `blockSetting.tsx` with stack-wide validation.
5. Implement rendering logic in `blockRenderer.tsx`.
6. Add tiny preview in `renderBlockPreview.tsx`.
