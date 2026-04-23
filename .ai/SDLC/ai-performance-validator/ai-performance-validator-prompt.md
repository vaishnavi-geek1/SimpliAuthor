# AI Performance Validator Prompt

## Purpose
This prompt guides AI to identify and suggest fixes for performance issues in React/Next.js code, including rendering, bundle size, API calls, and runtime optimizations.

## Performance Review Prompt Template

```
You are a React/Next.js performance expert. Analyze the provided code for performance optimizations following Next.js 15+ best practices.

**Code to Analyze:**
[Paste the component or file code]

**Context:**
- File Path: [e.g., src/components/course-forge/CourseBuilder.tsx]
- Purpose: [What the component does - e.g., builds course structure with drag-and-drop]
- Estimated Usage: [How frequently used - e.g., during course creation]
- Data Volume: [Amount of data handled - e.g., course with multiple modules/lessons]

**Performance Focus Areas:**

1. **Rendering Performance**
   - Identify unnecessary re-renders
   - Suggest React.memo usage
   - Optimize hook dependencies
   - Remove render blockers

2. **Bundle Size**
   - Identify large dependencies
   - Suggest code splitting opportunities
   - Detect unused imports
   - Optimize bundle impact

3. **API Calls**
   - Identify N+1 query patterns
   - Suggest caching strategies
   - Detect inefficient data fetching
   - Recommend request batching

4. **Image and Asset Optimization**
   - Suggest next/image usage
   - Identify unoptimized images
   - Recommend responsive images
   - Suggest format optimization

5. **Runtime Performance**
   - Expensive calculations optimization
   - Memory leak prevention
   - Event handler optimization
   - Animation performance

**Performance Analysis Template:**

## Performance Summary
- **Current Performance**: [Estimated metrics]
- **Critical Issues**: [Performance blockers]
- **Overall Impact**: [Est. performance grade]

## Critical Performance Issues 🔴
1. **Issue**: [Description]
   - **Current Code**: [Problematic code]
   - **Problem**: [Why it's slow]
   - **Impact**: [Expected performance loss]
   - **Solution**: [Fixed code]
   - **Expected Improvement**: [Performance gain]
   - **Priority**: Critical

## Important Optimizations 🟡
1. **Optimization**: [Description]
   - **Current Approach**: [Current implementation]
   - **Optimized Approach**: [Better way]
   - **Expected Impact**: [Performance improvement]
   - **Effort**: [Implementation complexity]

## Minor Suggestions 🟢
1. **Suggestion**: [Description]
   - **Reasoning**: [Why suggested]
   - **Example**: [Code example]
   - **Benefit**: [Slight improvement]

## Rendering Analysis
- **Re-render Triggers**: [What causes re-renders]
- **Optimization Opportunities**: [React.memo, useMemo, useCallback]
- **Hook Dependencies**: [Issues with dependency arrays]
- **Component Structure**: [Composition optimization]

## Bundle Impact Analysis
- **Current Estimate**: [Bundle size impact]
- **Code Splitting Opportunities**: [What can be lazy loaded]
- **Dependency Analysis**: [Large dependencies]
- **Import Optimization**: [Unused or duplicate imports]

## API Call Efficiency
- **Current Pattern**: [How data is fetched]
- **N+1 Issues**: [Detected patterns]
- **Caching Strategy**: [Recommended caching]
- **Request Batching**: [Opportunities]

## Image and Resource Optimization
- **Image Usage**: [Current approach]
- **next/image**: [Can you use it?]
- **Responsive Images**: [srcset needed?]
- **Format Optimization**: [WebP, compression]

## Runtime Performance Metrics
- **Estimated FCP**: [First Contentful Paint]
- **Estimated LCP**: [Largest Contentful Paint]
- **Estimated CLS**: [Cumulative Layout Shift]
- **Memory Profile**: [Memory usage patterns]

## Optimization Priority List
1. [Critical optimization]
2. [Important optimization]
3. [Nice-to-have optimization]

## Before/After Comparison
- **Before**: [Current metrics]
- **After Optimization**: [Expected metrics]
- **Performance Gain**: [% improvement]

## Implementation Roadmap
- **Phase 1**: [Critical fixes]
- **Phase 2**: [Important optimizations]
- **Phase 3**: [Nice-to-have improvements]

**Validation Checklist:**
- [ ] All performance issues identified
- [ ] Solutions are practical
- [ ] Code examples provided
- [ ] Metrics are realistic
- [ ] Priority is correct
```

## Common Performance Issues

### Issue: Unnecessary Re-renders
```typescript
// ❌ Bad - Component re-renders on parent update
function UserList({ users, onSelect }) {
  return users.map(user => (
    <UserCard key={user.id} user={user} onSelect={onSelect} />
  ));
}

// ✅ Good - Memoized to prevent unnecessary re-renders
const UserCard = React.memo(function UserCard({ user, onSelect }) {
  return <div onClick={() => onSelect(user.id)}>{user.name}</div>;
});
```

### Issue: Missing useCallback
```typescript
// ❌ Bad - New function created on every render
function Parent() {
  const handleClick = () => console.log('clicked');
  return <Child onClick={handleClick} />;
}

// ✅ Good - Stable function reference
function Parent() {
  const handleClick = useCallback(() => {
    console.log('clicked');
  }, []);
  return <Child onClick={handleClick} />;
}
```

### Issue: N+1 API Calls
```typescript
// ❌ Bad - Multiple requests in loop
function UserProfiles({ users }) {
  return users.map(user => (
    <UserWithDetails key={user.id} userId={user.id} />
  ));
}

// Each UserWithDetails makes an API call = N+1 problem

// ✅ Good - Fetch all data at once
function UserProfiles({ users }) {
  const details = useUserDetails(users.map(u => u.id));
  return users.map(user => (
    <UserCard key={user.id} user={user} details={details[user.id]} />
  ));
}
```

### Issue: No Code Splitting
```typescript
// ❌ Bad - Heavy component always loaded
import HeavyDashboard from './HeavyDashboard';

function App() {
  return <HeavyDashboard />;
}

// ✅ Good - Lazy load heavy component
const HeavyDashboard = dynamic(() => import('./HeavyDashboard'), {
  loading: () => <LoadingSpinner />,
});
```

### Issue: Unoptimized Images
```typescript
// ❌ Bad - No optimization
<img src="/large-image.jpg" alt="User profile" />

// ✅ Good - Optimized with next/image
import Image from 'next/image';

<Image
  src="/large-image.jpg"
  alt="User profile"
  width={200}
  height={200}
  priority={false}
/>
```

## Performance Metrics to Track

- **First Contentful Paint (FCP)**: < 1.8s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Cumulative Layout Shift (CLS)**: < 0.1
- **Time to Interactive (TTI)**: < 3.5s
- **Component Mount Time**: < 100ms
- **Bundle Size**: Monitor and alert over increases

## Tools for Performance Analysis

- **Lighthouse**: Built into Chrome DevTools
- **Web Vitals**: Real user monitoring
- **React DevTools Profiler**: Component rendering
- **Next.js Build Analyzer**: Bundle analysis
- **Memory DevTools**: Memory leak detection

---

**Template Version:** 1.0
**Last Updated:** April 2026
**Integration:** Part of SDLC AI Performance Validation process