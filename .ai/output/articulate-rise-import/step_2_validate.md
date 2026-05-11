# Step 2: Validate Package Type

## UI Description
- **Validation Checklist**:
  - ZIP file validated.
  - SCORM manifest found.
  - Package is not corrupted.
  - File size within 1 GB limit.
  - SCORM package exported from Articulate Rise 360.
- **Package Metadata**:
  - Package type (e.g., SCORM 1.2).
  - Source authoring tool (e.g., Articulate Rise 360).
  - Course title detected.
  - Lessons detected count.
  - Assets detected count.
- **Status Message**: "Valid Rise 360 package detected. You can continue to component comparison."

## Validation Logic
- Search for `imsmanifest.xml` in the root of the ZIP.
- Parse manifest to identify the generator tool (Articulate Rise).
- Extract course structure for Step 3.

## Failure Handling
- If validation fails, display clear error message.
- "Continue" button remains disabled.
