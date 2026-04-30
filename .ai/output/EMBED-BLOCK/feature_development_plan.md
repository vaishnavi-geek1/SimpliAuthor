# Feature Development Plan: Embed Block

## Overview
This plan outlines the end-to-end implementation of the "Embed" block for the Course-Forge platform. This feature allows users to integrate external content via URLs or iframes, with automatic metadata resolution and customizable display options.

## Project Structure
All requirement and design documents are located in: `.ai/output/EMBED-BLOCK/`
- [1_requirement_input.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/EMBED-BLOCK/1_requirement_input.md)
- [step-2-ai-expanded-requirements.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/EMBED-BLOCK/step-2-ai-expanded-requirements.md)
- [2_technical_specs.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/EMBED-BLOCK/2_technical_specs.md)
- [3_impact_analysis.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/EMBED-BLOCK/3_impact_analysis.md)
- [4_solution_design.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/EMBED-BLOCK/4_solution_design.md)
- [5_verification_plan.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/EMBED-BLOCK/5_verification_plan.md)

## Implementation Steps

### Phase 1: Type Definitions & Registry
1. **[MODIFY] [course.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/types/course.ts)**: 
   - Define `EmbedContent` interface.
   - Add `EMBED` to `BlockType` enum/type.
2. **[MODIFY] [registry.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/registry.ts)**: Register the `EMBED` block with lazy-loaded editor.
3. **[MODIFY] [addBlockMenu.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/addBlockMenu.tsx)**: Add "Embed" to the block selection menu.

### Phase 2: Editor Interface & API Integration
1. **[NEW] [EmbedBlockEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/interactive/EmbedBlockEditor.tsx)**: 
   - Create the initial "Paste" UI.
   - Implement iframe validation logic (quotes, tags check).
   - Integrate with `/api/blocks/embed/resolve` to fetch metadata.
2. **[MODIFY] [blockActions.ts]**: (Or equivalent API layer) Add the `resolveEmbed` helper function.

### Phase 3: Preview & Rendering
1. **[MODIFY] [renderBlockPreview.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/renderBlockPreview.tsx)**: 
   - Implement the "Metadata Card" and Iframe preview for the editor canvas.
2. **[MODIFY] [blockRenderer.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/preview/blockRenderer.tsx)**: 
   - Implement the final learner-view rendering for the Embed block.
3. **[MODIFY] [course/page.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/app/(main)/preview/course/[courseId]/page.tsx)**: 
   - Add normalization logic for the `EMBED` block type.

### Phase 4: Polish & Edge Case Handling
1. **Refinement**: Implement "Auto-fix" for common iframe errors (smart quotes, fixed widths).
2. **Styling**: Ensure responsive aspect ratios across all device types.
3. **Security**: Audit `sandbox` and `allow` attributes on the rendering iframes.

## Verification
- Follow the [5_verification_plan.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/EMBED-BLOCK/5_verification_plan.md) to validate YouTube, Vimeo, and custom iframe scenarios.
- Verify error messaging for blocked content and invalid syntax.
