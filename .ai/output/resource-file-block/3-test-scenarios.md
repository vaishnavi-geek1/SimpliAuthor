# Test Scenarios: Resource File (Attachment) Block

## 1. Unit Tests

### 1.1 `AttachmentContent` Validation
- **TS-1.1.1**: Verify that a block without a `fileId` is marked as invalid in the editor.
- **TS-1.1.2**: Verify that `displayName` defaults to the original filename if not provided.

### 1.2 `useAttachmentUpload` Hook
- **TS-1.2.1**: Mock a successful upload and verify `fileId` and metadata are returned.
- **TS-1.2.2**: Mock a >100MB file and verify it is rejected before the API call.
- **TS-1.2.3**: Mock a 409 error on `DELETE` and verify the appropriate toast message is shown.

## 2. Integration Tests (Editor)

### 2.1 File Selection & Upload
- **TS-2.1.1**: User clicks "Upload File", selects a valid 10MB PDF. Verify progress indicator appears and then transitions to success state.
- **TS-2.1.2**: User cancels an ongoing upload. Verify the API request is aborted and the UI resets.

### 2.2 Block Deletion
- **TS-2.2.1**: User adds a block, uploads a file, and then deletes the block. Verify `DELETE /api/files/{fileId}` is called.
- **TS-2.2.2**: User replaces an existing file. Verify the old `fileId` is discarded via `DELETE` and the new one is stored.

## 3. E2E / UI Tests (Learner View)

### 3.1 Rendering
- **TS-3.1.1**: Verify the file card displays the correct icon for common types (PDF, ZIP, DOCX).
- **TS-3.1.2**: Verify long filenames are truncated elegantly with an ellipsis but shown in full on hover or in a tooltip.

### 3.2 Interaction
- **TS-3.2.1**: User clicks the download button. Verify it triggers the `GET /api/files/{fileId}` endpoint.
- **TS-3.2.2**: Verify responsive behavior on mobile (single column, full-width card).
