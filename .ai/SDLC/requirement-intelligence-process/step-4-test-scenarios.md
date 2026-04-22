# Step 4: Test Scenario Generation

## AI-Powered Test Scenario Creation

Use this prompt to generate comprehensive test scenarios and acceptance criteria based on the expanded requirements and impact analysis.

### AI Prompt Template

```
You are a QA expert specializing in React/Next.js applications. Generate comprehensive test scenarios for the following feature based on the expanded requirements.

**Expanded Requirements:**
[Paste the Step 2 expanded requirements]

**Impact Analysis:**
[Paste relevant sections from Step 3 impact analysis]

**Testing Context:**
- Testing Framework: Jest + React Testing Library for course components
- Test Focus: User interactions in course creation, accessibility for learners, performance for content loading
- Scope: Unit tests for hooks and components, integration tests for course flows, E2E scenarios for complete course journeys
- Coverage Goal: 80%+ coverage for critical course authoring and learning paths

**Test Scenario Requirements:**
1. **Happy Path Tests**: Normal user flow scenarios
2. **Error Scenario Tests**: Error handling and recovery
3. **Edge Case Tests**: Boundary conditions and unusual inputs
4. **Accessibility Tests**: WCAG compliance and assistive technology
5. **Performance Tests**: Load time and rendering performance
6. **Security Tests**: Input validation and XSS prevention
7. **Integration Tests**: API integration and data flow
8. **Responsive Design Tests**: Mobile, tablet, desktop behavior
9. **Regression Tests**: Existing functionality not affected

**Output Format:**
Provide organized test scenarios:

### Unit Test Scenarios
**Component: [ComponentName]**
- Test: [Describe test case]
  - Setup: [Initial state and mocks]
  - Action: [User action or trigger]
  - Expected: [Expected result or assertion]
  - Edge Cases: [Boundary conditions]

### Integration Test Scenarios
**Feature: [Feature Name]**
- Test: [API integration scenario]
  - Preconditions: [Required setup]
  - Steps: [Detailed steps]
  - Expected Outcomes: [Results]
  - Error Cases: [API failures to handle]

### Accessibility Test Scenarios
**Feature: [Feature Name]**
- ARIA Labels: [Required labels]
- Keyboard Navigation: [Tab order and shortcuts]
- Screen Reader: [Announced content]
- Focus Management: [Focus movement]
- Color Contrast: [Ratio requirements]

### E2E Test Scenarios
**User Journey: [Journey Name]**
- Preconditions: [User state and permissions]
- Steps: [Detailed user actions]
- Expected: [Final outcome]
- Alternative Paths: [Different user choices]

### Performance Test Scenarios
- Component Render Time: [Expected time]
- API Response Time: [Expected latency]
- Bundle Impact: [Size expectations]
- Memory Usage: [Optimization targets]

### Security Test Scenarios
- Input Validation: [Xss/injection tests]
- Authentication: [Auth requirement tests]
- Authorization: [Access control tests]
- Data Protection: [Sensitive data tests]

### Acceptance Criteria
- [ ] [Specific testable criteria]
- [ ] [Functional requirement verification]
- [ ] [Performance target met]
- [ ] [Accessibility compliance verified]
- [ ] [Security controls validated]

Ensure all tests are specific, measurable, and implementable with React Testing Library and Jest.
```

### Test Scenario Validation

- [ ] Happy path and error cases covered
- [ ] Edge cases identified
- [ ] Accessibility requirements tested
- [ ] Performance benchmarks set
- [ ] Security scenarios included
- [ ] Integration points tested
- [ ] Regression risks identified

### Test Coverage Targets

- **Critical Paths**: 100% coverage
- **Important Features**: 80%+ coverage
- **Utilities and Helpers**: 90%+ coverage
- **Overall Project**: 80%+ coverage minimum

### Next Steps After Test Scenarios

1. **Review Test Scenarios**: Validate with QA team
2. **Create Test Doubles**: Mock data and API responses
3. **Implement Tests**: Code the test cases
4. **Proceed to Step 5**: Solution design and implementation planning

---

**Template Version:** 1.0
**Last Updated:** April 2026
**Integration:** Uses Step 2 and 3, feeds into Step 5 solution design