# Feature Development Plan: Audio Player Block

## Overview
This plan outlines the implementation of the "Audio Player" block for the Course-Forge Lesson Editor. This block will allow authors to embed audio assets with customizable metadata and playback controls.

## Project Structure
All requirement and design documents are located in: `.ai/output/audio-block/`
- [1_requirement_input.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-block/1_requirement_input.md)
- [2_technical_specs.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-block/2_technical_specs.md)
- [3_impact_analysis.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-block/3_impact_analysis.md)
- [4_solution_design.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-block/4_solution_design.md)
- [5_verification_plan.md](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-block/5_verification_plan.md)

## Implementation Steps

### Phase 1: Foundation
1. **[MODIFY] [course.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/types/course.ts)**: Register `AUDIO_PLAYER` block type.
2. **[NEW] [AudioMediaEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/common/AudioMediaEditor.tsx)**: Shared UI for audio selection.
3. **[NEW] [AudioBlockEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/audio/AudioBlockEditor.tsx)**: Main editor component for the block.

### Phase 2: Registry & Navigation
1. **[MODIFY] [registry.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/registry.ts)**: Connect the new editor to the registry.
2. **[MODIFY] [addBlockMenu.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/addBlockMenu.tsx)**: Add the "Audio Player" option under the Media category with a mini-preview.

### Phase 3: Core Integration
1. **[MODIFY] [blockEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/blockEditor.tsx)**: 
   - Add state management for the Audio Library modal.
   - Render the `AssetLibrarySelector` for audio targets.
2. **[MODIFY] [LessonEditor.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/LessonEditor.tsx)**: Ensure `AUDIO_PLAYER` blocks are correctly parsed when loading a lesson.

### Phase 4: Learner Experience
1. **[MODIFY] [renderBlockPreview.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/renderBlockPreview.tsx)**: Implement the learner-facing audio player with full controls (speed, volume, play/pause).

## Schedule
1. **Phase 1 & 2**: UI and Registry setup.
2. **Phase 3**: Library integration and data flow.
3. **Phase 4**: Preview and final polish.
4. **Verification**: Comprehensive testing based on the verification plan.
