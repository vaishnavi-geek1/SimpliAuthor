# Step 3: Compare & Map Components

## UI Description
- **Summary Section**:
  - Total Components Found.
  - Matched Components (Auto-mapped).
  - Mapping Required (Manual action needed).
  - Lessons Found.
  - Assets Found.
- **Import Readiness Chart**: Visual indicator of mapping completion.
- **Lesson Accordion**:
  - Each lesson is a row with Summary (Components count, Matched count, Mapping required count).
  - Expandable to show Component Table.
- **Component Table Columns**:
  - Rise Component (Name + Icon).
  - Status (Matched/Mapping Required Badge).
  - Suggested SimpliAuthor Component (Selection Dropdown for unmapped items).
  - Action (Reset/Change mapping).

## Mapping Rules
- **Auto-mapping**: If a Rise component has a direct SimpliAuthor equivalent, map it automatically.
- **Manual Mapping**: Required for components with no direct equivalent.
- **Constraint**: All "Mapping Required" items must be mapped before "Continue" is enabled.
- **Content Preservation**: "Textual content in unsupported components will be preserved and converted to the selected SimpliAuthor component."

## User Actions
- Select mappings from dropdowns.
- Preview changes in the summary cards.
- Click "Continue" once all mappings are resolved.
