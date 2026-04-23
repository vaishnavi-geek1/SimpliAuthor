# Implementation Plan: Announcement and Callout Blocks

This plan outlines the addition of two new block types: **Announcement** (centered text with borders) and **Announcement with Note** (boxed callout with icon). These blocks will enhance the ability to highlight important information within lessons.

## User Review Required

> [!IMPORTANT]
> The **Announcement** block will default to centered text. Standard TinyMCE tools will still allow manual alignment, but the base CSS will ensure the "announcement look" (top/bottom borders) is maintained.
> The **Announcement with Note** block will use an orange theme by default as per the user's provided images.

## Proposed Changes

### Core & Types

#### [MODIFY] [course.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/types/course.ts)
- Add `announcement` and `callout-note` to the `BlockType` union.

#### [MODIFY] [registry.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/editor/registry.ts)
- Register `announcement` -> `AnnouncementEditor`.
- Register `callout-note` -> `CalloutNoteEditor`.

### Editor Components

#### [NEW] [AnnouncementEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/editor/announcement/AnnouncementEditor.tsx)
- Dedicated editor using TinyMCE.
- `content_style` configured for center alignment.
- Minimalistic UI similar to `TextEditor`.

#### [NEW] [CalloutNoteEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/editor/callout/CalloutNoteEditor.tsx)
- Boxed editor with a predefined "Info" icon.
- Background and border styling to reflect the final look.

### UI & Menus

#### [MODIFY] [addBlockMenu.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/addBlockMenu.tsx)
- Link `Megaphone` and `Info` icons.
- Add "Announcement" and "Announcement Note" items to the text category.

#### [MODIFY] [SortableBlockItem.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/common/SortableBlockItem.tsx)
- Add icon mappings for the new types.

### Rendering & Previews

#### [MODIFY] [blockRenderer.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/preview/blockRenderer.tsx)
- **Announcement**: Render with top/bottom borders and centered text.
- **Callout Note**: Render as a rounded box with orange background/border and a Lucide info icon.

#### [MODIFY] [renderBlockPreview.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/renderBlockPreview.tsx)
- Add simplified previews for both blocks for the sidebar list.

#### [MODIFY] [LessonEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/editor/LessonEditor.tsx)
- Add initialization logic in `handleAddBlock`.

#### [MODIFY] [blockEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/components/blocks/blockEditor.tsx)
- Add cases to the monolithic `renderEditor` switch.

## Open Questions
- Should the **Announcement Note** support different types (e.g., Warning, Success) or is "Info" (orange) the only requirement for now?
- Is there a specific border color/thickness preferred for the **Announcement** block? (Image suggests thin grey).

## Verification Plan

### Automated/Manual Tests
- Add Announcement block and verify text centering.
- Add Announcement Note and verify orange styling and icon.
- Verify rendering in Lesson Preview and Course Template Preview.
- Check responsive behavior of the boxed note.
