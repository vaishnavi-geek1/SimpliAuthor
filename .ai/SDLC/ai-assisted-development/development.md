# AI-Assisted Development Process for Course Forge

## Overview
This document describes how to use AI to generate production-ready code for the Course Forge platform during the development phase while maintaining compliance with frontend-rules.md. Course Forge is an educational content creation platform with features for courses, lessons, modules, SCORM support, and multi-tenant architecture.

## Development Workflow

### Phase 1: Feature Planning
1. Start with **Step 1: Requirement Input Template** from the requirement-intelligence-process
2. Gather all requirements and business context
3. Define success criteria and acceptance criteria

### Phase 2: Requirements Analysis
1. Use **Step 2: AI-Expanded Requirements** to detail specifications
2. Have AI generate:
   - Component architecture diagrams
   - Data flow specifications
   - API contract definitions
   - Form validation schemas
   - Error handling strategies

3. Review and validate with team

### Phase 3: Impact Assessment
1. Use **Step 3: Impact Analysis** to understand technical scope
2. AI provides:
   - List of files to create/modify
   - Dependencies needed
   - Performance considerations
   - Accessibility requirements
   - Testing needs

### Phase 4: Code Generation
1. Use the appropriate skill from `.ai/skills/`:
   - **component-generation.md**: For course components (lesson viewer, module editor, course builder)
   - **form-generation.md**: For course creation forms, user registration, settings
   - **api-integration-skill.md**: For course/lesson/module API services
   - **ui-optimization-skill.md**: For performance optimization in course content rendering
   - **test-generation-skill.md**: For unit tests on course logic

2. Provide context from previous steps, including course-specific requirements like SCORM compliance, drag-and-drop functionality, rich text editing
3. AI generates production-ready code following frontend-rules.md

### Phase 5: Quality Assurance
1. **Code Review**: Use **ai-code-review-prompt.md**
2. **Performance**: Use **ai-performance-validator-prompt.md**
3. **Security**: Use **ai-security-reviewer-prompt.md**
4. **Testing**: Use **test-generation-skill.md**

## Code Generation Workflow

### Step 1: Prepare Context
```
Gather:
- Component requirements
- Props and state needs
- API integration details
- Styling requirements
- Accessibility needs
- Performance constraints
```

### Step 2: Choose Skill
```
Select appropriate skill file:
- Course components (lesson, module, course)? → component-generation.md
- Course creation/editing forms? → form-generation.md
- Course/lesson API integration? → api-integration-skill.md
- Performance issues in course rendering? → ui-optimization-skill.md
- Testing course logic? → test-generation-skill.md
```

### Step 3: Fill Skill Template
```
Copy the prompt template from skill
Fill in all required sections:
- Component/Form requirements
- Integration points
- Data models
- Error handling
- Testing strategy
```

### Step 4: Generate Code
```
Paste completed prompt to Claude/ChatGPT
Review generated code
Validate against frontend-rules.md
```

### Step 5: Integrate Code
```
1. Copy component to project
2. Import required dependencies
3. Add types to types/index.ts if needed
4. Create service layer if needed
5. Generate tests from test-generation-skill.md
```

### Step 6: Review & Validate
```
1. Run code review prompt
2. Run performance validator
3. Run security reviewer
4. Run tests
5. Test in application
```

## Common Development Scenarios

### Scenario 1: New Dashboard Component

**1. Requirements (Step 1)**
```
Feature Name: User Performance Dashboard
Type: New Component Page
Purpose: Display user performance metrics and analytics
```

**2. Expansion (Step 2)**
```
Use AI to expand into:
- Component structure (Parent + child components)
- Data fetching strategy
- Form for filters
- Chart visualizations
- Responsive layouts
- Accessibility requirements
```

**3. Impact Analysis (Step 3)**
```
AI identifies:
- New files to create (Component, Service, Types)
- API endpoints needed
- Styling additions
- Testing requirements
```

**4. Code Generation (Phase 4)**
```
Generate:
1. Main component using component-generation.md
2. Service layer using api-integration-skill.md
3. Filter form using form-generation.md
4. Tests using test-generation-skill.md
```

**5. Quality Checks (Phase 5)**
```
Review:
1. Code review: Check architecture and patterns
2. Performance: Check for re-renders and bundle impact
3. Security: Validate data handling
4. Tests: Coverage and scenarios
```

