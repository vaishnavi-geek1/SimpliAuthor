# Scalable Next.js Architecture Restructuring Plan

This document outlines a comprehensive plan to transition the existing, inconsistently structured Next.js application into a highly scalable, maintainable, and standardized enterprise-grade architecture.

> [!WARNING]
> This is a structural and architectural blueprint. No direct code modifications should be executed until this plan is explicitly approved.

## 1. Codebase Understanding (Current State Analysis)

**Inferred Architecture:**
- **Framework:** Next.js 15 (App Router).
- **Routing:** Extensive use of Route Groups (`(auth)`, `(main)`) housing numerous sub-directories (26+ under `main`).
- **UI & Styling:** TailwindCSS, Radix UI Primitives (shadcn/ui).
- **Data Fetching:** `@tanstack/react-query` combined with native fetch wrappers.

**Identified Anti-Patterns & Inconsistencies:**
- **Incomplete Feature-Driven Architecture:** The `src/features` directory exists but currently only houses `auth`. The rest of the domain logic is scattered.
- **Global Dumping Grounds:** 
  - `src/components` contains a mix of generic UI (`ui`, `common`, `layouts`) and highly specific feature components (`course-forge`, `editor`).
  - `src/hooks` is a massive flat list (34+ files) of domain-specific hooks (`use-courses.ts`, `use-lessons.ts`) mixed with generic hooks (`use-mobile.ts`).
- **Misplaced API Layer:** API fetch wrappers are placed under `src/store/feature/api/*`, which is a legacy naming convention (likely from a Redux past), causing confusion as there is no global store here.
- **Tight Coupling:** Complex domains like `editor` and `courses` appear to have their business logic deeply coupled within global hooks and UI components rather than being encapsulated.

## 2. Architecture Redesign Plan

We will transition to a strict **Feature-Driven (Vertical Slice) Architecture**.

### Ideal Folder Structure
```text
src/
  ├── app/                  # Next.js App Router (Routing, Layouts, Pages ONLY)
  ├── features/             # Feature modules (Domain bounded contexts)
  │   ├── courses/          
  │   │   ├── api/          # React Query hooks & fetch wrappers (e.g., useCourses, courses.api.ts)
  │   │   ├── components/   # Course-specific UI (e.g., CourseCard, CourseList)
  │   │   ├── hooks/        # Course-specific business logic (non-fetching)
  │   │   ├── store/        # Local state (Zustand) for this feature (if needed)
  │   │   └── types/        # Feature-specific TS interfaces and DTOs
  │   ├── editor/           # E.g., SCORM Editor logic
  │   ├── billing/          
  │   └── ...
  ├── components/           # ONLY Shared/Global UI
  │   ├── ui/               # Base primitives (shadcn/ui buttons, inputs, etc.)
  │   ├── layouts/          # Global structural components (Sidebar, TopNav)
  │   └── common/           # Cross-feature shared components
  ├── lib/                  # Third-party configurations (api-client, firebase, utils)
  ├── hooks/                # ONLY Global generic hooks (useMobile, useLocalStorage)
  ├── store/                # ONLY Global App State (Session, Theme)
  ├── types/                # Global generic types
  └── utils/                # Pure, generic helper functions
```

### Component Hierarchy
- **Shared UI (`src/components/ui`):** Dumb, stateless components.
- **Feature Components (`src/features/*/components`):** Smart components connected to feature-specific React Query hooks or local state.
- **Pages (`src/app`):** Server Components that compose Feature Components.

### State Management Strategy
- **Server State (API Data):** Exclusively `@tanstack/react-query`.
- **Client State (Global):** `Zustand` (Recommended for lightweight, performant global state over React Context).
- **Client State (Local):** standard `useState` / `useReducer`.

### API & Data Layer Separation
- **Separation of Concerns:** Raw fetch calls (`courses.api.ts`) and their React Query wrappers (`use-courses.ts`) must be co-located inside their respective feature folders (`src/features/[feature]/api/`).

## 3. Performance & Optimization Plan

> [!TIP]
> Addressing these bottlenecks will drastically improve Core Web Vitals and TTI (Time to Interactive).

- **Rendering Boundaries (SSR vs. CSR):**
  - Push `"use client"` directives as far down the component tree as possible (leaf components).
  - Ensure layout files and main page wrappers remain Server Components.
- **Code Splitting & Lazy Loading:**
  - Use `next/dynamic` to lazy-load heavy dependencies. High-priority candidates based on `package.json`:
    - `@tinymce/tinymce-react`
    - `recharts`
    - `@dnd-kit` drag-and-drop contexts.
- **Data Caching Strategy:**
  - Leverage React Query's `staleTime` and `gcTime` to prevent unnecessary refetching.
  - Implement Next.js 15 native caching (`unstable_cache` or standard fetch cache) for public, non-user-specific data.

## 4. Standardization Plan

- **Naming Conventions:**
  - **Files/Folders:** `kebab-case` (e.g., `course-list.tsx`, `use-billing.ts`).
  - **Components:** `PascalCase` (e.g., `CourseList`).
  - **Hooks:** `useCamelCase` (e.g., `useCourses`).
- **Export Rules:** 
  - Use **Named Exports** for all functions, components, and hooks to enable better tree-shaking and refactoring. 
  - Use **Default Exports ONLY** for Next.js routing files (`page.tsx`, `layout.tsx`).
- **Imports:** Enforce absolute imports (`@/features/...`) over relative paths.
- **Reusability Strategy:** A component should only live in `src/components` if it is used across *two or more* distinct features. Otherwise, it belongs in a feature's `components` folder.

## 5. Risk Identification

> [!CAUTION]
> The following areas carry significant risk of introducing regressions during refactoring.

- **Breaking Imports:** Moving 34+ hooks and dozens of API files will break imports across the entire `src/app` directory. This requires systematic, feature-by-feature migration.
- **Editor Complexity:** The `editor` and `scorm-editor` features likely have complex, interconnected state. Refactoring these modules too early could disrupt core functionality.
- **Circular Dependencies:** Moving components to feature folders might reveal hidden circular dependencies if features were improperly isolated.

## 6. Execution Roadmap

To ensure zero downtime and safe migration, execution will be phased:

### Phase 1: Foundation & Safe Refactors (Low Risk)
- [ ] Audit and move all generic hooks from `src/hooks` to `src/hooks/global`.
- [ ] Ensure all generic UI elements strictly reside in `src/components/ui`.
- [ ] Create the baseline folder structure for `src/features/`.

### Phase 2: API & State Restructuring (Medium Risk)
- [ ] Feature-by-feature, migrate raw fetch wrappers from `src/store/feature/api/*` into `src/features/[feature]/api/`.
- [ ] Move corresponding React Query hooks from `src/hooks/use-*.ts` to `src/features/[feature]/api/`.
- [ ] Fix broken imports project-wide.

### Phase 3: Component Reallocation (Medium-High Risk)
- [ ] Move feature-specific components from `src/components/` into `src/features/[feature]/components/`.
- [ ] Audit component responsibilities to ensure they adhere to the new bounded contexts.

### Phase 4: Performance Improvements & Cleanup (High Value)
- [ ] Audit `"use client"` placements across layout and page files; push down to leaf nodes.
- [ ] Implement `next/dynamic` for heavy client-side libraries (Charts, TinyMCE, DND).
- [ ] Delete legacy folders (e.g., `src/store/feature`).

---

## User Review Required
Please review the proposed architecture and execution phases. Let me know if you would like to adjust the priorities, target folder structure, or proceed directly to Phase 1.
