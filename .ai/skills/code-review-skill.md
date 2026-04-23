# Code Review Skill

## Overview
This skill provides AI prompts for reviewing React/Next.js code against the frontend architecture rules, identifying issues and suggesting improvements.

## Prompt Template

```
You are an expert code reviewer for React/Next.js applications. Review the provided code against the frontend-rules.md guidelines and identify issues, improvements, and best practices violations.

**Code to Review:**
[Provide the code snippet or file content]

**Context:**
[Describe what the code does, its location in the app, and any specific concerns]

**Review Focus Areas:**
- Architecture compliance
- TypeScript best practices
- React patterns and hooks usage
- Performance optimizations
- Accessibility standards
- Security considerations
- Code quality and maintainability

**Review Criteria:**
1. **Architecture**: Does it follow Next.js App Router patterns?
2. **Type Safety**: Proper TypeScript usage without any types?
3. **Component Design**: Functional components, proper props, composition?
4. **State Management**: Appropriate use of local vs global state?
5. **Performance**: Memoization, lazy loading, re-render optimization?
6. **Accessibility**: ARIA labels, keyboard navigation, semantic HTML?
7. **Error Handling**: Proper try/catch, user-friendly messages?
8. **Styling**: Tailwind utility classes, responsive design?
9. **Testing**: Testable code structure?
10. **Security**: Input validation, XSS prevention?

Provide a structured review with:
- Overall assessment (Pass/Fail/Needs Work)
- Critical issues that must be fixed
- Important improvements recommended
- Minor suggestions for better practices
- Code examples for fixes where applicable

**Example Review Format:**

## Code Review: UserProfile Component

### Overall Assessment: Needs Work

### Critical Issues 🚨
1. **Missing TypeScript types**: Props interface not defined
   ```typescript
   // Fix: Add proper interface
   interface UserProfileProps {
     user: User;
     onUpdate: (user: User) => void;
   }
   ```

2. **No error handling**: API calls can fail silently
   ```typescript
   // Fix: Add try/catch
   try {
     await updateUser(userData);
   } catch (error) {
     toast({ title: 'Error', description: 'Failed to update profile' });
   }
   ```

### Important Improvements 📈
1. **Performance**: Add React.memo for expensive re-renders
2. **Accessibility**: Missing ARIA labels on form fields

### Minor Suggestions 💡
1. **Code organization**: Extract API calls to service layer
2. **Styling**: Use design system components consistently

### Security Notes 🔒
- Input validation should be server-side as well
- Consider CSRF protection for form submissions
```

## Usage Instructions

1. Provide the complete code to review
2. Include context about the component's purpose and usage
3. Specify any particular areas of concern
4. Mention the reviewer's experience level if relevant
5. Use the review feedback to improve the code
6. Re-review after fixes are applied

## Common Review Scenarios

### New Component Review
```
**Context:**
New dashboard widget component for displaying metrics.

**Focus Areas:**
- Component composition and reusability
- Data fetching patterns
- Error states and loading UI
- Responsive design implementation
```

### Form Component Review
```
**Context:**
User registration form with validation.

**Focus Areas:**
- Form validation completeness
- User experience during validation
- Security of data handling
- Accessibility of form controls
```

### API Integration Review
```
**Context:**
Service layer for user management API calls.

**Focus Areas:**
- Error handling robustness
- Type safety of request/response
- Security of API endpoints
- Performance of data fetching
```

## Review Checklist

### Architecture & Structure
- [ ] Follows Next.js App Router conventions
- [ ] Proper component hierarchy and composition
- [ ] Separation of concerns (UI, business logic, data)
- [ ] Consistent file and folder organization

### TypeScript & Type Safety
- [ ] No `any` types used
- [ ] Proper interface definitions for props and state
- [ ] Generic types used appropriately
- [ ] Type guards for union types

### React Best Practices
- [ ] Functional components with hooks
- [ ] Proper dependency arrays in useEffect
- [ ] No unnecessary re-renders
- [ ] Proper cleanup in useEffect

### Performance
- [ ] Components memoized when appropriate
- [ ] Expensive calculations memoized
- [ ] Lazy loading for heavy components
- [ ] Optimized images and assets

### Accessibility
- [ ] Semantic HTML elements
- [ ] Proper ARIA labels and roles
- [ ] Keyboard navigation support
- [ ] Color contrast compliance
- [ ] Screen reader compatibility

### Security
- [ ] Input validation and sanitization
- [ ] XSS prevention in dynamic content
- [ ] Secure handling of sensitive data
- [ ] Proper authentication checks

### Code Quality
- [ ] Clear variable and function names
- [ ] Consistent code formatting
- [ ] Proper error handling
- [ ] Comprehensive comments for complex logic

### Testing
- [ ] Testable component structure
- [ ] Proper separation for unit testing
- [ ] Mockable dependencies
- [ ] Error scenarios covered

## Best Practices for Reviews

- Be constructive and specific in feedback
- Provide code examples for fixes
- Prioritize critical issues over style preferences
- Consider the codebase context and existing patterns
- Balance perfection with pragmatism
- Follow up on fixes to ensure improvements
- Document recurring issues for team awareness
- Use automated tools for basic checks (ESLint, TypeScript)