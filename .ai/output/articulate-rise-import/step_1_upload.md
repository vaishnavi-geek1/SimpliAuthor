# Step 1: Upload SCORM Package

## UI Description
- **Drag & Drop Zone**: A large dashed area for file uploads.
- **Browse Option**: Text link to open file explorer.
- **Constraints**:
  - Supported file type: `.zip`
  - Maximum size: 1 GB
- **Selection State**:
  - Displays File Name and Size.
  - Show a "Ready to validate" status when a valid ZIP is selected.
  - Option to remove or replace the file.

## Validations
- **Format**: Reject if not `.zip`.
- **Size**: Reject if > 1024 MB.
- **Integrity**: Basic check if the file is a valid ZIP archive.

## Screenshots Reference
Refer to "Import Rise 360 Course - Step 1" screenshot for layout details.
- Primary Action: "Continue" (disabled until file is selected).
- Secondary Action: "Cancel".
