# Step 5: Solution Design Document - Articulate Rise 360 Import

## 1. Architectural Overview
The Rise 360 Import feature is integrated into the `courses` feature module. It leverages a multi-step state machine to guide the user through the complex process of converting external SCORM data into SimpliAuthor's internal block-based format. The import itself happens asynchronously on the backend, while the frontend provides real-time feedback via a persistent status component.

## 2. Component Specification

### `ScormImportWizard`
- **Type**: Client Component
- **Responsibilities**: Manages the active step, handles the uploaded file reference, and stores the mapping state.
- **Props**: `open: boolean`, `onOpenChange: (open: boolean) => void`.
- **Internal State**: `activeStep: number`, `file: File | null`, `metadata: ValidationMetadata | null`, `mappings: ComponentMapping[]`.

### `ImportStatusFlyer`
- **Type**: Client Component
- **Responsibilities**: Subscribes to the import job status and displays a minimized notification at the bottom-right.
- **Interactions**: On click, opens `ImportProgressPopup`.

## 3. Data Design

### Interfaces
```typescript
interface ComponentMapping {
  id: string;
  originalType: string;
  targetType: string;
  status: 'MATCHED' | 'MAPPING_REQUIRED';
}

interface ValidationMetadata {
  sessionId: string;
  courseTitle: string;
  lessons: {
    title: string;
    components: ComponentMapping[];
  }[];
}
```

### Validation (Zod)
```typescript
const importSchema = z.object({
  sessionId: z.string(),
  mappings: z.array(z.object({
    id: z.string(),
    targetType: z.string()
  }))
});
```

## 4. Logic & State Flow
1. **Selection**: User picks file -> `Step1` validates extension/size.
2. **Analysis**: File sent to backend -> Backend extracts structure -> Frontend receives `ValidationMetadata`.
3. **Configuration**: User modifies `mappings` array via `Step3MapComponents`.
4. **Execution**: `mappings` sent to `/api/scorm/import` -> Backend returns `jobId`.
5. **Monitoring**: `useScormImport` hook polls status using `jobId`.

## 5. API & External Integration
- **Caching**: Validation results are cached locally in the component state. Import status is polled and stored in a shared `ImportStatusContext` to allow persistence across pages.

## 6. User Interface Details
- **Step 3 Layout**: 
    - Left Column (2/3): Lesson Accordion with Mapping Tables.
    - Right Column (1/3): Summary Stats and Progress Gauge.
- **Responsive Points**: On mobile, the mapping table converts to a list card view to ensure dropdowns are usable.

## 7. Implementation Roadmap
- **Phase 1 (Foundational)**: Setup wizard container, Step 1 (Upload), and API mocks.
- **Phase 2 (Core)**: Implement Step 2 (Metadata) and Step 3 (Mapping logic + Accordion).
- **Phase 3 (Async Flow)**: Implement Step 4 (Progress Monitoring), Flyer, and Popup.
- **Phase 4 (Final)**: Integration with Course Library and end-to-end testing.