### Scenario 2: Refactoring Existing Component

**1. Current State Analysis**
```
Identify:
- Current performance issues
- Accessibility problems
- TypeScript gaps
- Code organization issues
```

**2. Optimization Planning**
```
Use ui-optimization-skill.md to plan:
- Re-render optimization
- Lazy loading
- Code splitting
- Performance improvements
```

**3. Code Refactoring**
```
Generate optimized version:
1. Apply memoization
2. Add lazy loading
3. Improve accessibility
4. Add error boundaries
```

**4. Testing**
```
Generate tests ensuring:
1. Behavior unchanged
2. Performance improved
3. No regressions
```

### Scenario 3: Bug Fix

**1. Bug Analysis**
```
Understand:
- What's broken
- Root cause
- Impact on users
- Affected components
```

**2. Solution Planning**
```
Use code-review-skill.md to identify:
- Minimal fix required
- Potential side effects
- Testing needed
```

**3. Code Generation**
```
Generate fix:
1. Maintain existing patterns
2. Add tests for edge cases
3. Validate with security review
```

**4. Validation**
```
Ensure:
1. Bug is fixed
2. No regressions
3. Performance maintained
```

## AI Prompting Best Practices

### 1. Be Specific
```
❌ Bad: "Create a data table component"
✅ Good: "Create a data table showing employees with columns: name, role, department, status. Support sorting, filtering by status, and pagination with 10 items per page."
```

### 2. Provide Context
```
Include:
- Component purpose and usage
- Parent component context
- Data structure
- Integration points
- Styling requirements
```

### 3. Reference Guidelines
```
Always mention:
- "Follow frontend-rules.md"
- "Use Radix UI components"
- "TypeScript strict mode"
- "React Hook Form + Zod"
```

### 4. Specify Output Format
```
Request:
- TypeScript interfaces
- Complete component code
- Accessibility features
- Error handling
- Comments for complex logic
```

### 5. Include Examples
```
Provide:
- Current implementation if refactoring
- Similar components as reference
- Expected data structure
- Use case examples
```

## Quality Checks Workflow

### Before Merge Checklist

1. **Code Review** ✅
   ```
   Run: ai-code-review-prompt.md
   Verify:
   - Architecture compliance
   - TypeScript strict
   - No `any` types
   - Proper error handling
   ```

2. **Performance** ✅
   ```
   Run: ai-performance-validator-prompt.md
   Check:
   - No unnecessary re-renders
   - Bundle size impact
   - Image optimization
   - Lazy loading
   ```

3. **Security** ✅
   ```
   Run: ai-security-reviewer-prompt.md
   Verify:
   - Input validation
   - XSS prevention
   - Auth checks
   - No sensitive data exposure
   ```

4. **Tests** ✅
   ```
   Generated: test-generation-skill.md
   Coverage:
   - Happy path
   - Error scenarios
   - Accessibility
   - Edge cases
   ```

5. **Manual Testing** ✅
   ```
   Test:
   - UI works as expected
   - Forms validate properly
   - API integration works
   - Responsive on all devices
   - Accessible with screen readers
   ```

## Tools and Resources

### AI Tools
- Claude (Anthropic) - Advanced reasoning
- ChatGPT (OpenAI) - Code generation
- GitHub Copilot - In-editor suggestions

### Frontend Tools
- ESLint - Code quality
- TypeScript - Type checking
- Jest + React Testing Library - Testing
- Lighthouse - Performance
- Chrome DevTools - Debugging

### References
- [frontend-rules.md](.ai/rules/frontend-rules.md)
- [component-generation.md](.ai/skills/component-generation.md)
- [form-generation.md](.ai/skills/form-generation.md)
- [api-integration-skill.md](.ai/skills/api-integration-skill.md)
- [code-review-skill.md](.ai/skills/code-review-skill.md)

## Maintenance and Updates

### Keep Guidelines Updated
- Review and update frontend-rules.md quarterly
- Update skills based on new patterns
- Document common issues and solutions
- Share learnings with team

### Monitor Quality Metrics
- Track code review issues
- Monitor performance metrics
- Track security vulnerabilities
- Measure test coverage

### Continuous Improvement
- Learn from mistakes
- Document solutions
- Update prompts and skills
- Improve efficiency

---

**Template Version:** 1.0
**Last Updated:** April 2026
**Integration:** Complete development workflow using all AI skills and SDLC processes