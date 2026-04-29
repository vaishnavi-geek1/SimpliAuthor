# Impact Analysis: Resource File (Attachment) Block

## 1. Overview
This document analyzes the impact of introducing the Resource File (Attachment) block into the Course Forge frontend.

## 2. Technical Impact

### 2.1 UI/UX Components
- **[MODIFY] [registry.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/editor/registry.ts)**: Register the new `RESOURCE_FILE` block type.
- **[MODIFY] [addBlockMenu.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/addBlockMenu.tsx)**: Add "Resource File" to the Media category.
- **[MODIFY] [renderBlockPreview.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/renderBlockPreview.tsx)**: Add preview logic for the editor canvas.
- **[MODIFY] [blockRenderer.tsx](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/features/editor/components/blocks/preview/blockRenderer.tsx)**: Add learner-side rendering logic.
- **[NEW] `AttachmentEditor.tsx`**: The main editing interface for file uploads.
- **[NEW] `AttachmentPreview.tsx`**: The learner-side download card.

### 2.2 State & Data
- **[MODIFY] [course.ts](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/src/types/course.ts)**: Define `AttachmentContent` and ensure `BlockType` handles `RESOURCE_FILE`.
- **[NEW] `useAttachmentUpload.ts`**: Hook to manage multipart upload and file deletion states.

### 2.3 API Integration
- **Impact on `api-client.ts`**: Requires a new `apiPostForm` method for `multipart/form-data` support.
- **Upload Flow**: High impact on block creation flow; `fileId` must be acquired before the block can be saved in a `bulk` request.
- **Cleanup Flow**: Must ensure `DELETE /api/files/{fileId}` is called if a block is removed before the lesson is saved.

## 3. Performance Considerations
- **Bundle Size**: Negligible (using existing Lucide icons and standard UI components).
- **Network**: Large file uploads (up to 100MB) require robust handling of progress and timeouts.

## 4. Risks & Mitigations
| Risk | Mitigation |
| :--- | :--- |
| **Orphaned Files** | Implement `useEffect` cleanup or "Discard" logic in the editor to call the `DELETE` API if the user removes a block after uploading but before saving. |
| **Upload Timeouts** | Use standard browser `fetch` with no aggressive timeouts for large files; provide a visual progress indicator. |
| **File Type Security** | Rely on backend validation for file content, but implement client-side extension hints in the file picker. |
