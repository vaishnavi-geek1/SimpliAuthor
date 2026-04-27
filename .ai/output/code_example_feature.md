# Feature: Code Example Block

## Description
Enable users to add a Code Example block to display formatted code content within a lesson. The block preserves indentation, spacing, and line breaks, rendering content in a monospaced font.

## Requirements
- Code Content (Required, Monospaced, Preformatted)
- Supporting Text (Optional, Below code)
- Categories: Media
- Validation: Prevent saving if code content is empty
- Responsive: Horizontal scrolling for long lines, text wrapping for supporting text

## Proposed Implementation
1. **Types**: Add `CODE_EXAMPLE` to `BlockType` in `course.ts`.
2. **Editor**: Create `CodeExampleEditor.tsx` in `src/features/editor/components/blocks/editor/media/`.
3. **Preview**: Create `CodeExamplePreview.tsx` in `src/features/editor/components/blocks/preview/media/` (or integrate into `BlockRenderer.tsx`).
4. **Validation**: Add validation logic in `blockSetting.tsx`.
5. **Initialization**: Update `LessonEditor.tsx` for block creation and normalization.
6. **Registry**: Register the new block in `registry.ts`.
7. **Menu**: Add the block to the "Media" section in `addBlockMenu.tsx`.

## Output Files
- [CodeExampleEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/media/CodeExampleEditor.tsx)
- [BlockRenderer.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/preview/blockRenderer.tsx) (Update)
- [LessonEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/LessonEditor.tsx) (Update)
- [blockSetting.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/blockSetting.tsx) (Update)
- [addBlockMenu.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/addBlockMenu.tsx) (Update)
- [registry.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/registry.ts) (Update)
- [course.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/types/course.ts) (Update)
