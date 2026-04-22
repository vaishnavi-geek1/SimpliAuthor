# Step 2: AI-Expanded Requirements

## AI-Powered Requirements Expansion

Use this prompt to have AI expand the initial requirements into detailed functional specifications, API contracts, and implementation guidance.

### AI Prompt Template

```
You are an expert frontend architect specializing in Next.js and React applications. Expand the following feature requirements into detailed functional specifications following the frontend-rules.md guidelines.

**Original Requirements:**
[Paste the completed Step 1 requirements]

**Technical Context:**
- Next.js 15 with App Router architecture for Course Forge platform
- TypeScript strict mode for educational content management
- Component-driven development for course authoring tools
- Server and client component patterns for optimal course loading
- API integration via custom ApiClient for course/lesson data
- Form handling with React Hook Form + Zod for course creation
- State management with Context API for multi-tenant course data
- UI components using Radix UI + Tailwind CSS for accessible course interfaces
- Drag-and-drop with @dnd-kit for course structure building
- Rich text editing with TinyMCE for lesson content
- SCORM support for learning management system integration

**Expansion Requirements:**
1. **Functional Scenarios**: Break down into detailed user interaction flows
2. **Component Architecture**: Define component hierarchy and data flow
3. **API Contracts**: Specify request/response schemas and error handling
4. **State Management**: Define local and global state requirements
5. **Validation Rules**: Detailed Zod schemas for forms and data
6. **Error Handling**: Comprehensive error scenarios and user messaging
7. **Performance Considerations**: Loading states, optimization strategies
8. **Accessibility Requirements**: ARIA labels, keyboard navigation, screen reader support
9. **Responsive Design**: Mobile-first breakpoints and layout adaptations
10. **Testing Strategy**: Unit tests, integration tests, and E2E scenarios

**Output Format:**
Provide a comprehensive specification document with:

### Functional Scenarios
[Detail each user story with step-by-step interactions]

### Component Specifications
[Define each component with props, state, and behavior]

### API Integration
[Specify all API calls with schemas and error handling]

### Form Specifications
[Detail form fields, validation, and submission logic]

### State Management
[Define context providers, reducers, and data flow]

### Error Handling Strategy
[Comprehensive error scenarios and user feedback]

### Performance Optimization
[Lazy loading, memoization, and bundle splitting strategies]

### Accessibility Implementation
[ARIA attributes, focus management, and keyboard support]

### Testing Requirements
[Unit tests, integration tests, and accessibility tests]

### Implementation Plan
[Phased approach with dependencies and milestones]

Ensure all specifications align with the frontend architecture rules and provide concrete, implementable details.
```

### AI Response Validation Checklist

- [ ] All functional scenarios are detailed and testable
- [ ] Component hierarchy follows composition patterns
- [ ] API contracts include error schemas
- [ ] State management follows Context API patterns
- [ ] Validation rules are comprehensive
- [ ] Error handling covers all edge cases
- [ ] Performance considerations are specific
- [ ] Accessibility requirements are WCAG compliant
- [ ] Testing strategy covers critical paths
- [ ] Implementation plan is realistic and phased

### Next Steps After Expansion

1. **Review Expanded Requirements**: Validate with product owner and development team
2. **Identify Gaps**: Fill in any missing technical details
3. **Create Mockups**: If needed, generate UI mockups based on specifications
4. **Proceed to Step 3**: Impact analysis and technical planning

---

**Template Version:** 1.0
**Last Updated:** April 2026
**Integration:** Works with Step 1 requirements and feeds into Step 3 impact analysis