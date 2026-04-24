# Frontend Architecture Rules

You are working on a production-grade Next.js application.

Follow these rules strictly:

## Architecture Rules
- Follow feature-based folder structure (NOT random component dumping)
- Separate UI, business logic, and data fetching
- No tight coupling between components

## Component Rules
- Prefer server components unless client is required
- Minimize use of useEffect
- Avoid unnecessary re-renders
- Use memoization only when needed

## Data Fetching Rules
- Use proper caching strategy
- Avoid duplicate API calls
- No waterfall fetching

## Performance Rules
- Optimize bundle size
- Use dynamic imports where needed
- Avoid large dependencies

## Code Quality Rules
- Follow consistent naming conventions
- Avoid inline complex logic in JSX
- Keep components small and reusable

## Safety Rules
- DO NOT refactor entire code blindly
- DO NOT break existing functionality
- Always follow the approved plan before making changes

## Execution Rules
- Before implementing any change:
  1. Check if it aligns with the approved architecture plan
  2. Explain what will change
  3. Then implement

## Goal
Ensure all changes follow a scalable, maintainable, and high-performance architecture.

---

## Core Principles
- **Type Safety First**: Strict TypeScript usage with no `any` types
- **Component Composition**: Functional components with hooks over class components
- **Server-Side Rendering**: Leverage Next.js App Router for optimal performance
- **Accessibility**: WCAG 2.1 AA compliance for all user interfaces
- **Performance**: Lazy loading, code splitting, and optimized re-renders

## Technology Stack
- **Framework**: Next.js 15+ with App Router
- **Language**: TypeScript 5+ (strict mode)
- **Styling**: Tailwind CSS 3.4+ with custom design system
- **UI Library**: Radix UI primitives for accessibility
- **Forms**: React Hook Form + Zod validation
- **State**: Context API for global state, local state for components
- **API**: Custom ApiClient class with automatic auth headers

## Project Structure
```text
src/
  ├── app/                  # Next.js App Router (Routing, Layouts, Pages ONLY)
  ├── features/             # Feature modules (Domain bounded contexts)
  │   ├── [feature-name]/   # E.g., courses, editor, billing
  │   │   ├── api/          # React Query hooks & fetch wrappers
  │   │   ├── components/   # Feature-specific UI
  │   │   ├── hooks/        # Feature-specific business logic (non-fetching)
  │   │   ├── store/        # Local state (Zustand) for this feature
  │   │   └── types/        # Feature-specific interfaces and DTOs
  ├── components/           # ONLY Shared/Global UI
  │   ├── ui/               # Base primitives (shadcn/ui buttons, inputs, etc.)
  │   ├── layouts/          # Global structural components (Sidebar, TopNav)
  │   └── common/           # Cross-feature shared components
  ├── hooks/                # ONLY Global generic hooks (useMobile, etc.)
  ├── store/                # ONLY Global App State (Session, Theme)
  ├── lib/                  # Third-party configs and utilities
  ├── types/                # Global generic types
  ├── assets/               # Static assets like images
  ├── svg/                  # SVG components and icons
  └── utils/                # Pure, generic helper functions
.ai/                        # AI-assisted development files
```

## Component Architecture

### 1. Component Patterns
- Use functional components with hooks
- Prefer named exports over default exports
- Use 'use client' directive only when necessary (client-side interactivity)
- Server components by default for better performance

### 2. Props and Types
```typescript
interface ComponentProps {
  title: string;
  onAction: (id: string) => void;
  variant?: 'primary' | 'secondary';
}

export function MyComponent({ title, onAction, variant = 'primary' }: ComponentProps) {
  // Implementation
}
```

### 3. State Management
- Use `useState` for local component state
- Use `useReducer` for complex local state
- Use Context API for global app state
- Avoid prop drilling with excessive context nesting

### 4. Effects and Lifecycle
- Use `useEffect` sparingly and with proper dependencies
- Clean up subscriptions in `useEffect` return function
- Prefer `useMemo` and `useCallback` for expensive computations

## Form Handling

### 1. Schema-First Approach
```typescript
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
});

type FormData = z.infer<typeof schema>;

export function MyForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Form implementation
}
```

### 2. Form Components
- Use controlled components with React Hook Form
- Implement proper error states and validation messages
- Support keyboard navigation and screen readers

## API Integration

### 1. Hook-Based API Pattern
```typescript
// hooks/use-users.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function useUsers(params?: UserFilters) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => apiClient.get('/api/users', { params }),
  });
}

export function useCreateUser() {
  return useMutation({
    mutationFn: (data: CreateUserData) => apiClient.post('/api/users', data),
  });
}
```

### 2. Error Handling
- Use try/catch blocks for API calls
- Display user-friendly error messages via toast notifications
- Log errors for debugging (avoid exposing sensitive data)

### 3. Loading States
- Show loading indicators during API calls
- Disable form submissions during loading
- Use skeleton loaders for better UX

## Styling Guidelines

### 1. Tailwind CSS
- Use utility classes for styling
- Create custom component variants with CVA
- Follow mobile-first responsive design
- Use CSS variables for theme colors

### 2. Component Styling
```typescript
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
      },
      size: {
        sm: 'h-9 px-3',
        md: 'h-10 px-4',
        lg: 'h-11 px-8',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
```

## Performance Optimization

### 1. Code Splitting
- Use dynamic imports for large components
- Implement route-based code splitting with Next.js
- Lazy load images and heavy libraries

### 2. Memoization
- Use `React.memo` for expensive components
- Memoize expensive calculations with `useMemo`
- Stable references with `useCallback`

### 3. Bundle Analysis
- Monitor bundle size with Next.js build analyzer
- Optimize imports and tree shaking
- Use CDN for static assets

## Testing Strategy

### 1. Unit Tests
- Test components with React Testing Library
- Mock API calls and external dependencies
- Test user interactions and edge cases

### 2. Integration Tests
- Test component integration with services
- Verify form submissions and API calls
- Test routing and navigation

### 3. E2E Tests
- Use Playwright for critical user journeys
- Test authentication flows
- Verify responsive design across devices

## Security Considerations

### 1. Input Validation
- Validate all user inputs on client and server
- Sanitize data before rendering
- Use Content Security Policy headers

### 2. Authentication
- Store tokens securely in httpOnly cookies
- Implement proper logout and token refresh
- Protect sensitive routes with middleware

### 3. Data Protection
- Avoid logging sensitive information
- Implement proper error boundaries
- Use HTTPS for all communications

## Code Quality

### 1. Linting and Formatting
- Use ESLint with Next.js configuration
- Enforce Prettier for consistent formatting
- Run linting in CI/CD pipeline

### 2. TypeScript Configuration
- Strict type checking enabled
- No implicit any types
- Proper interface definitions

### 3. Commit Standards
- Use conventional commit messages
- Include issue references
- Write clear, descriptive commit messages

## Deployment and CI/CD

### 1. Build Process
- Automated builds on push to main branch
- Type checking and linting in CI
- Bundle size monitoring

### 2. Environment Management
- Separate environments (dev, staging, prod)
- Environment-specific configuration
- Secure secret management

### 3. Monitoring
- Error tracking with Sentry
- Performance monitoring
- User analytics integration

## AI Integration Guidelines

### 1. Runtime AI (Genkit)
- Use Genkit flows for intelligent features
- Implement proper error handling for AI calls
- Cache AI responses when appropriate

### 2. Development AI (.ai folder)
- Follow AI-assisted development workflows
- Use skills for code generation
- Validate AI-generated code against these rules

This document should be updated as the project evolves and new patterns emerge.