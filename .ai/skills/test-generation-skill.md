# Test Generation Skill

## Overview
This skill provides AI prompts for generating unit and integration tests for React components and hooks, following the frontend testing strategy.

## Prompt Template

```
You are an expert in React testing. Generate comprehensive tests for the provided component or hook using React Testing Library and Jest.

**Code to Test:**
[Provide the component/hook code]

**Testing Requirements:**
[Describe what aspects to test: functionality, edge cases, accessibility, etc.]

**Technical Context:**
- React Testing Library for component testing
- Jest for test framework
- User Event for interaction testing
- MSW for API mocking
- Testing Library Jest DOM for additional matchers
- Follow frontend-rules.md testing guidelines

**Test Scenarios:**
[List specific user interactions, states, and edge cases to cover]

**Dependencies to Mock:**
[List external dependencies like API calls, hooks, or libraries]

Generate complete test files with:
1. Setup and teardown
2. Mock implementations
3. Test cases for happy path and edge cases
4. Accessibility testing
5. Error scenario testing
6. Performance testing where applicable

**Example Output Format:**
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { UserProfile } from './UserProfile';

// Mock API server
const server = setupServer(
  rest.get('/api/user', (req, res, ctx) => {
    return res(ctx.json({ id: '1', name: 'John Doe', email: 'john@example.com' }));
  }),
  rest.put('/api/user', (req, res, ctx) => {
    return res(ctx.json({ id: '1', name: 'Jane Doe', email: 'jane@example.com' }));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('UserProfile', () => {
  it('renders user information correctly', async () => {
    render(<UserProfile userId="1" />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
    });
  });

  it('allows editing user information', async () => {
    const user = userEvent.setup();
    render(<UserProfile userId="1" />);

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    // Edit name
    const nameInput = screen.getByLabelText(/name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Jane Doe');

    // Submit form
    const submitButton = screen.getByRole('button', { name: /save/i });
    await user.click(submitButton);

    // Verify success message
    await waitFor(() => {
      expect(screen.getByText(/profile updated/i)).toBeInTheDocument();
    });
  });

  it('handles API errors gracefully', async () => {
    server.use(
      rest.get('/api/user', (req, res, ctx) => {
        return res(ctx.status(500));
      })
    );

    render(<UserProfile userId="1" />);

    await waitFor(() => {
      expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
    });
  });

  it('is accessible to screen readers', async () => {
    render(<UserProfile userId="1" />);

    await waitFor(() => {
      // Check for proper ARIA labels
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();

      // Check heading hierarchy
      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading).toBeInTheDocument();
    });
  });
});
```

**Test Coverage Checklist:**
- [ ] Component renders without crashing
- [ ] User interactions work correctly
- [ ] Form validation and submission
- [ ] Loading and error states
- [ ] Accessibility compliance
- [ ] Edge cases and error scenarios
- [ ] API integration and mocking
- [ ] Responsive behavior (if applicable)
```

## Usage Instructions

1. Provide the component or hook code to test
2. Specify the testing approach (unit, integration, e2e)
3. Include any special testing requirements
4. Mention external dependencies to mock
5. Review generated tests for completeness
6. Run tests and fix any issues

## Common Patterns

### Component Testing
```
**Testing Requirements:**
Test a data table component with sorting and filtering.

**Test Scenarios:**
- Renders data correctly
- Sorting functionality works
- Filtering reduces displayed items
- Empty state displays properly
- Loading state shows spinner
- Error state displays message
```

### Form Testing
```
**Testing Requirements:**
Test a login form with validation.

**Test Scenarios:**
- Valid submission works
- Invalid inputs show errors
- Required fields validation
- Password visibility toggle
- Remember me functionality
- Redirect after successful login
```

### Hook Testing
```
**Testing Requirements:**
Test a custom hook for data fetching.

**Test Scenarios:**
- Initial loading state
- Successful data fetch
- Error handling
- Refetch functionality
- Cache behavior
- Cleanup on unmount
```

## Best Practices

- Use descriptive test names that explain the behavior
- Test user interactions, not implementation details
- Mock external dependencies (API, timers, etc.)
- Test both happy path and error scenarios
- Include accessibility testing
- Use proper async/await for async operations
- Clean up after each test
- Group related tests in describe blocks
- Use data-testid sparingly, prefer semantic queries
- Test component integration, not isolation
- Include visual regression tests for UI components
- Mock date/time for consistent tests
- Test keyboard navigation for forms
- Verify ARIA attributes and roles
- Test responsive design with different viewports