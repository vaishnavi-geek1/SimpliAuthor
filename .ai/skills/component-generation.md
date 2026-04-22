# Component Generation Skill

## Overview
This skill provides AI prompts for generating React components following the frontend architecture rules. Use this when creating new components or refactoring existing ones, particularly for course creation features like lessons, modules, and interactive elements.

## Prompt Template

```
You are an expert React/Next.js developer specializing in educational platforms. Generate a React component for the Course Forge application based on the following requirements:

**Component Requirements:**
[Describe the component's purpose, props, behavior, and styling needs - e.g., lesson viewer, course builder, module editor]

**Technical Context:**
- Next.js 15 with App Router
- TypeScript with strict typing
- Tailwind CSS for styling
- Radix UI primitives available
- React Query for data fetching
- DnD Kit for drag-and-drop functionality
- TinyMCE for rich text editing
- Follow frontend-rules.md guidelines

**Component Structure:**
- Use functional component with hooks
- Proper TypeScript interfaces
- Accessibility considerations (WCAG 2.1 AA)
- Responsive design for course content
- Error boundaries if needed
- Support for course-specific features like SCORM, templates

**Integration Points:**
[List any API calls using hooks like useCourses, useLessons, state management, or parent component interactions]

Generate the complete component code with:
1. TypeScript interfaces
2. Component implementation
3. Proper imports from project structure
4. Comments for complex logic
5. Accessibility attributes
6. Responsive classes
7. Integration with course data models

**Example Output Format:**
```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLessons } from '@/hooks/use-lessons';

interface LessonViewerProps {
  lessonId: string;
  courseId: string;
  onComplete: () => void;
}

export function LessonViewer({ lessonId, courseId, onComplete }: LessonViewerProps) {
  const { data: lesson, isLoading } = useLessons(courseId);

  const handleClick = async () => {
    setIsLoading(true);
    try {
      await onAction();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <Button onClick={handleClick} disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Action'}
      </Button>
    </div>
  );
}
```

**Validation Checklist:**
- [ ] TypeScript strict compliance
- [ ] Proper component composition
- [ ] Accessibility (ARIA labels, keyboard navigation)
- [ ] Responsive design (mobile-first)
- [ ] Error handling
- [ ] Performance optimizations (memoization if needed)
- [ ] Consistent with design system
```

## Usage Instructions

1. Fill in the component requirements section with specific details
2. Specify any special behaviors or edge cases
3. Include styling requirements (colors, layout, animations)
4. Mention any data dependencies or API integrations
5. Review generated code against frontend-rules.md
6. Test the component in the application context

## Common Patterns

### Data Display Component
```
**Component Requirements:**
Create a card component to display employee information with avatar, name, role, and action buttons.

**Props:**
- employee: Employee object
- onEdit: (id: string) => void
- onDelete: (id: string) => void
- showActions: boolean
```

### Form Component
```
**Component Requirements:**
Create a form for editing user profile with validation and submission handling.

**Props:**
- user: User | null
- onSubmit: (data: UserFormData) => Promise<void>
- isLoading: boolean
```

### Interactive Component
```
**Component Requirements:**
Create a data table with sorting, filtering, and pagination.

**Props:**
- data: T[]
- columns: ColumnConfig[]
- onSort: (column: string, direction: 'asc' | 'desc') => void
- loading: boolean
```

## Best Practices

- Always include proper TypeScript types
- Use semantic HTML elements
- Implement loading and error states
- Follow mobile-first responsive design
- Use the design system components (Button, Input, etc.)
- Include proper ARIA labels for screen readers
- Optimize re-renders with React.memo when appropriate
- Handle edge cases and error scenarios