# Scenario character images

Character art for the lesson editor **scenario** block lives here:

- `Male/` — male avatar poses (PNG).
- `Female/` — female avatar poses (PNG).

The editor loads these paths as public URLs, for example `/assets/Male/Happy.png`.

## Adding a new pose

1. Add the PNG under `Male/` or `Female/`.
2. Register it in `src/features/editor/components/blocks/editor/scenario/scenario-assets.ts` inside `CHARACTER_REGISTRY` (see comments in that file).

## Filename note

One file in this repo uses a double extension: `Female/female_disappointed..png`. If you rename it to `female_disappointed.png`, update the matching `image` path in `scenario-assets.ts`.
