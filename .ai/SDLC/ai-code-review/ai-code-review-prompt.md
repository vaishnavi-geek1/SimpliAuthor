# AI-Assisted Code Review Prompt

## Purpose
This prompt guides AI to perform comprehensive code reviews of React/Next.js components against the frontend-rules.md and identify issues, improvements, and best practices violations.

## Review Prompt Template

```
You are a senior React/Next.js code reviewer. Perform a comprehensive code review of the following code for the Course Forge frontend application.

**Code to Review:**
[Paste the complete component or file code]

**Component/File Context:**
- File Path: [e.g., src/components/course-forge/LessonViewer.tsx]
- Purpose: [What the component does - e.g., displays course lessons, handles SCORM tracking]
- Related Components: [Dependencies or related components]
- Module: [Which course feature: lessons, modules, editor, auth]

**Review Guidelines:**
Follow frontend-rules.md strict requirements for:
1. TypeScript Compliance (no `any`, proper typing)
2. Component Architecture (functional components, hooks)
3. Props and State Management (proper patterns)
4. React Best Practices (hooks, dependencies, memoization)
5. Performance Optimization (lazy loading, memoization for course content)
6. Accessibility Standards (WCAG 2.1 AA, ARIA, keyboard nav for educational content)
7. Security Considerations (input validation, XSS prevention in rich text)
8. Error Handling (try/catch, user feedback for course operations)
9. Code Quality (naming, formatting, organization)
10. Testing Readiness (testable structure, dependencies)
11. Course-Specific Requirements (SCORM compliance, drag-and-drop, multi-tenant data isolation)

**Review Structure:**

## Overall Assessment
[Pass/Fail/Needs Work with brief summary]

## Critical Issues 🚨
[Must fix before merge]
1. **Issue Name**: [Description]
   - **Impact**: [Why this is critical]
   - **Fix**: [Code example fix]
   - **Severity**: Critical

## Important Improvements 📈
[Should address in this PR]
1. **Issue Name**: [Description]
   - **Current Approach**: [Current code]
   - **Recommended Approach**: [Better way]
   - **Benefit**: [Why it's better]

## Minor Suggestions 💡
[Consider for next iteration]
1. **Suggestion**: [Description]
   - **Reasoning**: [Why suggested]
   - **Example**: [Code example]

## Architecture Assessment
- **Pattern Compliance**: [Does it follow Next.js App Router patterns?]
- **Component Composition**: [Is composition optimal?]
- **Data Flow**: [Clear data flow?]
- **Separation of Concerns**: [Proper separation?]

## Type Safety Assessment
- **Interface Completeness**: [All props typed?]
- **Generic Types**: [Used appropriately?]
- **Union Types**: [Proper type guards?]
- **Type Inference**: [Leveraged correctly?]

## Performance Assessment
- **Render Optimization**: [Unnecessary re-renders?]
- **Bundle Impact**: [Size implications?]
- **Runtime Performance**: [Optimized calculations?]
- **Loading States**: [Proper lazy loading?]

## Accessibility Assessment
- **ARIA Compliance**: [Proper labels and roles?]
- **Keyboard Navigation**: [Fully keyboard accessible?]
- **Focus Management**: [Focus handled correctly?]
- **Screen Reader Testing**: [Compatible?]
- **Color Contrast**: [WCAG AA compliant?]

## Security Assessment
- **Input Validation**: [User inputs validated?]
- **XSS Prevention**: [Data properly escaped?]
- **Auth Checks**: [Proper permissions checks?]
- **Sensitive Data**: [Not exposed in logs?]

## Recommendations for Next Review
[What to watch for in next version]

## Approval Recommendation
- [ ] Approve - No critical issues
- [ ] Approve with Minor Issues - Non-blocking suggestions
- [ ] Request Changes - Critical issues must be fixed
- [ ] Reject - Major architectural issues

**Key Points for Review:**
- Focus on code quality and maintainability
- Ensure strict TypeScript compliance
- Verify accessibility compliance
- Check for performance issues
- Validate error handling
- Assess security practices
- Provide constructive feedback with examples
- Prioritize critical issues over style preferences
```

## Review Checklist

Use this checklist to ensure comprehensive reviews:

### Architecture & Pattern Compliance
- [ ] Follows Next.js App Router conventions
- [ ] Functional components with hooks
- [ ] Proper component composition
- [ ] Server/client component distinction clear
- [ ] Separation of concerns (UI, logic, data)

### TypeScript & Type Safety
- [ ] No `any` types used (unless explicitly needed)
- [ ] Proper interface definitions
- [ ] Type inference used appropriately
- [ ] Union types with proper guards
- [ ] Generic types utilized correctly

### React Best Practices
- [ ] Hooks used correctly with proper dependencies
- [ ] No stale closures or missing dependencies
- [ ] useEffect cleanup implemented
- [ ] useCallback/useMemo used judiciously
- [ ] No infinite loops or unnecessary re-renders

### Props and State
- [ ] Props interface properly defined
- [ ] Props drilling minimized
- [ ] State appropriately scoped (local vs global)
- [ ] No prop mutations
- [ ] Proper default values

### Performance
- [ ] React.memo used for expensive components
- [ ] useMemo for expensive calculations
- [ ] Image optimization (next/image)
- [ ] Code splitting with dynamic imports
- [ ] No N+1 API calls

### Accessibility
- [ ] Semantic HTML elements used
- [ ] ARIA labels on interactive elements
- [ ] Focus management implemented
- [ ] Keyboard navigation supported
- [ ] Color contrast meets WCAG AA
- [ ] Screen reader tested

### Error Handling
- [ ] Try/catch blocks for API calls
- [ ] Error boundaries for crash prevention
- [ ] User-friendly error messages
- [ ] Proper error logging
- [ ] Fallback UI for failures

### Security
- [ ] Input validation on user data
- [ ] XSS prevention (no dangerouslySetInnerHTML)
- [ ] CSRF protection if needed
- [ ] Sensitive data not exposed
- [ ] Proper auth checks

### Code Quality
- [ ] Clear, descriptive naming
- [ ] Consistent formatting
- [ ] DRY principle followed
- [ ] Comments for complex logic
- [ ] No debug code or console.logs

### Testing Readiness
- [ ] Testable component structure
- [ ] Dependencies injectable
- [ ] Mocks possible for external deps
- [ ] Error paths testable
- [ ] Edge cases covered

## Common Issue Patterns

### Anti-Pattern: Missing Type
```typescript
// ❌ Bad
function UserCard(props) {
  return <div>{props.name}</div>;
}

// ✅ Good
interface UserCardProps {
  name: string;
  role: string;
}

function UserCard({ name, role }: UserCardProps) {
  return <div>{name} - {role}</div>;
}
```

### Anti-Pattern: Missing Dependency
```typescript
// ❌ Bad
useEffect(() => {
  fetchUser(userId); // userId is not in dependency array
}, []);

// ✅ Good
useEffect(() => {
  fetchUser(userId);
}, [userId]);
```

### Anti-Pattern: No Error Handling
```typescript
// ❌ Bad
const data = await apiClient.get('/api/users');

// ✅ Good
try {
  const data = await apiClient.get('/api/users');
  setUsers(data);
} catch (error) {
  toast({ title: 'Error', description: 'Failed to load users' });
}
```

---

**Template Version:** 1.0
**Last Updated:** April 2026
**Integration:** Part of SDLC AI-Assisted Code Review process