# Step 2: AI-Expanded Requirements - Articulate Rise 360 Import

## Functional Scenarios

### Scenario 1: Upload and Initial Validation
1. User navigates to Course Library and selects "Import Rise Course".
2. User drags a 500MB ZIP file into the upload zone.
3. UI shows upload progress bar.
4. Once uploaded, frontend sends file to `/api/scorm/validate`.
5. Backend confirms it's a valid Rise 360 package and returns metadata.
6. Wizard automatically advances to Step 2.

### Scenario 2: Component Mapping
1. User expands "Lesson 1: Introduction" in the accordion.
2. Table shows "Text Block" as "Matched" (auto-mapped to SimpliAuthor Text).
3. Table shows "Process Block" as "Mapping Required" (orange badge).
4. User selects "Timeline" from the dropdown for the Process Block.
5. Summary card "Mapping Required" decrements from 1 to 0.
6. "Continue" button becomes enabled.

### Scenario 3: Background Import and Monitoring
1. User clicks "Continue".
2. UI shows a persistent flyer at bottom-right: "Importing course...".
3. User clicks flyer to see detailed popup with steps (e.g., "Transforming components", "Migrating assets").
4. User navigates to other parts of the app; flyer remains visible.
5. Import completes; flyer updates to "Course imported successfully".
6. User clicks "Open Course" to view the results.

## Component Architecture

- **ImportWizardContainer**: Manages the step state (1-4) and shared data.
- **Step1Upload**: Pure client component for file handling.
- **Step2Metadata**: Displays validation results and checklist.
- **Step3Mapping**:
    - **SummaryHeader**: Cards for stats.
    - **LessonAccordion**: List of lesson rows.
    - **MappingTable**: Component-level mapping rows.
- **ImportStatusFlyer**: Global component (mounted in layout or context) for background status.
- **ImportProgressPopup**: Detailed view triggered by flyer.

## API Contracts

### POST `/api/scorm/validate`
**Request**: `FormData` with `file: File`
**Response**:
```json
{
  "sessionId": "string",
  "metadata": {
    "title": "string",
    "lessonCount": number,
    "assetCount": number,
    "scormVersion": "string"
  },
  "courseStructure": [
    {
      "lessonTitle": "string",
      "components": [
        { "id": "string", "type": "string", "status": "MATCHED" | "MAPPING_REQUIRED", "suggestedMapping": "string" }
      ]
    }
  ]
}
```

### POST `/api/scorm/import`
**Request**:
```json
{
  "sessionId": "string",
  "mappings": [
    { "originalType": "string", "targetType": "string" }
  ]
}
```
**Response**: `{ "jobId": "string", "status": "STARTED" }`

### GET `/api/scorm/import/status/:jobId`
**Response**:
```json
{
  "jobId": "string",
  "status": "PROCESSING" | "COMPLETED" | "FAILED",
  "progress": number,
  "currentStep": "string",
  "courseId": "string (only if COMPLETED)"
}
```

## Validation Rules (Zod)

```typescript
const mappingSchema = z.object({
  sessionId: z.string(),
  mappings: z.array(z.object({
    originalType: z.string(),
    targetType: z.string().min(1, "Mapping is required")
  }))
});
```

## Performance Considerations
- Use Web Workers or background processing for large file hashing if needed.
- Lazy load the Mapping Table components for courses with 100+ components.
- Throttle status polling to every 3-5 seconds to reduce server load.

## Accessibility Implementation
- ARIA live regions for the import flyer status updates.
- Focus trap for the progress popup.
- Semantic table headers for the mapping view.
