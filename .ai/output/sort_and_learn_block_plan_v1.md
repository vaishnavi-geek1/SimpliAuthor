# Implementation Plan: Sort & Learn Block (v1)

This document outlines the implementation details for the `SORT_AND_LEARN` block, a new practice element that allows learners to classify cards into groups via drag-and-drop or click interaction.

## 1. Data Model & Types
- **File**: `src/types/course.ts`
- **Actions**:
    - Ensure `'SORT_AND_LEARN'` is in the `BlockType` union (already exists).
    - Define `SortAndLearnContent` structure:
      ```typescript
      interface SortAndLearnItem {
        id: string;
        text: string;
        groupId: string; // The correct group this card belongs to
      }

      interface SortAndLearnGroup {
        id: string;
        title: string;
      }

      interface SortAndLearnContent {
        groups: SortAndLearnGroup[];
        items: SortAndLearnItem[];
      }
      ```

## 2. Editor UI Integration
- **File**: `src/features/editor/components/blocks/addBlockMenu.tsx`
    - Create a new "Practice" category.
    - Add "Sort & Learn" under "Practice".
    - Initial state: 1 group, 1 card.
- **File**: `src/features/editor/components/blocks/blockSetting.tsx`
    - Update validation logic for `SORT_AND_LEARN`:
        - Ensure all group titles are non-empty.
        - Ensure all card texts are non-empty (max 80 chars).
        - Enforce limits: Max 4 groups, Max 80 cards per group.

## 3. Block Editor Component
- **New File**: `src/features/editor/components/blocks/editor/practice/SortAndLearnEditor.tsx`
    - **Group Management**:
        - List of groups (Input for title + delete button).
        - "Add Group" button (disabled if 4 groups reached).
    - **Card Management**:
        - Tabbed or sectional view to manage cards per group.
        - Input for card text (restricted to 80 chars).
        - Bulk add: Textarea to paste multiple lines (each line becomes a card).
        - Delete button for each card.

## 4. Preview & Rendering (Learner View)
- **File**: `src/features/editor/components/blocks/preview/blockRenderer.tsx`
    - Implement rendering logic for `SORT_AND_LEARN`.
- **New Component**: `src/features/editor/components/blocks/preview/interactive/SortAndLearnPreview.tsx`
    - **Layout**:
        - Desktop: Groups in a grid/row, Cards in a stack or pool.
        - Mobile: Cards stack vertically, Groups appear as selectable buttons.
    - **Interactions**:
        - Drag-and-drop: Use `@dnd-kit` for sorting logic.
        - Click/Tap: Select card, then select group to assign.
    - **Feedback**:
        - Correct: Success indicator (green check/border), remove card from pool.
        - Incorrect: Shake animation, return to pool.
    - **Completion**:
        - Show summary: "X/Y correct on first attempt".
        - "Retry" button to reset state.

## 5. Accessibility & Responsiveness
- **Keyboard**: 
    - Tab to navigate groups.
    - Enter/Space to confirm selection.
    - Screen reader announcements for state changes ("Correct", "Incorrect", "Completed").
- **Responsive**:
    - Ensure no horizontal scrolling on mobile.
    - Transform drag interaction to tap-to-select for touch devices.

## 6. Execution Steps
1. Refine types and constants.
2. Add "Practice" category and "Sort & Learn" block to `addBlockMenu.tsx`.
3. Create `SortAndLearnEditor.tsx` with group/card management.
4. Implement bulk-paste logic for cards.
5. Create `SortAndLearnPreview.tsx` with interaction logic and feedback.
6. Integrate with `blockRenderer.tsx`.
7. Add accessibility support and animations.
8. Verify responsive behavior.
