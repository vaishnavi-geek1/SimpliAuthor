# Step 2: Requirement Expansion - Table Block

## Functional Scenarios

### 1. Author: Adding a Table
- **Step 1**: Instructor opens the Lesson Editor and clicks the "+" button.
- **Step 2**: Navigates to the "Text" category and selects "Table".
- **Step 3**: A table with 5 rows and 3 columns is automatically inserted.
- **Step 4**: The "Block Settings" sidebar opens with an expanded width (`lg:max-w-4xl`) to allow comfortable editing.

### 2. Author: Editing Content & Structure
- **Step 1**: Instructor clicks on any cell to enter text.
- **Step 2**: Instructor uses the "Add Row" or "Add Column" buttons to expand the table.
- **Step 3**: Instructor uses the delete icons on row/column headers to remove them.
- **Step 4**: If only one row or column remains, the delete button is disabled or hidden to prevent an empty table state.

### 3. Author: Formatting & Alignment
- **Step 1**: Instructor selects a cell or a range (if supported) and chooses alignment.
- **Step 2**: Horizontal options: Left, Center, Right, Justify.
- **Step 3**: Vertical options: Top, Middle, Bottom.
- **Step 4**: The changes reflect immediately in the editor view.

### 4. Learner: Viewing on Mobile
- **Step 1**: Learner views the course on a smartphone.
- **Step 2**: If the table is wider than the screen, a subtle horizontal scrollbar appears.
- **Step 3**: Learner can swipe horizontally to view all columns while keeping the rest of the page layout intact.

## Component Specifications

### 1. `TableBlockEditor`
- **Type**: Client Component.
- **Props**: `block: Block`, `onBlockUpdate: (updatedBlock: Block) => void`.
- **Logic**:
  - Manages the 2D array of cells.
  - Handles row/column insertion and deletion logic.
  - Implements cell-level alignment state.

### 2. `TableBlock` (Learner View)
- **Type**: Client Component.
- **Responsibilities**: Renders the final HTML table with correct CSS for alignment and responsiveness.
- **Styling**: Uses `overflow-x-auto` on a wrapper div for mobile scrolling.

## Data Structure
```typescript
interface TableCell {
  content: string;
  hAlign?: 'left' | 'center' | 'right' | 'justify';
  vAlign?: 'top' | 'middle' | 'bottom';
}

interface TableBlockContent {
  hasHeader: boolean;
  rows: TableCell[][]; // 2D array of cells
}
```

## API Integration
- **Block Update**: Uses the existing `api/lessons/{lessonId}/blocks/{blockId}` endpoint to persist the `content` object.

## State Management
- **Local State**: Managed within `TableBlockEditor` during editing.
- **Sync**: Calls `onBlockUpdate` on every change to ensure the main editor state is consistent.

## Error Handling Strategy
- **Validation**: Prevent deletion of the last row/column in the UI.
- **Sanitization**: Use `DOMPurify` or similar during rendering to handle pasted content safely.

---
**Template Version:** 1.0
**Status:** In Progress
