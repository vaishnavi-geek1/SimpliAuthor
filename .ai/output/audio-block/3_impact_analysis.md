# Step 3: Impact Analysis - Audio Player Block

## File Modifications
1. `src/types/course.ts`: Addition of `AUDIO_PLAYER` to `BlockType`. Low risk.
2. `src/features/editor/components/blocks/editor/registry.ts`: Registering new block. Low risk.
3. `src/features/editor/components/blocks/addBlockMenu.tsx`: UI change in the block menu. Medium risk (ensuring layout doesn't break).
4. `src/features/editor/components/blocks/blockEditor.tsx`: Addition of audio library modal state. High risk (file is large and complex).
5. `src/features/editor/components/blocks/renderBlockPreview.tsx`: Preview rendering logic. Low risk.
6. `src/features/editor/components/LessonEditor.tsx`: Initial parsing of block data. Low risk.

## Potential Risks
- **Asset Library Conflict**: Ensure `AssetLibrarySelector` correctly filters for audio and doesn't interfere with Image/Video selection.
- **Player Performance**: Multiple audio players on a single page should not degrade performance.
- **State Complexity**: `blockEditor.tsx` is already very large; adding more modals and state increases maintenance overhead.

## Mitigation
- Modularize the Audio Editor components to keep `blockEditor.tsx` changes minimal.
- Use existing `LibraryAudioPlayer` to ensure UI consistency.
- Thoroughly test the "Select" flow to ensure `fileId` and `url` are correctly captured.
