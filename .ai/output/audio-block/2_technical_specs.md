# Step 2: Technical Specifications - Audio Player Block

## Data Model
- **BlockType**: Extend `BlockType` union with `AUDIO_PLAYER`.
- **Content Interface**:
  ```typescript
  interface AudioPlayerContent {
    fileId: string;
    url: string; // Resolved URL for playback
    title?: string;
    caption?: string; // HTML string from RichTextEditor
  }
  ```

## Frontend Components
1. **AudioBlockEditor**: 
   - Handles state management for the block.
   - Integrates `AudioMediaEditor` for asset management.
   - Includes `Input` for Title and `RichTextEditor` for Caption.
2. **AudioMediaEditor**:
   - Reusable component for the editor UI.
   - Displays `LibraryAudioPlayer` for preview.
   - Provides "Select Audio" button to trigger Asset Library.
3. **LibraryAudioPlayer (Refinement)**:
   - Ensure it supports the required playback speeds: 0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x.
   - Ensure persistent volume state across the player.
4. **RenderBlockPreview**:
   - Learner-facing renderer.
   - Renders the `LibraryAudioPlayer` with the file URL.
   - Displays Title and Caption if provided.

## Library Integration
- Use `AssetLibrarySelector` with `type="audio"`.
- Modal state in `BlockEditor.tsx` or handled via callback to `LessonEditor`.
