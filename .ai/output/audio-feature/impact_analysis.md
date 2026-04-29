# Impact Analysis: Audio Asset Support

## Overview
Adding support for audio assets requires integration across the Asset Library, Lesson Editor, and Learner View. This document outlines the technical impact on the existing codebase.

## Affected Components & Files

### 1. Type Definitions
- **File**: `src/types/course.ts`
- **Impact**: 
    - Add `AUDIO` to `BlockType` enum/type.
    - Define `AudioContent` interface (fields: `fileId`, `url`, `name`, `duration`, `size`, `type`, `displayName`, `description`).

### 2. Asset Library (Global)
- **File**: `src/features/file-library/components/asset-library-selector.tsx`
- **Impact**:
    - Extend `AssetLibrarySelectorProps` to include `"audio"` type.
    - Update `assetsList` filtering logic to handle `audio/` MIME types.
    - Update `AssetSection` to render an audio icon/placeholder for audio files.
    - Add "Audio" tab/trigger in the library UI.
- **File**: `src/features/file-library/api/use-files.ts`
- **Impact**: Ensure `useContentTypes` and `useFiles` queries support the new category.

### 3. Asset Details Panel
- **File**: `src/features/file-library/components/asset-library-selector.tsx`
- **Impact**: Update the "Details" panel to include a functional audio player for previewing selected audio files.

### 5. New Components to Create
- `src/features/editor/components/blocks/editor/media/AudioEditor.tsx`: Authoring UI for uploading/selecting audio.
- `src/features/editor/components/blocks/preview/media/AudioPreview.tsx`: Learner UI with the audio player.

## Potential Risks & Mitigation

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Large File Uploads** | High | Enforce a 50MB-100MB limit on the frontend; show progress indicators. |
| **Browser Compatibility** | Medium | Use standard HTML5 `<audio>` element; support MP3/WAV/OGG as primary formats. |
| **UI Fragmentation** | Low | Adhere to the existing design system (Emerald/Slate theme) for the audio player. |
| **Performance (Memory)** | Low | Ensure `URL.createObjectURL` is revoked if used; avoid loading multiple audio files simultaneously if not needed. |

## Dependencies
- **Lucide React**: For audio-related icons.
- **API Client**: Existing `apiPostForm` and `uploadFile` utilities.
- **Context/Hooks**: Existing `useAttachmentUpload` (can be generalized or duplicated for audio).

## Conclusion
The impact is moderate and follows the established pattern for `IMAGE` and `VIDEO` blocks. Most logic can be mirrored from existing implementations, ensuring a low risk of breaking existing features.
