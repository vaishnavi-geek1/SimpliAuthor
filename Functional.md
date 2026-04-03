# Detailed Screen-by-Screen Functional Document

This document provides an exhaustive breakdown of every screen in the Course Forge application, including functional behavior, user interface elements, and technical specifications.

---

## 1. Authentication & Onboarding

### 1.1 Login Screen
- **Route**: `/(auth)/login`
- **Accessible by**: Guest users.
- **Functional Description**:
    - **Fields**: Email (Email validation required), Password (Minimum 6 characters).
    - **Actions**: 
        - `LogIn`: Validates credentials and redirects based on user role (Author, Tenant, Super Admin).
        - `Forgot Password`: Redirects to password recovery flow.
        - `Register`: Redirects to Tenant registration.
- **Technical Specifications**:
    - **Main Component**: `LoginForm`
    - **Security**: Password hashing and cookie-based session management (`use-cookie`).
    - **Redirect Logic**: Redirects to `/author`, `/tenant-admin`, or `/super-admin` based on role.

### 1.2 Registration Screen (Tenant/Admin)
- **Route**: `/(auth)/register`
- **Accessible by**: Potential new customers.
- **Functional Description**:
    - **Fields**: Full Name, Email, Organization Name, Subdomain (optional), Phone Number, Password.
    - **Actions**: 
        - `Create Account`: Submits organization and user data for approval/verification.
- **Technical Specifications**:
    - **Main Component**: `RegisterPage`
    - **State Management**: React Hook Form with Zod validation (`registrationSchema`).

---

## 2. Author Portal

### 2.1 Author Dashboard
- **Route**: `/(main)/author`
- **Accessible by**: `AUTHOR`, `TENANT`.
- **Functional Description**:
    - **Analytics Overview**: Displays quick cards for "Total Courses", "Active Courses", and "Archived Courses".
    - **Recent Activity**: List or grid of the most recently edited courses.
    - **Global Search**: Search bar to filter quickly through large libraries.
- **Technical Specifications**:
    - **Primary Component**: `AuthorDashboard`
    - **Data Fetching**: `useQuery` for aggregate stats and recent cursores.

### 2.2 Course Listing Screen
- **Route**: `/(main)/courses`
- **Accessible by**: `AUTHOR`, `TENANT`.
- **Functional Description**:
    - **Display**: Responsive grid of course cards.
    - **Search & Filtering**: Search by title; filters for Status (Active/Archived).
    - **Actions**: 
        - `Create New Course`: Opens a modal for initial Title and Description.
        - `Archive Course`: Move courses to the archived section via dropdown menu.
- **Technical Specifications**:
    - **Sidebar Interaction**: Synchronized with `CourseExplorer` component.
    - **Action Logic**: Handled via `handleArchive` and `handleCreate` in `CoursesPage`.

### 2.3 Course Detail & Module Management
- **Route**: `/(main)/courses/[courseId]`
- **Accessible by**: `AUTHOR`, `TENANT`.
- **Functional Description**:
    - **Structure Management**: Add/Rename/Reorder Modules.
    - **Lesson Management**: Add new lessons within modules.
    - **Settings Tab**: Edit course metadata (Title, Description, Profile/Cover Image).
- **Technical Specifications**:
    - **UI Library**: Draggable modules/lessons powered by `@dnd-kit`.
    - **API Endpoint**: `PUT /api/courses/{id}`, `POST /api/modules`.

---

## 3. Lesson Editor (`The Canvas`)

- **Route**: `/(main)/editor/[lessonId]`
- **Accessible by**: `AUTHOR`, `TENANT`.
- **Functional Description**:
    - **Block Addition**: Sidebar menu with 15+ block types (Text, Image, Quiz, etc.).
    - **Visual Editing**: Real-time canvas where blocks can be edited and reordered.
    - **Block Settings**: Contextual sidebar that opens on block selection to edit styles, media assets, or quiz questions.
    - **Validation**: Strict validation for mandatory fields (e.g., Quiz answers, Image uploads) before saving is allowed.
