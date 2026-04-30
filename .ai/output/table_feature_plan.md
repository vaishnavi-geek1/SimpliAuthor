# Table Block Feature Development Plan

## Overview
Enable users to add a Table block under the Text category to display structured tabular data with configurable rows, columns, and alignment options. This involves refactoring the existing `TableBlockEditor` to meet new styling, alignment, and responsiveness requirements.

## Proposed Changes

### 1. Editor Sidebar Expansion
- **File**: `src/features/editor/components/blocks/blockSetting.tsx`
- **Action**: Update the `SheetContent` class to include `TABLE` and `TABLE_BLOCK` in the list of types that receive a wider sidebar (`lg:max-w-4xl`).

### 2. Table Block Structure & Initial State
- **File**: `src/types/course.ts` (if needed) or within `TableBlockEditor.tsx`.
- **Default State**: 5 rows and 3 columns.
- **Attributes per cell**:
  ```typescript
  {
    content: string;
    hAlign: 'left' | 'center' | 'right' | 'justify';
    vAlign: 'top' | 'middle' | 'bottom';
  }
  ```

### 3. Component Refactoring: `TableBlockEditor.tsx`
- **UI Enhancements**:
  - Replace raw `Input` with a more robust cell editor (possibly utilizing a mini-RichText or styled `Textarea` for wrapping).
  - Add controls for row/column alignment.
  - Implement "Add Row Above/Below" and "Add Column Left/Right" functionality.
  - Enforce minimum limits (1 row, 1 column).
- **Styling**:
  - Premium look with subtle borders and balanced padding.
  - Visual feedback for the header row toggle.

### 4. Responsive Rendering (Preview/Learner Mode)
- **File**: `src/features/editor/components/blocks/TableBlock.tsx` (if separate) or the rendering part of the editor.
- **Requirement**: Implement horizontal scrolling for overflow on small screens.
- **Sanitization**: Ensure content is sanitized before rendering.

## Implementation Steps

### Phase 1: Foundation & Sidebar
- [ ] Update `blockSetting.tsx` for sidebar width.
- [ ] Define types for Table Content.

### Phase 2: Editor Implementation
- [ ] Implement default state (5x3).
- [ ] Build the table UI with row/column management.
- [ ] Add alignment controls (Horizontal/Vertical).
- [ ] Implement text wrapping and styling.

### Phase 3: Validation & Sanitization
- [ ] Implement minimum row/column limits.
- [ ] Add content sanitization for pasted text.

### Phase 4: Final Polish & Responsive Check
- [ ] Ensure horizontal scrolling for mobile view.
- [ ] Final UI review for premium aesthetics.

## Verification Plan
- **Manual Testing**:
  - Add a Table block: Verify 5x3 default.
  - Resize table: Add/remove rows/columns, verify limits.
  - Alignment: Test all H/V alignment combinations.
  - Mobile view: Verify horizontal scrolling on narrow viewports.
  - Content: Test long text wrapping and pasting.
