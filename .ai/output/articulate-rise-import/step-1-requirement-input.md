# Step 1: Requirement Input - Articulate Rise 360 Import

### Feature Overview
**Feature Name:** Articulate Rise 360 SCORM Import

**Feature Type:** SCORM Integration | Course Component | API Integration

**Priority:** High

**Estimated Complexity:** Complex

### Business Requirements
**Problem Statement:**
Users currently have existing courses in Articulate Rise 360 and want to migrate them to SimpliAuthor without manually recreating every lesson and block. There is no automated way to import Rise 360 SCORM packages into editable SimpliAuthor courses.

**Business Value:**
Reduces migration time from days to minutes. Improves user retention by making it easy to bring existing content into the platform.

**Success Criteria:**
- Successful extraction of course structure from a Rise 360 SCORM ZIP.
- Mapping of at least 80% of Rise components to SimpliAuthor equivalents.
- Preservation of all textual content and media assets.
- Asynchronous import process that doesn't block the UI.

### User Requirements
**Target Users:**
Course Authors, L&D Administrators, Content Migrators.

**User Journey:**
User has a SCORM ZIP from Rise 360 -> User clicks "Import" in Course Library -> User follows a wizard to upload, validate, map components, and start the import -> User sees progress -> User opens the newly created editable course.

**User Stories:**
- As a course author, I want to upload a Rise 360 SCORM package so that I can quickly start editing it in SimpliAuthor.
- As a user, I want to see which Rise components are not supported and choose how to map them so that I don't lose content.
- As a user, I want to see the import progress in the background so that I can continue working on other tasks.

### Functional Requirements
**Core Functionality:**
- Multi-step wizard (Upload, Validate, Map, Import).
- SCORM package parsing (Rise 360 specific).
- Metadata extraction (Title, Lessons, Assets).
- Component mapping UI (Matched vs Mapping Required).
- Asynchronous background import job.
- Persistent progress flyer and detailed popup.

**User Interactions:**
- Drag & drop file upload.
- Collapsible accordion for lesson-level mapping.
- Dropdown selection for manual component mapping.
- Clickable flyer to open detailed progress.

**Data Requirements:**
- Source: .zip file (SCORM package).
- Data format: JSON representation of Rise course structure.
- Validation: File size <= 1GB, must be Rise 360 SCORM.

### Technical Requirements
**Frontend Stack:**
- Framework: Next.js 15+ with App Router
- Language: TypeScript 5+
- Styling: Tailwind CSS 3.4+
- UI Library: Radix UI primitives
- Forms: React Hook Form + Zod
- State: Context API (global), useState (local)

**Integration Points:**
- SCORM Validation API
- Background Job Status API
- Course Creation API

**Performance Requirements:**
- File upload progress indication.
- Fast validation (< 10s for typical packages).
- Non-blocking background import.

**Accessibility Requirements:**
- WCAG 2.1 AA compliance.
- Keyboard navigation for the wizard and mapping table.

### Acceptance Criteria
**Functional Acceptance Criteria:**
- [ ] Validates Rise 360 ZIP files and rejects others.
- [ ] Displays correct course metadata after validation.
- [ ] Allows manual mapping of unsupported components.
- [ ] Blocks progression if mappings are incomplete.
- [ ] Shows real-time progress via flyer and popup.
- [ ] Successfully creates an editable course with preserved content.

**Technical Acceptance Criteria:**
- [ ] Follows feature-based folder structure.
- [ ] Uses custom ApiClient for all calls.
- [ ] Implements proper error boundaries and loading states.
- [ ] Code is fully typed with TypeScript.

### Risk Assessment
**Technical Risks:**
- Complexity of parsing various Rise 360 export versions.
- Handling large media assets during import.
- Potential browser timeouts for very large ZIP files (mitigated by chunked upload if needed, though 1GB is current limit).

**Mitigation Strategies:**
- Focus on SCORM 1.2 and 2004 versions first.
- Use background jobs for processing and asset migration.
