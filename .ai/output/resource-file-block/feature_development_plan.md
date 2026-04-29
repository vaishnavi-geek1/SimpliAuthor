# Feature Development Plan: Resource File (Attachment) Block

## 1. Executive Summary
**Goal**: Implement a "Resource File" block under the Media category that allows instructors to upload files (up to 100MB) and learners to download them.
**Key Technology**: React, TypeScript, Next.js App Router, Lucide Icons, Custom Multipart Upload Hook.

---

## 2. Technical Blueprint

### 2.1 Data Structure (`AttachmentContent`)
```typescript
{
  fileId: string;       // Mandatory - from API
  displayName?: string; // UI label (defaults to originalFilename)
  description?: string; // Optional notes
  allowDownload: boolean; // Default: true
  // UI-only metadata
  fileName?: string;
  fileSize?: number;
  contentType?: string;
}
```

### 2.2 API Contracts
1. **Upload**: `POST /api/blocks/attachments/upload` (multipart/form-data)
2. **Discard**: `DELETE /api/files/{fileId}`
3. **Download**: `${API_BASE_URL}/api/files/{fileId}` (GET)

---

## 3. Impacted Files & Folders

### 3.1 New Files
- `src/features/editor/hooks/useAttachmentUpload.ts` (API logic)
- `src/features/editor/components/blocks/editor/media/AttachmentEditor.tsx` (Authoring UI)
- `src/features/editor/components/blocks/preview/media/AttachmentPreview.tsx` (Learner UI)

### 3.2 Modified Files
- `src/types/course.ts` (Add `AttachmentContent` & `RESOURCE_FILE` type)
- `src/lib/api-client.ts` (Add `apiPostForm` for multipart support)
- `src/lib/file-utils.ts` (Add `formatFileSize` helper)
- `src/features/editor/components/blocks/editor/registry.ts` (Register block)
- `src/features/editor/components/blocks/addBlockMenu.tsx` (Add to menu)
- `src/features/editor/components/blocks/renderBlockPreview.tsx` (Editor canvas preview)
- `src/features/editor/components/blocks/preview/blockRenderer.tsx` (Learner renderer)

---

## 4. Implementation Roadmap

### Phase 1: Foundation (Types & Utils)
- [ ] Add `RESOURCE_FILE` to `BlockType` and define `AttachmentContent` in `course.ts`.
- [ ] Add `apiPostForm` to `api-client.ts`.
- [ ] Add `formatFileSize` to `file-utils.ts`.

### Phase 2: API Integration (Hook)
- [ ] Create `useAttachmentUpload` hook.
- [ ] Implement `uploadFile` (POST) and `deleteFile` (DELETE) methods.
- [ ] Handle 100MB size validation and error toasts.

### Phase 3: UI Components
- [ ] **Editor**: Build `AttachmentEditor` with:
  - Empty state (Upload zone)
  - Loading state (Progress bar)
  - Success state (File info + Replace button)
- [ ] **Preview**: Build `AttachmentPreview` with:
  - File icon detection (PDF, Doc, Zip, etc.)
  - File size display
  - Download trigger

### Phase 4: Integration & Registry
- [ ] Register block in `registry.ts`.
- [ ] Add to "Media" category in `addBlockMenu.tsx`.
- [ ] Update canvas and learner renderers.

---

## 5. Verification Checklist (Do Not Ship Without This)
- [ ] File uploads up to 100MB work correctly.
- [ ] Files > 100MB show a clear error message.
- [ ] Deleting a block triggers `DELETE` API for the file.
- [ ] Replacing a file deletes the old one.
- [ ] Learner can download the file.
- [ ] UI is responsive on mobile and tablet.
- [ ] Long filenames are truncated with an ellipsis.
