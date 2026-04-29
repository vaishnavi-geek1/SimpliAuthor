# Technical Specifications: Audio Asset Support (Library Only)

## 1. API Endpoints
The frontend will continue to use the established file management endpoints:

- **Upload**: `POST /api/files/upload`
  - Body: `multipart/form-data` (file)
  - Success Response: `UploadedFile` object.
- **Fetch List**: `GET /api/files`
  - Query Params: `page`, `size`, `contentType` (e.g., `audio`).
- **Fetch Details**: `GET /api/files/details/{fileId}`
- **Delete**: `DELETE /api/files/{fileId}`

## 2. Supported MIME Types
To ensure consistency and compatibility, the following audio MIME types will be prioritized:
- `audio/mpeg` (.mp3)
- `audio/wav` (.wav)
- `audio/ogg` (.ogg)
- `audio/aac` (.aac)
- `audio/webm` (.webm)

## 3. Data Mapping
API responses will be mapped to the `FileAsset` type using the existing `mapApiFileToAsset` utility in `src/app/(main)/asset-library/types.ts`.

## 4. State Management
- **AssetLibrarySelector**:
  - `activeTab`: Extends to support "audio".
  - `selectedAsset`: Stores the currently selected audio asset.
- **Infinite Scrolling**: `useFileInfinite` hook will be used to fetch audio assets lazily.

## 5. Components & Icons
- **Iconography**:
  - Library Grid: `Music` icon (Lucide).
  - Details Sidebar: `Volume2` icon (Lucide).
- **Audio Preview**:
  - Native `<audio>` element wrapped in a custom container.
  - Controls: Play/Pause, Progress (Seek), Current Time, Total Duration.
  - Styles: Tailored using Tailwind and CSS variables to match the Emerald design system.
