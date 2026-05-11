# Step 4: Test Scenarios - Articulate Rise 360 Import

## Unit Test Scenarios

### Component: `Step1Upload`
- **Test**: File validation logic.
    - Setup: Mock dropzone events.
    - Action: Drop a `.txt` file.
    - Expected: Error message "Only .zip files are allowed".
- **Test**: File size limit.
    - Setup: Mock file object with size 1.5GB.
    - Action: Drop file.
    - Expected: Error message "File size cannot exceed 1GB".

### Component: `Step3MapComponents`
- **Test**: Continue button state.
    - Setup: Render with 2 unmapped components.
    - Action: Check button disabled status.
    - Expected: Button is disabled.
    - Action: Map both components via dropdown.
    - Expected: Button becomes enabled.

## Integration Test Scenarios

### Feature: `RiseImportWizard`
- **Test**: Full flow from upload to start import.
    - Preconditions: Mock API responses for validate and import.
    - Steps:
        1. Upload ZIP.
        2. Wait for validation checkmarks.
        3. Click Continue.
        4. Resolve mappings.
        5. Click Continue.
    - Expected Outcomes: `startRiseImport` called with correct mappings; wizard closes; flyer appears.

## Accessibility Test Scenarios
- **Keyboard Nav**: Verify user can tab through the mapping table and use arrow keys to navigate dropdowns.
- **Screen Reader**: Ensure "Status: Mapping Required" is announced with high priority.
- **Color Contrast**: Verify orange/red badges for mapping required meet 4.5:1 ratio.

## E2E Test Scenarios (Playwright)
- **User Journey**: Successful Migration.
    1. Login as author.
    2. Import a real Rise 360 sample ZIP.
    3. Complete all steps.
    4. Wait for import success flyer.
    5. Open course and verify lesson titles match original.

## Performance Test Scenarios
- **Render Time**: Step 3 (Mapping) should render in < 200ms even for 50+ components.
- **API Latency**: Status polling should handle slow network without freezing the UI.
- **Memory**: Ensure file objects are revoked (`URL.revokeObjectURL`) after upload to prevent leaks.
