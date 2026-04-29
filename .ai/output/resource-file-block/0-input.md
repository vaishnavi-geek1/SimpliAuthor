# Step 1: Requirement Input - Resource File Block

## Feature Overview
**Feature Name:** Resource File Block

**Feature Type:** New Course Component (Media Category)

**Priority:** High

**Estimated Complexity:** Medium

### Business Requirements
**Problem Statement:**
Instructors need a way to share downloadable supplemental materials (PDFs, templates, datasets, etc.) directly within a lesson flow.

**Acceptance Criteria Additions (Backend Alignment):**
- [ ] Uploaded `fileId` must be stored and sent in `content.fileId` for block creation.
- [ ] If user removes a file before saving the lesson, `DELETE /api/files/{fileId}` must be called.
- [ ] Content structure must include `fileId`, `displayName`, `description`, and `allowDownload`.
- [ ] Learner download must use the `/api/files/{fileId}` endpoint.

**Business Value:**
Enriches lesson content by providing practical resources, improving learner engagement and educational value.

**Success Criteria:**
- Authors can upload and replace files easily.
- Learners can download files with a single click.
- Large files (up to 100MB) are handled gracefully.

### User Requirements
**Target Users:**
Course Authors (Instructors) and Learners (Students).

**User Stories:**
- As an instructor, I want to add a "Resource File" block to my lesson so I can provide downloadable assets.
- As an instructor, I want to replace a previously uploaded file if the content changes.
- As a learner, I want to see the name and size of a resource file and download it to my device.

### Functional Requirements
**Core Functionality:**
- Add "Resource File" block under "Media" category.
- File upload support for any file type.
- File size limit of 100MB.
- File replacement capability ("Change File").
- Download interaction for learners.

**User Interactions:**
- Click "Upload" to select a file from local machine.
- Click "Change File" to replace an existing resource.
- Click the file block in learner view to trigger a download.

**Data Requirements:**
- File Name, File Size, File Extension, and Storage URL.
- Validation for file size (max 100MB) and corrupted files.

### Technical Requirements
**Frontend Stack:**
- Next.js 15, TypeScript, Tailwind CSS, Radix UI.
- API Integration Points:
- **Upload API**: `POST /api/blocks/attachments/upload` (multipart/form-data)
- **Discard API**: `DELETE /api/files/{fileId}` (for cancellation)
- **Bulk API**: `POST /api/blocks/{lessonId}/bulk` (for block creation/ordering)
- **Download API**: `GET /api/files/{fileId}` (returns file stream)

**Performance Requirements:**
- Efficient upload progress handling for files up to 100MB.
- Responsive design for mobile (no horizontal scrolling, tappable download area).

### Acceptance Criteria
**🔸 Core Behavior**
- [ ] Given the user is editing a lesson, when the user adds a Resource File block, then the system must display an option to upload a file.
- [ ] Given the user uploads a valid file, when upload is successful, then the system must display the file name within the block.
- [ ] Given a file is uploaded, when rendered in learner view, then the system must allow the learner to download the file.

**🔸 File Upload & Replacement**
- [ ] Given the user uploads a file within 100MB, when upload is completed, then the system must accept and store the file.
- [ ] Given the user uploads a file larger than 100MB, when attempted, then the system must reject the upload and display a validation message.
- [ ] Given the user uploads a file of any type within size limit, when processed, then the system must accept the file regardless of extension.
- [ ] Given the user uploads a corrupted or invalid file, when processed, then the system must reject the file and display an error message.
- [ ] Given a file is already uploaded, when the user clicks “Change File” and selects a new file, then the system must replace the existing file with the new one.
- [ ] Given a file is replaced, when updated, then the system must display the updated file name and allow download of the new file.

**🔸 Validation & Edge Cases**
- [ ] Given no file is uploaded, when the user attempts to save or publish, then the system must prevent the action.
- [ ] Given the user uploads a file without extension or with renamed extension, when processed, then the system must validate actual file content and allow upload if valid.
- [ ] Given the user rapidly uploads or replaces files, when actions occur, then the system must ensure only the latest file is retained.
- [ ] Given the file name is very long, when rendered, then the system must wrap or truncate the file name without breaking layout.
- [ ] Given the file name contains special characters, when rendered, then the system must display it correctly.
- [ ] Given network interruption occurs during upload, when upload fails, then the system must display an error message and allow retry.

**🔸 Interaction Behavior**
- [ ] Given the learner clicks on the file, when interaction occurs, then the system must initiate file download.
- [ ] Given the file fails to download due to network or server issue, when attempted, then the system must display an appropriate error message.

**🔸 Responsive Behavior**
- [ ] Given the block is viewed on desktop, when rendered, then the file name and download interaction must be clearly visible.
- [ ] Given the block is viewed on tablet, when rendered, then layout must scale proportionally and remain readable.
- [ ] Given the block is viewed on mobile, when rendered, then: the block must fit screen width, file name must wrap properly, download interaction must be easily tappable, and no horizontal scrolling must occur.

---
**Template Version:** 1.0
**Last Updated:** April 2026
**Adapted for:** Course Forge Frontend
