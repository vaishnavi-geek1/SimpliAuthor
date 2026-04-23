# Implementation Plan - Quote Block Enhancements

This plan outlines the steps to add optional image support to existing Quote blocks and implement a new Quote Carousel block.

## 1. Data Schema Updates
- **File**: `src/types/course.ts`
- **Changes**:
    - Add `quote-carousel` to `BlockType` union.
    - Define interfaces for Quote content:
        ```typescript
        interface QuoteContent {
            text: string;
            author: string;
            image?: {
                url: string;
                fileId: string;
                alt: string;
            };
        }

        interface QuoteCarouselContent {
            quotes: QuoteContent[];
        }
        ```

## 2. Editor Enhancements
- **File**: `src/components/blocks/blockEditor.tsx`
- **Changes**:
    - **Existing Quotes (`quote`, `quote-large-text`, `quote-boxed`)**:
        - Add an "Image" section with optional image selection logic.
        - Ensure image is optional and can be removed.
    - **New Quote Carousel (`quote-carousel`)**:
        - Implement a list-based editor for multiple quotes.
        - Add/Delete buttons for quotes.
        - Enforce Min: 1, Max: 10 quotes.
        - Support image selection for each quote in the carousel.

- **File**: `src/components/blocks/addBlockMenu.tsx`
- **Changes**: Add "Quote Carousel" as an option in the menu.

- **File**: `src/components/blocks/sortableBlockItem.tsx`
- **Changes**: Add icon mapping for `quote-carousel`.

## 3. Preview Components
- **File**: `src/components/blocks/renderBlockPreview.tsx` (Summary preview)
    - Update `quote` cases to show a thumbnail if an image exists.
    - Add `quote-carousel` case (show first quote + count).

- **File**: `src/components/blocks/preview/blockRenderer.tsx` (Full preview)
    - Update Quote rendering to include the image (left/right/top layout depending on design).
    - Implement `quote-carousel` using the `Carousel` UI component from `src/components/ui/carousel.tsx`.

## 4. Normalization and Compatibility
- **File**: `src/app/(main)/preview/[lessonId]/page.tsx`
    - Update `fetchLessonData` to handle `QUOTE_CAROUSEL` type from server and normalize it to `quote-carousel`.
    - Handle image normalization for all quote types.

- **File**: `src/app/(main)/scorm-editor/page.tsx` (and other previews)
    - Ensure new block types are handled if they have specific normalization logic.

## 5. Design & Aesthetics
- Use premium styling for the carousel (smooth transitions, elegant quote marks).
- Ensure original quote blocks still look good when an image is added.
- Carousel should be responsive and accessible.
