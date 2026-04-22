# UI Optimization Skill

## Overview
This skill provides AI prompts for optimizing user interfaces for performance, accessibility, and user experience, following the frontend performance and accessibility guidelines.

## Prompt Template

```
You are an expert in UI/UX optimization. Optimize the provided component or interface based on the following requirements:

**Optimization Requirements:**
[Describe the current UI issues and desired improvements]

**Technical Context:**
- Next.js performance optimizations
- React rendering optimizations
- Tailwind CSS responsive design
- Radix UI accessibility primitives
- Follow frontend-rules.md performance guidelines

**Current Implementation:**
[Paste or describe the current component code]

**Optimization Goals:**
[List specific performance, accessibility, or UX improvements needed]

**Target Devices/Browsers:**
[Specify responsive breakpoints, browser support, device capabilities]

Generate the optimized code with:
1. Performance optimizations (memoization, lazy loading)
2. Accessibility improvements (ARIA labels, keyboard navigation)
3. Responsive design enhancements
4. Loading states and error boundaries
5. Bundle size optimizations
6. SEO improvements for Next.js

**Example Output Format:**
```typescript
import { memo, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';

// Lazy load heavy components
const HeavyChart = dynamic(() => import('@/components/charts/HeavyChart'), {
  loading: () => <div className="h-64 bg-gray-100 animate-pulse" />,
});

interface OptimizedComponentProps {
  data: DataItem[];
  onItemClick: (item: DataItem) => void;
  loading?: boolean;
}

export const OptimizedComponent = memo<OptimizedComponentProps>(({
  data,
  onItemClick,
  loading = false
}) => {
  // Memoize expensive calculations
  const processedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      displayValue: expensiveCalculation(item.value),
    }));
  }, [data]);

  // Stable callback reference
  const handleItemClick = useCallback((item: DataItem) => {
    onItemClick(item);
  }, [onItemClick]);

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Accessible heading hierarchy */}
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      {/* Responsive grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {processedData.map((item) => (
          <article
            key={item.id}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            role="article"
            aria-labelledby={`item-${item.id}-title`}
          >
            <h2 id={`item-${item.id}-title`} className="text-xl font-semibold mb-2">
              {item.title}
            </h2>
            <p className="text-gray-600 mb-4">{item.description}</p>
            <Button
              onClick={() => handleItemClick(item)}
              aria-describedby={`item-${item.id}-title`}
            >
              View Details
            </Button>
          </article>
        ))}
      </div>

      {/* Lazy loaded component */}
      <div className="mt-8">
        <HeavyChart data={processedData} />
      </div>
    </div>
  );
});

OptimizedComponent.displayName = 'OptimizedComponent';

// Skeleton loader for better perceived performance
function SkeletonLoader() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="h-8 bg-gray-200 rounded mb-6 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-md p-6">
            <div className="h-6 bg-gray-200 rounded mb-2 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded mb-4 animate-pulse" />
            <div className="h-10 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Validation Checklist:**
- [ ] Performance optimizations applied (memo, lazy loading)
- [ ] Accessibility compliance (WCAG 2.1 AA)
- [ ] Responsive design (mobile-first)
- [ ] Loading states implemented
- [ ] Bundle size considerations
- [ ] SEO optimizations
- [ ] Error boundaries added
```

## Usage Instructions

1. Provide the current component code that needs optimization
2. Specify the performance issues or UX problems
3. Define target performance metrics (load time, bundle size)
4. Mention accessibility requirements
5. Include device/browser support needs
6. Review optimized code for correctness
7. Test performance improvements

## Common Patterns

### List Virtualization
```
**Optimization Requirements:**
Optimize a long list of items that causes performance issues on scroll.

**Current Issues:**
- Large dataset (1000+ items)
- Slow rendering and scrolling
- Memory usage problems

**Goals:**
- Virtual scrolling for 60fps performance
- Memory efficient rendering
- Maintain accessibility
```

### Image Optimization
```
**Optimization Requirements:**
Optimize image loading and display in a gallery component.

**Current Issues:**
- Large image files causing slow loads
- No lazy loading
- Poor mobile performance

**Goals:**
- Next.js Image component usage
- Lazy loading and blur placeholders
- Responsive image sizes
- WebP format support
```

### Form Performance
```
**Optimization Requirements:**
Optimize a complex form with many fields and real-time validation.

**Current Issues:**
- Slow validation on every keystroke
- Excessive re-renders
- Poor mobile keyboard experience

**Goals:**
- Debounced validation
- Optimized re-renders
- Better mobile UX
- Progressive enhancement
```

## Best Practices

- Use React DevTools Profiler to identify bottlenecks
- Implement virtual scrolling for large lists
- Use Next.js Image component for automatic optimization
- Lazy load below-the-fold content
- Debounce user input for real-time features
- Use CSS containment for complex layouts
- Implement proper loading states and skeletons
- Add error boundaries to prevent crashes
- Use Web Vitals for performance monitoring
- Optimize bundle size with code splitting
- Implement proper focus management for accessibility
- Use semantic HTML for screen readers
- Test with keyboard navigation only
- Validate color contrast ratios
- Implement proper heading hierarchy