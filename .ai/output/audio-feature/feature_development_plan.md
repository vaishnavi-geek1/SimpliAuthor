# Feature Development Plan: Audio Asset Support (Library Only)

## 1. Project Goal
Implement comprehensive support for audio assets within the Course Forge Asset Library. This includes uploading, filtering, managing, and previewing audio files (MP3, WAV, etc.) to provide authors with a centralized location for all media types.

---

## 2. Technical Scope
- **Domain**: Asset Library (Authoring).
- **Primary API**: `POST /api/files/upload`, `GET /api/files`.
- **Supported Formats**: `mp3`, `wav`, `ogg`, `aac`, `webm`.
- **Exclusions**: No Lesson Editor "Audio Block" at this stage.

---

## 3. Implementation Roadmap

### Phase 1: Core Library Integration
- [ ] **Type Definitions**: Update `src/types/course.ts` or local types to ensure `audio` is a recognized category.
- [ ] **Tab Navigation**: Add "Audio" tab to the `Tabs` component in `AssetLibrarySelector.tsx`.
- [ ] **Filtering Logic**: Update the `useFileInfinite` hook calls to support filtering by audio MIME types.

### Phase 2: UI Enhancements
- [ ] **Audio Thumbnails**: Implement icon-based placeholders (`Music` icon) for audio files in the `AssetSection` grid view.
- [ ] **Category Indicators**: Ensure the "Type" column in table view correctly labels audio assets.

### Phase 3: Preview Infrastructure
- [ ] **Audio Player Component**: Create a sleek, Emerald-themed audio player for the library details panel.
- [ ] **Details Panel Update**: Integrate the player into the sidebar in `AssetLibrarySelector.tsx`, replacing the image preview when an audio file is selected.

### Phase 4: Verification & Polish
- [ ] **Functional Testing**: Verify upload, playback, and deletion flows.
- [ ] **Aesthetic Review**: Ensure the audio player and icons feel premium and align with the design system.

---

## 4. Key Components Affected
| Component | Responsibility |
| :--- | :--- |
| `AssetLibrarySelector` | Main container; handles tabs, filtering, and the details panel. |
| `AssetSection` | Renders the grid/table of assets; needs logic for audio icons. |
| `useFileInfinite` | Hook for fetching assets; needs category support. |
| `AudioPlayer` (New) | Minimalistic player for the details sidebar. |

---

## 5. Acceptance Criteria
- Authors can upload audio files via the library.
- The "Audio" filter correctly isolates audio files.
- Audio files are represented by a high-quality icon in the grid.
- Selecting an audio file enables a functional preview player in the sidebar.
- Playback (Play/Pause/Seek) works as expected.

---

## 6. Associated Documentation
- [Requirement Expansion](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-feature/requirement_expansion.md)
- [Impact Analysis](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-feature/impact_analysis.md)
- [Solution Design](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-feature/solution_design.md)
- [Technical Specifications](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-feature/technical_specs.md)
- [Verification Plan](file:///c:/Users/HirenT/Projects/mundrisoft/course-forge-frontend/.ai/output/audio-feature/verification_plan.md)
