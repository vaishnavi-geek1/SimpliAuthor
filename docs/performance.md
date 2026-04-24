# Performance Optimization Knowledge Base

This document tracks the performance optimizations implemented in the SimpliAuthor project.

## Next.js Configuration (`next.config.ts`)

### React Compiler
- **Enabled**: `reactCompiler: true`
- **Purpose**: Leverages the new React Compiler (React 19+) to automatically optimize component rendering and memoization, reducing unnecessary re-renders.

### Component Caching
- **Enabled**: `cacheComponents: true`
- **Purpose**: Enables experimental caching strategies for Server Components to improve TTFB (Time to First Byte) and reduce server-side computation on repeat requests.

## Architecture Patterns

### Server Component Migration (WIP)
- Moving authentication and role-based redirection to the server side using `cookies()` and `redirect()`.
- Reducing "use client" usage at the top level of layouts to enable streaming and SEO improvements.
- Implementing loading skeletons (`loading.tsx`) for a smoother perceived performance.

## Asset Management

### TinyMCE Assets
- Assets are copied from `node_modules` to `public/tinymce` via a build script to ensure fast, local serving of editor dependencies.
