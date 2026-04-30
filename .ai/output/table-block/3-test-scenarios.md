# Step 4: Test Scenarios - Table Block

## Manual Test Cases

### 1. Default Initialization
- **Scenario**: User adds a new Table block.
- **Expected Result**: Table appears with 5 rows and 3 columns.

### 2. Structural Integrity
- **Scenario**: Add a row, then delete a column.
- **Expected Result**: Table correctly re-indexes. Row count becomes 6, then column count becomes 2.

### 3. Edge Case: Minimum Limits
- **Scenario**: Try to delete the only remaining row and column.
- **Expected Result**: Delete buttons are disabled; table cannot be reduced below 1x1.

### 4. Content Formatting
- **Scenario**: Enter long string in a narrow column.
- **Expected Result**: Text wraps within the cell; cell height expands; table width remains controlled by the container.

### 5. Alignment Persistence
- **Scenario**: Set first column to 'Center' horizontal and 'Middle' vertical. Save and refresh.
- **Expected Result**: Alignment settings persist and are correctly reflected in Learner mode.

### 6. Responsive Behavior
- **Scenario**: View a 10-column table on a mobile viewport (375px width).
- **Expected Result**: Table wrapper becomes scrollable; user can see all data via horizontal swipe.

### 7. Clipboard/Paste
- **Scenario**: Paste a table from Microsoft Word or Excel into a cell.
- **Expected Result**: Content is stripped of complex external styling and inserted as plain text or simple HTML.

## Regression Testing
- Verify that other blocks (Text, Image) are not affected by the change in `blockSetting.tsx` sidebar width logic.
