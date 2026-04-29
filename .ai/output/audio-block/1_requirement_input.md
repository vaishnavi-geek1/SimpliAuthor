# Step 1: Requirement Input - Audio Player Block

## Feature Overview
The "Audio Player" block will be a new media block in the Lesson Editor. It will allow course authors to integrate audio content (narration, music, sound effects) into their lessons.

## User Requirements
- **Media Category**: Must be listed under the "Media" category in the block selection menu.
- **File Support**: Supported formats include `mp3`, `wav`, `m4a`, `ogg`, `opus`, `oga`.
- **Upload/Library Integration**: Users should be able to upload new files or select existing ones from the Asset Library (similar to Image/Video blocks).
- **Playback Controls**: Learner view must provide Play/Pause, Volume, and Speed adjustments (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x).
- **Supporting Text**: Optional Title and Supporting Text (Caption) fields for context.
- **Responsiveness**: The player must be accessible and responsive across mobile, tablet, and desktop devices.

## API Payload Requirements
```json
{
  "type": "AUDIO_PLAYER",
  "orderIndex": 5,
  "content": {
    "fileId": "audio-file-id-uuid",
    "title": "Narration",
    "caption": "<p>Optional caption</p>"
  }
}
```
- `fileId`: Required (UUID from Asset Library).
- `title`: Optional (String).
- `caption`: Optional (HTML/Rich Text).
