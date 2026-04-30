# Step 1: Input - Table Block Feature

## User Request
Enable users to add a Table block under the Text category to display structured tabular data with configurable rows, columns, and alignment options.

## Acceptance Criteria
- Default 5 rows and 3 columns on creation.
- Content must be editable within respective cells.
- Add/Delete rows and columns functionality.
- Prevent deletion of the last remaining row or column.
- Horizontal alignment options: Left, Center, Right, Justify.
- Vertical alignment options: Top, Middle, Bottom.
- Long text must wrap correctly without breaking layout.
- Sanitize unsupported formatting on paste.
- Responsive design: Horizontal scrolling on mobile/tablet.
- Structural consistency during rapid updates.
- Correct rendering in learner mode.

## Additional UI Requirements
- Increase sidebar width (SheetContent) to `lg:max-w-4xl` for the Table block.
- Ensure inputs are shown properly (address current visibility issues).
- Follow existing design flow.
