# Implementation Plan: Action Button Block (v1)

This document outlines the implementation details for the `ACTION_BUTTON` block, a new interactive element that allows users to add a call-to-action button within a lesson.

## 1. Data Model & Types
- **File**: `src/types/course.ts`
- **Actions**:
    - Add `'action-button'` to the `BlockType` union.
    - Define `ActionButtonContent` structure:
      ```typescript
      interface ActionButtonContent {
        buttonText: string;
        supportingText?: string;
        actionType: 'WEB_LINK' | 'INTERNAL_LINK' | 'EMAIL' | 'NAVIGATE_LESSON' | 'EXIT_COURSE';
        destination: string;
      }
      ```

## 2. Editor UI Integration
- **File**: `src/features/editor/components/blocks/addBlockMenu.tsx`
    - Add "Action Button" under the "Interactive" category.
- **File**: `src/features/editor/components/blocks/blockSetting.tsx`
    - Update validation logic for `action-button`:
        - Ensure `buttonText` is not empty (max 100 chars).
        - Ensure `destination` is provided based on `actionType`.
        - Validate URL for `web-link` and `internal-link`.
        - Validate email(s) for `email`.

## 3. Block Editor Component
- **New File**: `src/features/editor/components/blocks/editor/interactive/ActionButtonEditor.tsx`
    - Fields:
        - **Button Text**: Input (max 100 chars).
        - **Action Type**: Select dropdown.
        - **Destination**: Conditional input based on Action Type:
            - `web-link`: URL input.
            - `internal-link`: Text input.
            - `email`: Email input (support comma-separated).
            - `navigate-lesson`: Select dropdown showing available lessons.
            - `exit-course`: Info message (LMS only).
        - **Supporting Text**: Textarea for description.
    - Logic:
        - Clear `destination` when `actionType` changes.
        - Fetch lessons for the `navigate-lesson` dropdown.

## 4. Preview & Rendering
- **File**: `src/features/editor/components/blocks/preview/blockRenderer.tsx`
    - Implement rendering logic for `action-button`.
    - Handle layout:
        - Desktop/Tablet: Flex-row (Supporting Text left, Button right).
        - Mobile: Flex-col (Supporting Text top, Button bottom).
    - Handle truncation:
        - Label > 20 chars: Apply ellipsis in CSS/JSX.
    - Handle Actions:
        - `web-link` / `internal-link`: `window.open(url, '_blank')`.
        - `email`: `window.location.href = mailto:...`.
        - `navigate-lesson`: Use router to navigate.
        - `exit-course`: Call LMS API (if available).

## 5. SCORM/LMS Considerations
- Ensure "Exit course" is only visible/functional in LMS environments.

## 6. Execution Steps
1. Update types and constants.
2. Add block to insertion menu.
3. Create `ActionButtonEditor` component.
4. Update `BlockSettings` validation.
5. Implement `blockRenderer` preview logic.
6. Test responsive behavior and validation.
