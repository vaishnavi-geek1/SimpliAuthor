# Feature Development Document: Articulate Rise 360 Import

## Overview
As a user, I want to upload and import an Articulate Rise 360 SCORM package so that I can convert it into a fully editable SimpliAuthor course while preserving course structure, content, assets, and configurations.

## User Persona
- **Course Authors**: Moving content from Articulate Rise to SimpliAuthor.
- **L&D Administrators**: Migrating legacy courses to the new authoring platform.

## Business Logic
- The system must identify if a SCORM package originated from Articulate Rise 360.
- Extracted components must be mapped to SimpliAuthor equivalents.
- Textual content and media assets must be preserved during conversion.
- The import process should be asynchronous to handle large packages without blocking the UI.

## Technical Scope
- **Frontend**: 4-step wizard UI, state management for component mapping, background job status polling.
- **Backend**: SCORM parsing, Rise-specific component extraction, content transformation, asset migration.

## Wizard Steps
1. **Upload Package**: Handle file selection and basic validation.
2. **Validate Package Type**: Deep check of SCORM manifest and source tool identification.
3. **Compare & Map Components**: Interactive UI to resolve component compatibility.
4. **Import Course**: Progress tracking and final result display.

## Acceptance Criteria
- Valid Rise 360 ZIP files up to 1GB are accepted.
- Metadata (Title, Lessons, Assets) is correctly extracted and displayed.
- Users can manually map unsupported components.
- Progress is shown via a persistent flyer and detailed popup.
- Final course structure matches the original Rise course.
