# Step 5: Verification Plan - Audio Player Block

## Test Cases

### 1. Block Creation
- [ ] Open Lesson Editor.
- [ ] Open "Add Block" menu.
- [ ] Verify "Audio Player" exists under "Media".
- [ ] Add the block and verify a placeholder/empty state appears.

### 2. Audio Selection
- [ ] Click "Select Audio Track".
- [ ] Verify Asset Library modal opens.
- [ ] Verify only audio files are visible (if library has mixed content).
- [ ] Select an audio file.
- [ ] Verify the player appears in the block with the selected audio.

### 3. Settings & Content
- [ ] Enter a Title.
- [ ] Add rich text to Supporting Text.
- [ ] Verify changes are saved to the block state.
- [ ] Remove the audio and verify it returns to the "Select" state.

### 4. Learner Preview
- [ ] Click "Preview Course".
- [ ] Verify Audio Player renders correctly.
- [ ] Test Play/Pause.
- [ ] Test Volume slider.
- [ ] Test Speed toggle (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x).
- [ ] Verify Title and Caption display correctly.

### 5. API/Database
- [ ] Save the lesson.
- [ ] Verify the payload sent to the server matches the required structure.
- [ ] Reload the page and verify the Audio Player block persists with all data.
