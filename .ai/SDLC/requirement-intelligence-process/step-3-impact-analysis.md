# Step 3: Impact Analysis

## AI-Powered Impact Analysis

Use this prompt to analyze the technical impact of implementing the expanded requirements.

### AI Prompt Template

```
You are a senior frontend architect. Analyze the technical impact of implementing the following feature based on the expanded requirements.

**Expanded Requirements:**
[Paste the Step 2 expanded requirements]

**Current Architecture:**
- Next.js 15 App Router with server/client components for course platform
- TypeScript strict mode codebase for educational content
- Component library with course-specific modules (lessons, modules, editor)
- API integration via custom ApiClient for course data management
- State management using Context API for multi-tenant course state
- Form handling with React Hook Form + Zod for course creation/editing
- Styling with Tailwind CSS + Radix UI for accessible course interfaces
- Drag-and-drop with @dnd-kit for course structure building
- Rich text editing with TinyMCE for lesson content creation

**Analysis Requirements:**
1. **Code Changes**: Files to modify, create, or refactor
2. **API Changes**: New endpoints, modifications, or backend coordination needed
3. **Database Impact**: Schema changes or new data requirements
4. **Component Impact**: Reusable components affected or new ones needed
5. **State Management**: New context providers or state modifications
6. **Performance Impact**: Bundle size, load times, runtime performance
7. **Testing Impact**: New tests needed, existing tests to update
8. **Dependencies**: New packages or version updates required
9. **Migration Needs**: Data migration or user migration requirements
10. **Risk Assessment**: Technical risks and mitigation strategies

**Output Format:**
Provide a detailed impact analysis with:

### Code Impact Assessment
- **New Files**: Components, hooks, services, types
- **Modified Files**: Existing components requiring changes
- **Refactored Files**: Code restructuring needed
- **Deleted Files**: Deprecated code to remove

### API Integration Impact
- **New Endpoints**: Backend APIs required
- **Modified Endpoints**: Existing API changes needed
- **Error Handling**: New error scenarios to handle
- **Authentication**: Additional auth requirements

### Architecture Impact
- **Component Architecture**: New patterns or modifications
- **State Management**: Context changes or new providers
- **Routing**: New routes or route modifications
- **Data Flow**: Changes to data fetching and caching

### Performance Impact
- **Bundle Size**: Estimated increase in KB
- **Load Time**: Impact on initial page load
- **Runtime Performance**: Re-render optimizations needed
- **Optimization Strategies**: Required performance improvements

### Testing Impact
- **Unit Tests**: New component and hook tests
- **Integration Tests**: API and component integration
- **E2E Tests**: Critical user flow tests
- **Existing Tests**: Tests requiring updates

### Dependency Impact
- **New Packages**: Required npm packages
- **Version Updates**: Package version changes needed
- **Breaking Changes**: Potential breaking changes to handle

### Risk Assessment
- **Technical Risks**: Implementation challenges
- **Timeline Risks**: Potential delays
- **Quality Risks**: Testing and reliability concerns
- **Mitigation Strategies**: Risk reduction approaches

### Implementation Priority
- **High Priority**: Must-have changes
- **Medium Priority**: Should-have improvements
- **Low Priority**: Nice-to-have enhancements
- **Future Considerations**: Post-MVP features

### Effort Estimation
- **Development Time**: Estimated hours/days
- **Testing Time**: QA effort required
- **Review Time**: Code review and validation
- **Total Effort**: Combined time estimate

Ensure the analysis is realistic and considers the existing codebase patterns and architecture.
```

### Impact Analysis Validation

- [ ] All affected files and components identified
- [ ] API changes clearly specified
- [ ] Performance impact quantified
- [ ] Testing requirements comprehensive
- [ ] Risks identified with mitigation
- [ ] Effort estimation realistic
- [ ] Dependencies properly analyzed

### Next Steps After Analysis

1. **Review Impact Analysis**: Validate assumptions with development team
2. **Adjust Scope**: Modify requirements if impact is too high
3. **Create Implementation Plan**: Break down into manageable tasks
4. **Proceed to Step 4**: Test scenario generation

---

**Template Version:** 1.0
**Last Updated:** April 2026
**Integration:** Uses Step 2 expanded requirements, feeds into Step 4 test scenarios