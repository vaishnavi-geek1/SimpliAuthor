# Implementation Plan - Process Block

This plan outlines the steps to implement the new "Process" block, an interactive carousel-style component designed for step-by-step instructions.

## User Review Required

> [!IMPORTANT]
> The **Introduction** (Index 0) and **Summary** (Last Index) are fixed and cannot be reordered or removed. Only intermediate **Steps** can be added, deleted, or dragged.

## Proposed Changes

### 1. Data Model
Update `src/types/course.ts` to include the `process` block type.
- Content structure:
  ```ts
  {
    introduction: { title: string, text: string, media: any | null },
    steps: { id: string, title: string, text: string, media: any | null }[],
    summary: { title: string, text: string, media: any | null }
  }
  ```

### 2. Editor Component
Create `src/components/blocks/ProcessEditor.tsx`.
- **Pinned Sections**: Separate UI for Introduction and Summary.
- **Draggable Steps**: Use `dnd-kit` to allow reordering of the `steps` array.
- **Media Support**: Re-use the `DropdownMenu` media selection pattern from the Timeline block (Local, Library, Web).
- **Validation**: Ensure at least one step exists (minimum length of steps array is 1).

### 3. Preview Component
Create `src/components/blocks/ProcessPreview.tsx`.
- **Carousel UI**: Implement a slideshow-style horizontal slider.
- **Navigation**: Previous/Next buttons and a progress indicator (dots or counter).
- **Slide 1**: Introduction.
- **Intermediate Slides**: Steps.
- **Final Slide**: Summary.

### 4. Integration Logic
#### [MODIFY] [addBlockMenu.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/addBlockMenu.tsx)
- Add "Process" to the **Interactive** category.

#### [MODIFY] [blockEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/blockEditor.tsx)
- Register `ProcessEditor`.

#### [MODIFY] [renderBlockPreview.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/renderBlockPreview.tsx)
- Add a simplified internal preview for the block (e.g., "Process with 5 steps").

#### [MODIFY] [blockSetting.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/blockSetting.tsx)
- Add validation logic for the `process` type.

#### [MODIFY] [LessonEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/editor/LessonEditor.tsx)
- Add `PROCESS` case to **Normalization** (server -> frontend).
- Add `process` case to **`makeBlockPayload`** (frontend -> server).
- Add `process` case to **`handleAddBlock`** (initial state with intro, 1 step, and summary).

#### [MODIFY] Preview Environment Files
Add normalization for `PROCESS` in the following files:
1. `src/app/(main)/preview/[lessonId]/page.tsx`
2. `src/app/(main)/preview/course/[courseId]/page.tsx`
3. `src/app/(main)/templates/preview/course/[templateId]/page.tsx`
4. `src/app/(main)/templates/preview/[lessonId]/page.tsx`
5. `src/app/(main)/lesson-templates/preview/[lessonId]/page.tsx`

## Verification Plan

### Manual Verification
- **Editor**: Add a Process block, reorder steps, try to delete Introduction (verify it's disabled), and save.
- **Preview**: Open the preview and verify carousel navigation from Introduction -> Steps -> Summary.
- **Persistence**: Reload the editor to ensure "Process" content is correctly normalized and displayed.
