# Verification Plan: Audio Asset Support (Library Only)

## 1. Manual Testing Scenarios

### Scenario 1: Audio Upload
1.  Navigate to the Asset Library.
2.  Click on "Upload" and select a valid MP3 file.
3.  Verify the upload progress/loading state.
4.  Confirm the file appears in the "All" and "Audio" tabs.

### Scenario 2: Category Filtering
1.  Select the "Audio" tab in the library.
2.  Verify that only audio files (MP3, WAV, etc.) are displayed.
3.  Verify that images and videos are hidden.

### Scenario 3: Audio Preview
1.  Click on an audio asset in the grid.
2.  In the right "Details" sidebar, verify that the audio player appears.
3.  Click "Play" and confirm the audio is audible.
4.  Test "Pause" and "Seek" (scrubbing the progress bar).
5.  Verify the duration display is correct.

### Scenario 4: Edge Cases
- **Unsupported Format**: Attempt to upload a non-audio file in an audio context (should show error or filter).
- **Large File**: Upload a file exceeding 50MB (verify behavior).
- **Empty Library**: Verify "No assets found" state in the Audio tab.
- **Interrupted Upload**: Refresh page during upload and verify state.

## 2. UI/UX Verification
- **Visual Consistency**: Ensure the audio icon matches the style of image/video thumbnails.
- **Responsiveness**: Verify the library layout and preview player on mobile, tablet, and desktop views.
- **Accessibility**: Verify that the audio player controls are focusable and can be toggled via keyboard (Space/Enter).

## 3. API & Data Integrity
- **MIME Type Accuracy**: Check that the `type` field in the library details correctly shows `audio/mpeg` or similar.
- **Size Display**: Verify that the file size is correctly formatted (e.g., "3.5 MB").
- **Backend Sync**: Ensure that deleting an audio asset from the library successfully removes it from the server.