- **Technical Specifications**:
    - **Main Architecture**: `LessonEditor` (Shell) -> `EditorCanvas` (Layout) -> `BlockSetting` (Content control).
    - **State Management**: Local context with `isDirty` detection to prevent data loss on exit.
    - **Components Used**: TinyMCE integration for all text-based content blocks.

---

## 4. Specialized Creators

### 4.1 AI Course Generator
- **Route**: `/(main)/generate-course-ai`
- **Functional Description**:
    - **Input Prompt**: Field for describing the course objective.
    - **Generation Process**: Visual progress indicator while AI builds the course outline.
    - **Review & Import**: Users can review the AI-generated modules and import them directly into a new project.

### 4.2 SCORM Creator
- **Route**: `/(main)/scorm-creator`
- **Functional Description**:
    - **Upload**: Accepts external course packages (ZIP).
    - **Conversion**: Handles the repackaging into standard-compliant SCORM 1.2 or 2004 formats.

### 4.3 SCORM Editor
- **Route**: `/(main)/scorm-editor`
- **Functional Description**:
    - **File Browser**: Tree-view of the SCORM package contents.
    - **Code/Text Editing**: Integrated editor for modifying manifest files, HTML, or JS within the package.
    - **Asset Replacement**: Replace images or media inside an existing SCORM package.

---

## 5. Templates & reusable Content

### 5.1 Course Templates
- **Route**: `/(main)/templates`
- **Functional Description**:
    - **Library**: Pre-designed course structures (Modules/Lessons).
    - **Import**: Allows authors to start a new course from a professional template.

### 5.2 Lesson Templates
- **Route**: `/(main)/lesson-templates`
- **Functional Description**:
    - **Library**: Individual lesson designs.
    - **Preview**: High-fidelity preview of lesson layout before use.

---

## 6. User Account & Security

### 6.1 Profile Management
- **Route**: `/(main)/profile`
- **Functional Description**:
    - **Personal Info**: Edit Name and Avatar.
    - **Preferences**: UI theme settings (if applicable).

### 6.2 Security
- **Route**: `/(main)/change-password`
- **Functional Description**:
    - **Flow**: Old password verification followed by new password entry.

---

## 7. Organization & Administration

### 5.1 User Management
- **Route**: `/(main)/user-management`
- **Accessible by**: `TENANT`, `SUPER_ADMIN`.
- **Functional Description**:
    - **User Table**: Displays Name, Email, Role, and Status.
    - **Invite User**: Send email invitations to new authors or admins.
    - **Permissions**: Control who can edit or view specific content.

### 5.2 Settings & Branding
- **Route**: `/(main)/organization-details`
- **Functional Description**:
    - **Branding**: Upload corporate logos and define color palettes.
    - **General Info**: Edit organization address and contact details.

### 5.3 Billing & Credits
- **Route**: `/(main)/billing`
- **Functional Description**:
    - **Plan Management**: View and upgrade current subscription plans.
    - **AI Credits**: Track usage of AI generation credits.

---

## 6. Technical Components & Design Patterns

### Common UI Components
- **Sidebar (`CourseExplorer`)**: Persistent navigation with role-based visibility logic.
- **Primary Layout (`MainAppLayout`)**: Handles the core structure, sidebar toggling, and global headers.
- **Asset Manager**: Shared component for choosing images/videos from the Asset Library during content creation.

---

## 7. How to Convert to DOCX

To convert this document into a **Word (.docx)** file:
1.  **Download as Markdown**: Save this text as `Functional.md`.
2.  **Use Pandoc**: Run `pandoc Functional.md --reference-doc=template.docx -o Functional.docx` for a styled Word output.
3.  **MS Word Native Import**: Modern versions of Word allow you to paste markdown content, which it will attempt to style automatically.
