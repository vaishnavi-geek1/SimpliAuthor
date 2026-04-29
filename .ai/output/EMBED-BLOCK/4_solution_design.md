# Step 4: Solution Design - Embed Block

## Component Structure

### 1. `EmbedBlockEditor.tsx`
- **Internal State**:
    - `inputValue`: string (controlled input for the paste area).
    - `isResolving`: boolean.
    - `error`: string | null.
- **Workflow**:
    1.  User pastes content.
    2.  `onKeyDown` (Enter) or Blur triggers `handleResolve`.
    3.  `handleResolve` validates iframe syntax (basic check) then calls API.
    4.  On success (`resolved: true`): Update block content with all metadata.
    5.  On failure (`resolved: false`): Show `reason` and keep input editable.

### 2. `EmbedBlockPreview.tsx`
- Used in both Editor Canvas and Final Lesson view.
- **Props**: `content: EmbedContent`.
- **Layout**:
    - **Header**: Provider icon/name (if available).
    - **Iframe Container**: Responsive container for `embedUrl`.
    - **Metadata Section** (if `showMetaData` is true):
        - Title (h4)
        - Description (text)
        - Thumbnail (if iframe is not desired as primary preview in some states).

## Resolution Logic (Frontend)
- Check for common iframe pitfalls:
    - Replace single quotes with double quotes.
    - Trim text outside tags.
    - Detect curly quotes and warn/fix.
- Pass the cleaned string to `/api/blocks/embed/resolve`.

## CSS Design
- Use `aspect-video` for standard embeds.
- For non-standard sizes, allow the iframe to define height if possible, or provide a default minimum height.
- Styled metadata card with subtle borders and shadows to match existing media blocks (Image/Audio).

## Implementation Milestones
1.  **Phase 1**: Type definitions and Block Registry setup.
2.  **Phase 2**: Editor UI development (Paste area + Resolution call).
3.  **Phase 3**: Preview rendering (Iframe + Metadata card).
4.  **Phase 4**: Normalization and Preview page synchronization.
