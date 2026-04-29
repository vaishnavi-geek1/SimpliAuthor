# Step 2: Requirement Expansion - Resource File Block

## Functional Scenarios

### 1. Author: Adding and Uploading
- **Step 1**: Instructor opens the Lesson Editor and clicks the "+" button to add a new block.
- **Step 2**: Navigates to the "Media" category and selects "Resource File".
- **Step 3**: The block renders an empty state with an "Upload Resource" button and a clear label indicating the 100MB limit.
- **Step 4**: Instructor clicks "Upload", selects a file (e.g., `syllabus.pdf`).
- **Step 5**: 
    - *Success Path*: A progress bar is displayed. Once finished, the block displays the PDF icon, file name, and file size (e.g., 2.4 MB).
    - *Failure Path (Size)*: If the file is 105MB, a validation message "File exceeds 100MB limit" appears immediately.
    - *Failure Path (Network)*: If the connection drops, a "Retry" button appears with an error message.

### 2. Author: Replacing a Resource
- **Step 1**: Instructor clicks the "Change File" or "Edit" button on an existing Resource File block.
- **Step 2**: The file selection dialog reappears.
- **Step 3**: Upon selecting a new file, the old metadata is replaced with the new file's metadata.
- **Step 4**: The block updates to reflect the new file name and size.

### 3. Learner: Downloading
- **Step 1**: Learner views the lesson. The Resource File block appears as a professional, card-like component.
- **Step 2**: Learner clicks anywhere on the block or specifically on the download icon.
- **Step 3**: The browser initiates the download of the file with its original name.

## Component Specifications

### 1. `ResourceFileBlock` (Main)
- **Type**: Client Component.
- **Props**: `blockData: AttachmentBlockData`, `mode: 'edit' | 'preview'`.
- **Block Type**: `RESOURCE_FILE`
- **Data Structure**:
  ```typescript
  interface AttachmentBlockData {
    id: string;
    type: 'RESOURCE_FILE';
    orderIndex: number;
    content: {
      fileId: string;        // Mandatory
      displayName: string;   // UI label
      description: string;   // Notes
      allowDownload: boolean; // true/false
    }
  }
  ```

### 2. `ResourceFileEditor`
- **Responsibilities**: Handles file selection, validation, and calling the upload service.
- **Internal State**: `isUploading: boolean`, `progress: number`, `error: string | null`.
- **Validation**: Uses Zod for schema validation (size < 100MB).

### 3. `ResourceFilePreview`
- **Responsibilities**: Renders the file information and triggers download.
- **UI Elements**: File type icon (mapping extensions to icons), File Name (truncated if too long), File Size (formatted).

## API Integration

### 1. File Upload
- **Endpoint**: `POST /api/blocks/attachments/upload`
- **Payload**: `FormData` (`file`, `lessonId`).
- **Response**: 
  ```json
  {
    "data": {
      "fileId": "string",
      "fileUrl": "string",
      "originalFilename": "string",
      "contentType": "string",
      "fileSize": number
    }
  }
  ```

### 2. Discard Upload (Cancellation)
- **Endpoint**: `DELETE /api/files/{fileId}`
- **Logic**: If user removes the file or cancels the block before saving the lesson.

### 3. Block Creation (Bulk)
- **Endpoint**: `POST /api/blocks/{lessonId}/bulk`
- **Payload**: Includes the `RESOURCE_FILE` block with the `fileId` in the `content` object.

### 4. File Download
- **Endpoint**: `GET /api/files/{fileId}`
- **Behavior**: Returns file stream with `Content-Disposition: attachment`.

## Form Specifications
- **Field**: `attachment` (File).
- **Validation (Zod)**:
  ```typescript
  const resourceFileSchema = z.object({
    file: z.instanceof(File)
      .refine((file) => file.size <= 100 * 1024 * 1024, "Max file size is 100MB")
      .refine((file) => file.name.length > 0, "File name is required"),
  });
  ```

## State Management
- **Local State**: Managed within `ResourceFileEditor` during the upload process.
- **Global State**: Once uploaded, the file metadata is pushed to the `LessonContext` or `CourseContext` to update the blocks array.

## Error Handling Strategy
- **Client-Side Validation**: Immediate feedback if file is too large or empty.
- **Server-Side Errors**: Handle 413 (Payload Too Large), 500 (Server Error), and network timeouts.
- **Visual Feedback**: Use Toast notifications for transient errors and inline alerts for persistent block errors.

## Performance Optimization
- **Lazy Loading**: The preview component is lightweight, but the editor components (Radix primitives) can be dynamically imported if needed.
- **Memoization**: Memoize the file size formatter and icon mapping logic.

## Accessibility Implementation
- **Roles**: `role="button"` for the download area.
- **Aria Labels**: `aria-label="Download [FileName]"`.
- **Focus**: Clear focus rings for keyboard navigation.
- **Screen Reader**: Announce upload progress and success/failure states.

## Testing Requirements
- **Unit Tests**: Test the file size formatter, icon mapper, and Zod validation.
- **Integration Tests**: Mock the upload API and verify the block updates with returned metadata.
- **Accessibility Tests**: Ensure the block is fully navigable via keyboard.

## Implementation Plan
1.  **Phase 1**: Define `ResourceFileBlockData` types and Zod schema.
2.  **Phase 2**: Create the `ResourceFilePreview` component (Learner view).
3.  **Phase 3**: Implement the `ResourceFileEditor` with file upload logic.
4.  **Phase 4**: Integrate the block into the `blockRegistry` and `renderBlockPreview`.
5.  **Phase 5**: Add error handling, loading states, and polish responsive styles.

---
**Template Version:** 1.0
**Last Updated:** April 2026
**Status:** Awaiting Review
