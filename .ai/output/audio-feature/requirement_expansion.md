# Requirement Expansion: Audio Asset Support

## Feature Overview
The goal is to extend the platform's Asset Library and Lesson Editor to support Audio assets. This will allow course authors to upload audio files (narrations, podcasts, sound effects) and incorporate them into their lessons, providing a multi-modal learning experience.

## Objectives
1.  **Unified Upload Experience**: Use the existing `POST /api/files/upload` API to handle audio file uploads, maintaining consistency with images and videos.
2.  **Asset Management**: Enable authors to browse, search, and manage audio files within the Asset Library.
3. **Audio Preview**: Provide a way to preview audio files directly within the Asset Library details panel.

## User Stories
- **As an Author**, I want to upload MP3/WAV files to the asset library so I can store and manage them alongside images and videos.
- **As an Author**, I want to filter the library to show only audio files.
- **As an Author**, I want to preview an audio file in the library to confirm it's the correct track.

## Functional Requirements

### 1. Asset Library Enhancements
- **Audio Category**: Add an "Audio" category/tab in the Asset Library Selector.
- **Audio Upload**: Implement `UploadAudioSheet` or update the existing upload logic to handle audio files.
- **MIME Type Validation**: Support common audio formats: `audio/mpeg` (MP3), `audio/wav`, `audio/ogg`, `audio/aac`.
- **Audio Thumbnails**: Use a standard audio icon (e.g., `Music`) for audio assets in the grid view.
- **Metadata**: Support display name, description, and tags for audio assets.

### 2. Audio Block (Lesson Editor)
- **New Block Type**: Add `AUDIO` block to the Media category in `AddBlockMenu`.
- **Editor UI**: Allow authors to select an audio file from the library or upload a new one.
- **Preview UI**: A premium audio player card showing:
    - Track Name
    - Play/Pause toggle
    - Progress bar (Seekable)
    - Duration and Current Time
    - Volume control

## Non-Functional Requirements
- **Performance**: Audio files should be streamed or buffered efficiently.
- **Accessibility**: Player controls must be keyboard accessible and screen-reader friendly.
- **Responsiveness**: The audio player must adapt to mobile and desktop layouts.

## Technical Scope
- **Backend API**: Utilize `POST /api/files/upload` and `GET /api/files`.
- **Frontend Components**:
    - `AudioLibrarySelector` (extension of `AssetLibrarySelector`)
    - `AudioEditor` (Authoring view)
    - `AudioPreview` (Learner view)
    - `AudioPlayer` (Shared utility component)
- **Icons**: Use `lucide-react` icons (`Volume2`, `Play`, `Pause`, `Mic`).

## Acceptance Criteria
- [ ] Users can successfully upload an audio file up to 50MB (initial limit).
- [ ] Audio files appear in the "Audio" tab of the Asset Library.
- [ ] Users can add an Audio block to a lesson and select a file.
- [ ] The audio player functions correctly (Play/Pause/Seek) in both Editor Preview and Learner View.
- [ ] Audio asset details (size, type, upload date) are correctly displayed in the library.
