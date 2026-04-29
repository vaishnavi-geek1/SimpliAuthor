# Step 4: Solution Design - Audio Player Block

## Workflow: Authoring
1. **Selection**: User opens "Add Block" menu -> Media -> Audio Player.
2. **Initialization**: A new block of type `AUDIO_PLAYER` is added to the lesson blocks.
3. **Configuration**: 
   - User clicks "Select Audio Track".
   - `openAudioLibraryModal` state is set to `true` in `BlockEditor`.
   - `AssetLibrarySelector` renders in a modal with `type="audio"`.
4. **Binding**:
   - User selects an asset.
   - `onSelectImage` (reused prop) callback updates the block content with `fileId`, `url`, and `title`.
5. **Enrichment**: User optionally adds/edits Title and Supporting Text.

## Workflow: Learner
1. **Rendering**: `RenderBlockPreview` identifies `AUDIO_PLAYER` type.
2. **Setup**: Renders `LibraryAudioPlayer` passing the `url`.
3. **Interaction**: 
   - Learner plays/pauses.
   - `LibraryAudioPlayer` internally manages `currentTime`, `duration`, `volume`, and `playbackRate`.
   - Title and Caption are displayed below the player in a standard format.

## Directory Structure
- `src/features/editor/components/blocks/editor/audio/AudioBlockEditor.tsx`
- `src/features/editor/components/blocks/editor/common/AudioMediaEditor.tsx`
- Integration in existing registry and menu files.
