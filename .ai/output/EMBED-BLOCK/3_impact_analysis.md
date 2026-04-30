# Step 3: Impact Analysis - Embed Block

## Affected Components
1.  **Block Registry**: `src/features/editor/components/blocks/editor/registry.ts`
    - Add `EMBED` block type and lazy-load the editor.
2.  **Types**: `src/types/course.ts`
    - Define `EmbedContent` interface and add `EMBED` to `BlockType`.
3.  **Canvas Preview**: `src/features/editor/components/blocks/renderBlockPreview.tsx`
    - Add rendering logic for `EMBED` blocks.
4.  **Final Preview**: `src/features/editor/components/blocks/preview/blockRenderer.tsx`
    - Add rendering logic for `EMBED` blocks.
5.  **Course Preview Page**: `src/app/(main)/preview/course/[courseId]/page.tsx`
    - Ensure normalization handles the `EMBED` block content.

## Dependencies
- **ApiClient**: Needs to handle the new resolution endpoint.
- **Iframe Sandbox**: Evaluate the impact on interactive embeds (e.g., forms, H5P).

## Performance Impact
- **Resolution Latency**: UI must handle the async delay of the `resolve` API.
- **Bundle Size**: Negligible; editor is lazy-loaded.
- **Iframe Overhead**: Multiple embeds in one lesson may impact browser memory; monitor performance.

## Security Considerations
- **SSRF**: Backend handles safe URL validation, but frontend should ensure `embedUrl` is always `https`.
- **XSS**: Use `DOMPurify` for any metadata text (title/description) that might contain HTML snippets.
- **Sandbox**: Mandatory `sandbox` attributes for iframes to prevent parent page access.
