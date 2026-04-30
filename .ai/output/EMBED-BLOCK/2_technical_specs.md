# Step 2: Technical Specifications - Embed Block

## Frontend Architecture
- **Editor Component**: `EmbedBlockEditor.tsx`
- **Preview Component**: `EmbedBlockPreview.tsx` (Authoring) and `EmbedPreview.tsx` (Final)
- **API Integration**: Call `POST /api/blocks/embed/resolve` via `ApiClient`.
- **Validation Logic**: Implement regex or string matching for Rise 360 style iframe validation.

## Data Schema
```typescript
interface EmbedContent {
  originalUrl: string; // Required for save
  embedUrl: string;    // Required for save (iframe src)
  input?: string;      // Original user input
  title?: string;
  description?: string;
  thumbnail?: string;
  provider?: string;
  providerUrl?: string;
  favicon?: string;
  showMetaData?: boolean; // Default true
  resolvedBy?: 'OEMBED' | 'OPEN_GRAPH' | 'RAW_IFRAME';
}
```

## API Endpoint
- **Endpoint**: `/api/blocks/embed/resolve`
- **Method**: `POST`
- **Request**: `{ "input": "string" }`
- **Response**: Standard resolution payload with `resolved: boolean`.

## Component Responsibilities
### EmbedBlockEditor
- State management for input and resolved data.
- Handling "Enter" to trigger resolution.
- Toggling `showMetaData`.
- "Change" functionality to reset input state.

### EmbedBlockPreview (Shared)
- Render `<iframe>` with `embedUrl`.
- Conditional rendering of Title, Thumbnail, and Description based on `showMetaData`.
- Responsive aspect ratio (e.g., `aspect-video` or calculated from iframe attributes).

## UI/UX Rules
- **Empty State**: Show "Paste URL or iframe code here..."
- **Loading State**: Show spinner while resolving.
- **Error State**: Show `data.reason` from backend if `resolved: false`.
- **Sandbox**: Iframe should have proper `sandbox` attributes for security.
