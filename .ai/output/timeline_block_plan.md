# Implementation Plan - Timeline Block

Add a new `timeline` block type allowing users to create reverse-chronological or linear event sequences with custom dates, titles, summaries, and media attachments.

## User Review Required

> [!IMPORTANT]
> The Timeline block will support Image, Video, and Web Link media types. For Web Links, it will display a "Show More" button that opens the link in a new tab.

## Proposed Changes

### [Core Types]

#### [MODIFY] [course.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/types/course.ts)
- Add `'timeline'` to the `BlockType` union.

### [Editor Components]

#### [NEW] [TimelineEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/TimelineEditor.tsx)
- Implement a multi-item editor similar to `AccordionEditor`.
- Features: 
    - Sortable items using `@dnd-kit`.
    - Date field (Input).
    - Event Title (Input).
    - Summary (Textarea).
    - Media selector (Upload, Library, or Web Link).
    - "Show More" Web Link configuration.

#### [MODIFY] [blockEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/blockEditor.tsx)
- Register `TimelineEditor` in the main block switcher.

#### [MODIFY] [addBlockMenu.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/addBlockMenu.tsx)
- Add "Timeline" option to the block creation menu.

#### [MODIFY] [sortableBlockItem.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/sortableBlockItem.tsx)
- Add an icon mapping for `timeline`.

#### [MODIFY] [blockSetting.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/blockSetting.tsx)
- Add validation rules for the timeline block (minimum 1 item required).

### [Preview & Rendering]

#### [NEW] [TimelinePreview.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/TimelinePreview.tsx)
- Create the visual representation of the timeline.
- Vertical line connector.
- Accent border on the left.
- Distinct styling for the Date field.
- "Show More" button for web links.

#### [MODIFY] [blockRenderer.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/preview/blockRenderer.tsx)
- Add `timeline` case to render `TimelinePreview`.

#### [MODIFY] [renderBlockPreview.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/renderBlockPreview.tsx)
- Add normalization case for the block editor's internal preview.

### [Data Normalization]

#### [MODIFY] [Lesson Preview Pages]
- Update normalization logic in all five preview locations to handle the `TIMELINE` type and map multiple images/media correctly:
    - `src/app/(main)/preview/[lessonId]/page.tsx`
    - `src/app/(main)/preview/course/[courseId]/page.tsx`
    - `src/app/(main)/templates/preview/course/[templateId]/page.tsx`
    - `src/app/(main)/templates/preview/[lessonId]/page.tsx`
    - `src/app/(main)/lesson-templates/preview/[lessonId]/page.tsx`

## Verification Plan

### Automated Tests
- N/A (Manual verification in UI)

### Manual Verification
1.  Add a Timeline block via `AddBlockMenu`.
2.  Add multiple items, reorder them via drag-and-drop.
3.  Upload media (Image/Video) and add a Web Link.
4.  Verify reordering persists after saving.
5.  Check rendering in:
    - Standard Lesson Preview
    - Course Preview
    - Template Previews (Course & Lesson)
6.  Verify "Show More" button opens the link correctly in a new tab.
