# Solution Design: Audio Asset Support (Library Only)

## 1. Data Architecture

### Audio Metadata
The system will treat audio files as standard assets with specific MIME types.

```typescript
// Assets already use this via mapApiFileToAsset
interface FileAsset {
  id: string;
  url: string;
  name: string;
  type: string; // e.g., 'audio/mpeg'
  size: number;
  // ... other fields
}
```

## 2. Component Design

### AssetLibrarySelector Enhancements
- **Tabs**: Add an "Audio" tab to the library switcher.
- **Filtering**: Update `assetsList` filtering to include `contentType.startsWith("audio/")` when the "Audio" tab is active.
- **Grid View**:
    - For audio assets, render a `Music` or `Volume2` icon instead of an image/video thumbnail.
    - Style the placeholder card to be consistent with the platform's aesthetics.

### Audio Library Preview (Details Panel)
- **UI**: When an audio asset is selected in the library:
    - Replace the image preview area with an audio player.
    - Show a waveform icon or a clean audio-themed background.
    - Provide Play/Pause and Seek controls.
- **Technical**: Use the native HTML5 `<audio>` element with custom styled controls (Emerald/Slate theme).

## 3. Implementation Workflow

### Step 1: Library Selector Updates
1.  Update `AssetLibrarySelectorProps` to include `audio`.
2.  Add the "Audio" tab to the UI.
3.  Implement the filtering logic for audio MIME types.

### Step 2: Audio Icon & Card Design
1.  Update `AssetSection` to handle audio types.
2.  Implement a consistent icon-based thumbnail for audio files.

### Step 3: Details Panel Integration
1.  Add an audio player component to the `AssetLibrarySelector` details panel (the right sidebar).
2.  Ensure it loads the `selectedAsset.url` and provides basic playback controls.

## 4. Visual Design (Emerald/Slate Theme)
- **Audio Icon**: `text-emerald-500` on a `bg-emerald-50` background.
- **Player Controls**: `text-emerald-600` for active states, `slate-400` for inactive.
- **Progress Bar**: `bg-emerald-500`.

## 5. Acceptance Criteria
- [ ] Users can upload audio files via the "Uploaded" tab in the Asset Library.
- [ ] Users can see an "Audio" filter/tab in the library.
- [ ] Audio files show a distinct icon in the grid view.
- [ ] Selecting an audio file reveals a preview player in the details panel.
- [ ] The audio player successfully plays/pauses the selected track.
