# Embed Block: AI-Expanded Requirements

This document provides a deep-dive into the functional specifications for the Embed block, incorporating detailed scenarios and edge case handling.

## 1. Functional Scenarios

### Scenario 1: Initial Paste and Resolution
1.  **User Action**: Clicks "Embed" in the interactive block menu.
2.  **System Response**: Displays an empty state with a large text area: "Paste URL or iframe code here...".
3.  **User Action**: Pastes a URL and presses Enter.
4.  **System Response**:
    - Triggers `POST /api/blocks/embed/resolve`.
    - Shows a "Resolving..." loading overlay.
    - On success: Replaces the input area with a rich preview containing the embedded content, title, and "Show metadata" toggle.

### Scenario 2: Correcting Invalid Iframe Code
1.  **User Action**: Pastes `<iframe src='https://example.com'></iframe>` (single quotes).
2.  **System Response**:
    - Detects single quotes.
    - Displays a warning: "Invalid iframe code. Please use double quotes for attributes."
    - (Optional) Offers an "Auto-fix" button to replace quotes.

### Scenario 3: Toggling Metadata Visibility
1.  **User Action**: Resolves a Vimeo link.
2.  **System Response**: Shows the video player and below it, the Vimeo title and description.
3.  **User Action**: Unchecks "Show metadata".
4.  **System Response**: The title and description are hidden immediately; only the video player is visible.
5.  **User Action**: Saves the lesson.
6.  **Expected Outcome**: The learner view only displays the video player.

## 2. Success Criteria

| ID | Criteria | Description |
|---|---|---|
| SC-1 | Resolution Accuracy | YouTube/Vimeo URLs correctly resolve to their `/embed/` counterparts via oEmbed. |
| SC-2 | Iframe Integrity | Iframes are rendered with `sandbox` and `allowfullscreen` attributes for security and UX. |
| SC-3 | Responsive Iframe | Embedded content maintains a proper aspect ratio (default 16:9) on mobile devices. |
| SC-4 | Policy Compliance | Blocked words or domains are caught during the resolution step with clear messaging. |
| SC-5 | Editability | Users can easily "Change" the embed link without deleting and re-adding the block. |

## 3. Detailed Edge Cases

### Edge Case 1: Curly/Smart Quotes
- **Input**: `<iframe src=“https://example.com”></iframe>`
- **Behavior**: System identifies curly quotes (`“` and `”`) and prompts the user to use straight double quotes.

### Edge Case 2: Mixed Content
- **Input**: `Check this out: <iframe src="..."></iframe>`
- **Behavior**: System flags that text cannot exist outside the iframe tags.

### Edge Case 3: Private/Restricted Content
- **Input**: A private YouTube video URL.
- **Behavior**: Backend resolves successfully (getting basic metadata), but the iframe itself shows the YouTube "Video unavailable" screen. (This is expected behavior as we cannot bypass 3rd party privacy settings).

### Edge Case 4: Non-Responsive Iframes
- **Input**: An iframe with fixed `width="800"`.
- **Behavior**: CSS should override fixed widths to `width: 100%` and `height: auto` (using aspect ratio) to prevent layout overflow.

### Edge Case 5: Empty/Blank Input
- **Action**: User clicks "Insert" or "Enter" with whitespace only.
- **Behavior**: Show "Please enter a valid URL or iframe code."

## 4. Requirement Expansion (In-Depth)

### Metadata Display Order
When "Show metadata" is enabled, the rendering order should be:
1.  **Provider Name/Icon** (e.g., "YOUTUBE" with logo).
2.  **Iframe/Embed Player**.
3.  **Content Title** (Bold, large text).
4.  **Content Description** (Smaller, muted text).
5.  **"View on [Provider]"** Link (Optional).

### Validation Rules (Rise 360 Parity)
- **Tag Match**: Must contain exactly one pair of `<iframe>` tags.
- **No Inner Text**: Content between `>` and `<` must be empty.
- **Protocol**: `src` must use `https`.
- **Quote Sanitization**: All attributes must be enclosed in standard double quotes (`"`).
