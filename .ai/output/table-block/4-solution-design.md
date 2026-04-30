# Step 5: Solution Design - Table Block

## Technical Architecture

The Table block will consist of two main components: an **Editor** for structural and content configuration, and a **Preview/Learner** component for final rendering.

### 1. Data Schema
The `content` field of the `Block` object will follow this structure:
```typescript
{
  hasHeader: boolean;
  rows: {
    cells: {
      content: string;
      hAlign: 'left' | 'center' | 'right' | 'justify';
      vAlign: 'top' | 'middle' | 'bottom';
    }[]
  }[]
}
```

### 2. Editor Component (`TableBlockEditor`)
- **Grid Management**: Uses a nested map of `rows` and `cells`.
- **Toolbar**: 
  - Floating or header-level controls for Row/Column actions.
  - Contextual alignment toolbar for the currently focused cell.
- **Inputs**: Uses transparent `Input` or `Textarea` for cells to match the table's appearance.

### 3. Rendering Logic
- **Responsiveness**:
  ```tsx
  <div className="w-full overflow-x-auto border rounded-md">
    <table className="min-w-full border-collapse">
       {/* content */}
    </table>
  </div>
  ```
- **Alignment Classes**:
  ```tsx
  const getCellClasses = (hAlign, vAlign) => {
    return cn(
      hAlign === 'center' ? 'text-center' : hAlign === 'right' ? 'text-right' : 'text-left',
      vAlign === 'middle' ? 'align-middle' : vAlign === 'bottom' ? 'align-bottom' : 'align-top'
    );
  };
  ```

## UI/UX Decisions
- **Sidebar Width**: Set to `4xl` (approx 896px) for the Table block. This is crucial for managing 3+ columns without horizontal scrolling *inside* the sidebar.
- **Default Size**: 5x3 provides enough "canvas" for the user to understand the structure immediately.
- **Visual Cues**: Use high-contrast headers when `hasHeader` is true.

---
**Status**: Ready for Implementation
