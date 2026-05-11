# Step 3: Impact Analysis - Articulate Rise 360 Import

## Code Impact Assessment

### New Files
- `src/features/courses/components/import-wizard/ScormImportWizard.tsx`: Main entry.
- `src/features/courses/components/import-wizard/Step1Upload.tsx`
- `src/features/courses/components/import-wizard/Step2Validate.tsx`
- `src/features/courses/components/import-wizard/Step3MapComponents.tsx`
- `src/features/courses/components/import-wizard/Step4ImportStatus.tsx`
- `src/features/courses/hooks/use-scorm-import.ts`: Custom hook for polling and state.
- `src/features/courses/types/scorm-import.types.ts`: Shared interfaces.

### Modified Files
- `src/features/courses/api/use-courses.ts`: Add mutation for starting import.
- `src/features/courses/components/course-explorer.tsx`: Add "Import Rise Course" button.
- `src/app/layout.tsx`: Potentially add the global `ImportStatusFlyer` to the layout for persistence across routes.

## API Integration Impact
- **New Endpoints**: Requires collaboration with backend team for `/api/scorm/validate`, `/api/scorm/import`, and status polling.
- **Error Handling**: Need to handle network timeouts during large file uploads and job failures in the background.

## Architecture Impact
- **Component Architecture**: The wizard follows the existing pattern of multi-step sheets or dialogs used in the editor.
- **State Management**: Uses local state within the wizard, but global state (Context or Zustand) for the background import status to ensure it persists if the user closes the wizard.

## Performance Impact
- **Bundle Size**: Adding `react-dropzone` and mapping logic will add ~15-20KB (gzipped).
- **Load Time**: Minimal impact as these components will be dynamically imported when the wizard opens.
- **Runtime Performance**: Large courses with many lessons might cause lag in the accordion. Optimized with `memo` and virtualized lists if necessary.

## Risk Assessment
- **Technical Risk**: The mapping logic must be robust to handle unexpected Rise component structures.
- **Mitigation**: Implement a "Safe Default" mapping for unknown types and always preserve text content in a generic block.
- **Timeline Risk**: Backend availability for the polling API might delay frontend integration.
- **Mitigation**: Use MSW or mock hooks to simulate backend behavior during development.

## Effort Estimation
- **Frontend Development**: 4-5 days.
- **API Integration & Testing**: 2 days.
- **Total Effort**: ~1 week.
