# Step 5: Verification Plan - Embed Block

## Automated Tests
- **Unit Tests**:
    - Validation utility: Test various valid/invalid iframe strings (Rise 360 scenarios).
    - API Mapper: Test mapping of resolution response to `EmbedContent`.
- **Integration Tests**:
    - Mock the `/resolve` endpoint and verify the Editor transitions from "Paste" to "Preview" state.
    - Verify `showMetaData` toggle correctly affects the rendered DOM.

## Manual Testing Scenarios

### Case 1: YouTube URL
- **Action**: Paste `https://www.youtube.com/watch?v=dQw4w9WgXcQ`.
- **Expected**: Block resolves, shows YouTube icon, Video title, and playable iframe.

### Case 2: Standard Iframe
- **Action**: Paste `<iframe src="https://player.vimeo.com/video/..." width="640" height="360" frameborder="0"></iframe>`.
- **Expected**: Block resolves, iframe renders correctly.

### Case 3: Invalid Iframe (Single Quotes)
- **Action**: Paste `<iframe src='...'></iframe>`.
- **Expected**: Frontend warning or auto-fix; Backend might reject if not sanitized.

### Case 4: Text between tags
- **Action**: Paste `<iframe ...>Some text</iframe>`.
- **Expected**: Show error message: "Please remove any text between or outside iframe tags."

### Case 5: Metadata Toggle
- **Action**: Resolve a YouTube link, then uncheck "Show metadata".
- **Expected**: Title and description disappear from the preview; only the player remains.

## Regression Testing
- Verify that adding an Embed block doesn't break lesson saving or other block types.
- Check Course Preview to ensure Embed blocks render consistently with the Editor canvas.
