# Step 1: Requirement Input - Embed Block

## Feature Overview
The "Embed" block allows course authors to integrate external content (videos, interactive maps, forms, etc.) into their lessons by providing a URL or an iframe embed code. The system resolves the input to provide a rich preview and a normalized embed URL.

## User Requirements
- **Block Category**: Must be listed under the "Interactive" or "Media" category (verify registry).
- **Input Types**: Supports raw URLs (e.g., YouTube/Vimeo links) and HTML iframe codes.
- **Validation**:
    - Must have opening and closing `<iframe>` tags.
    - No text outside/between iframe tags.
    - Double quotes for attributes (no single or curly quotes).
- **Resolution**: Call the backend `resolve` API to normalize the input.
- **Metadata Toggle**: Option to "Show metadata" (title, description, thumbnail) in the preview/learner view.
- **User Interface**:
    - Paste area for URL/iframe.
    - Preview generation upon "Enter" or "Resolve".
    - "Change" link to update the embed after it's resolved.

## API Payload Requirements
```json
{
  "type": "EMBED",
  "content": {
    "originalUrl": "https://www.youtube.com/watch?v=...",
    "embedUrl": "https://www.youtube.com/embed/...",
    "input": "<iframe ...></iframe>",
    "title": "Video Title",
    "description": "Video description...",
    "thumbnail": "https://...",
    "provider": "YouTube",
    "providerUrl": "https://www.youtube.com/",
    "showMetaData": true,
    "resolvedBy": "OEMBED"
  }
}
```

## Success Criteria
- Paste a YouTube URL -> Resolves and shows metadata + video.
- Paste a valid iframe -> Resolves and shows preview.
- Toggle "Show metadata" -> Metadata visibility updates correctly.
- Invalid input -> Shows helpful error message (missing tags, wrong quotes).
