# Implementation Plan: Four-Column Image, Carousel, and Subheading Blocks

This plan outlines the steps to implement the Four-Column Image, Image Carousel (2-10 images), and Subheading blocks into the SCORM editor and preview systems.

## 1. Data Model & Types
- **File**: `src/types/course.ts`
- **Actions**:
    - Update `BlockType` union to include `'subheading'`, `'four-column-image'`, and `'image-carousel'`.
    - Define expected content structures:
        - `four-column-image`: `{ images: [{ url, alt, fileId }, ... x4] }`
        - `image-carousel`: `{ images: [{ url, alt, fileId }, ... x2-10] }`
        - `subheading`: `{ heading: string, text: string }` (similar to `heading-text`).

## 2. Editor UI Integration
- **File**: `src/components/blocks/sortableBlockItem.tsx`
    - Update `blockIcons` with mapping for the new types.
- **File**: `src/components/blocks/addBlockMenu.tsx`
    - Add the new blocks to the "Text" and "Images/Video" sections.
- **File**: `src/components/blocks/blockSetting.tsx`
    - Implement validation:
        - `image-carousel`: Ensure at least 2 and at most 10 images.
        - `four-column-image`: Ensure exactly 4 images are provided.

## 3. Block Editors
- **New File**: `src/components/blocks/ImageCarouselEditor.tsx`
    - Dynamic list of 2-10 images.
    - Embedded image selection (Library/AI) for each item.
    - Reordering and deletion support.
- **File**: `src/components/blocks/blockEditor.tsx`
    - Integrate `four-column-image` and `image-carousel` into the router.
    - Implement `subheading` editor using TinyMCE, restricting heading levels to `h2,h3,h4,h5,h6`.

## 4. Business Logic (Normalization & Payload)
- **File**: `src/components/editor/LessonEditor.tsx`
    - **`handleAddBlock`**: Initialize new blocks with default structures.
    - **`normalization`**: Convert incoming backend data (e.g., `FOUR_COLUMN_IMAGE`) to frontend formats.
    - **`makeBlockPayload`**: Serialize frontend state to backend-compatible JSON.

## 5. Preview System (Rendering)
- Update code in the following preview pages to support new blocks:
    - `src/app/(main)/preview/[lessonId]/page.tsx`
    - `src/app/(main)/preview/course/[courseId]/page.tsx`
    - `src/app/(main)/templates/preview/[lessonId]/page.tsx`
    - `src/app/(main)/lesson-templates/preview/[lessonId]/page.tsx`
    - `src/app/(main)/templates/preview/course/[templateId]/page.tsx`
- **File**: `src/components/blocks/renderBlockPreview.tsx`
    - Add canvas-level previews for the new block types.

## 6. Execution Order
1.  Extend `BlockType` and `addBlockMenu` UI.
2.  Implement `LessonEditor` logic (initialization, normalization, payload).
3.  Develop `ImageCarouselEditor` and `ImageGrid4Editor` (renamed to `FourColumnImageEditor`).
4.  Configure `subheading` with heading level restrictions.
5.  Update all preview rendering logic.
6.  Add validation to `BlockSettings`.
