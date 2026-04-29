# Audio Block: Requirement Expansion

This document provides a detailed expansion of the Audio Player block requirements, following the AI-Expanded Requirements process.

## 1. Feature Scope

### In-Scope (Functional)
- **Block Integration**: Implementation of the `AUDIO_PLAYER` block type in the Lesson Editor and Course Preview.
- **Audio Library Integration**: Full integration with the Asset Library for uploading and selecting audio files.
- **Supported Formats**: Support for `mp3`, `wav`, `m4a`, `ogg`, `opus`, and `oga`.
- **Metadata Management**: Optional fields for `Title` and `Supporting Text` (Caption).
- **Playback Experience**: Modern, accessible audio player with Play/Pause, Progress Bar, Volume control, and Playback Speed adjustment.
- **Layout Ordering**: Specified rendering order: **Title -> Audio Player -> Supporting Text**.
- **Responsive Design**: Mobile-optimized player interface that adapts to various screen sizes.

### Out-of-Scope (Non-Functional/Future)
- **In-Browser Audio Trimming**: Editing audio files within the platform is not supported.
- **Waveform Visualization**: Real-time waveform rendering is not required for the initial version.
- **Multiple Audio Tracks**: Only one audio file per block is supported.
- **Transcript Generation**: Automated AI transcription is out of scope for this phase.

## 2. Success Criteria

| ID | Criteria | Description |
|---|---|---|
| SC-1 | Format Compatibility | All specified formats (`mp3`, `wav`, etc.) play correctly in Chrome, Safari, and Firefox. |
| SC-2 | Data Persistence | Audio file, title, and caption are correctly saved and retrieved from the backend. |
| SC-3 | UI Consistency | The editor and preview layouts match exactly (Title -> Player -> Text). |
| SC-4 | Accessibility | The player is usable via keyboard navigation and screen readers. |
| SC-5 | UX Stability | Saving a lesson with an audio block does not trigger false validation errors. |

## 3. Functional Scenarios

### Scenario 1: Adding a New Audio Block
1.  **User Action**: Open the "Add Block" menu and select "Audio" under the Media category.
2.  **System Response**: A new empty audio block is added to the lesson canvas.
3.  **User Action**: Click "Select Audio Track".
4.  **System Response**: Opens the Asset Library with an audio-only filter.
5.  **User Action**: Upload an `mp3` file and select it.
6.  **System Response**: The audio block displays the player preview.

### Scenario 2: Configuring Audio Metadata
1.  **User Action**: Open Block Settings for the audio block.
2.  **User Action**: Enter "Chapter 1 Introduction" in the Title field.
3.  **User Action**: Enter a brief description in the Supporting Text field.
4.  **User Action**: Click "Save".
5.  **System Response**: The block updates on the canvas with the Title at the top and Supporting Text at the bottom.

### Scenario 3: Playback and Interaction
1.  **User Action**: Launch Course Preview.
2.  **User Action**: Click Play on the audio player.
3.  **System Response**: Audio begins playing; the progress bar moves.
4.  **User Action**: Change playback speed to 1.5x.
5.  **System Response**: Audio playback speed increases immediately.

## 4. Edge Cases

| Category | Scenario | Expected Behavior |
|---|---|---|
| File Size | User uploads a 200MB file. | System shows a validation error (limit 100MB). |
| Format | User uploads a `.zip` file disguised as audio. | Backend validation fails; user sees "Invalid format" error. |
| Missing Title | User leaves Title empty. | Player is rendered without a title header; layout remains stable. |
| Network | Network disconnects during upload. | Show retry button; do not break the editor state. |
| Browser | Audio codec not supported by legacy browser. | Show a fallback message: "Your browser does not support this audio format." |

## 5. Component Architecture & Data Flow

### Hierarchy
- `LessonEditor` (Parent)
    - `BlockEditor` (Wrapper)
        - `AudioBlockEditor` (Editor View)
            - `AudioMediaEditor` (Shared Logic)
                - `LibraryAudioPlayer` (Preview UI)
    - `BlockRenderer` (Preview View)
        - `LibraryAudioPlayer` (Final UI)

### Data Flow
1.  **Input**: User selects a file (FileId).
2.  **Storage**: `block.content` stores `{ fileId, title, caption }`.
3.  **Normalization**: Preview page fetches the URL using `fileId` -> `/api/files/{fileId}`.
4.  **Rendering**: `LibraryAudioPlayer` receives the URL and renders the native `<audio>` element with custom controls.

## 6. Implementation Notes

- **Validation**: Ensure `AUDIO_PLAYER` blocks are validated in `LessonEditor.tsx` (require at least a `fileId`).
- **Sanitization**: All captions must be passed through `DOMPurify` before rendering to prevent XSS.
- **Optimization**: Use lazy loading for audio player components to improve initial page load performance.
