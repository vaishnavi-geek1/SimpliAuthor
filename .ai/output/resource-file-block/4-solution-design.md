# Solution Design: Resource File (Attachment) Block

## 1. Architectural Overview
The Resource File block will be implemented as a new block type `RESOURCE_FILE`. It follows the standard pattern of "Editor Component" for the authoring environment and "Preview/Renderer Component" for the learner environment.

## 2. Detailed Component Design

### 2.1 `AttachmentEditor.tsx`
- **Purpose**: Manage the lifecycle of a file attachment within a lesson.
- **State Management**: 
  - `status`: `idle`, `uploading`, `success`, `error`.
  - `progress`: Number (0-100).
- **Behavior**:
  - Uses an invisible `<input type="file" />` triggered by a "Click to Upload" area.
  - On file selection: Triggers `useAttachmentUpload`.
  - On success: Calls `onBlockUpdate` with the new `AttachmentContent`.
  - On remove: Calls `deleteFile(fileId)` and then removes the block from the local lesson state.

### 2.2 `AttachmentPreview.tsx`
- **Purpose**: Render a premium-looking download card for the learner.
- **Visual Design**:
  - **Container**: Rounded border card with a subtle shadow.
  - **Left Side**: File type icon (e.g., FileIcon from Lucide) with background color based on MIME type.
  - **Center**: Filename (bold) and file size (muted text).
  - **Right Side**: Download button (Icon only or Icon+Text depending on width).
- **API Connection**:
  - The download link will point directly to `${API_BASE_URL}/api/files/${fileId}`.

## 3. API Logic Flow

### 3.1 Upload Sequence
1. User selects file.
2. Client validates size < 100MB.
3. Client sends `POST /api/blocks/attachments/upload` with `file` and `lessonId`.
4. Client receives `fileId` and metadata.
5. Client updates block content locally.

### 3.2 Block Persistence (Bulk Save)
1. When user saves the lesson, the `RESOURCE_FILE` block is included in the `bulk` payload.
2. The payload structure matches:
   ```json
   {
     "type": "RESOURCE_FILE",
     "content": {
       "fileId": "...",
       "displayName": "...",
       "description": "...",
       "allowDownload": true
     }
   }
   ```

## 4. Design Aesthetics
- **Colors**: Emerald/Sage theme for success states, Slate/Gray for empty states.
- **Animations**: Subtle scale-up on hover for the download card.
- **Typography**: Inter for readability.

## 5. Implementation Roadmap
1. **Foundation**: Update types and API client.
2. **Hook**: Implement `useAttachmentUpload`.
3. **Editor**: Build `AttachmentEditor`.
4. **Preview**: Build `AttachmentPreview` and integrate with `blockRenderer`.
5. **Registry**: Register the block and test the end-to-end flow.
