# Course Forge AI Framework

This directory contains the rules, skills, and SDLC processes for AI-assisted development on the Course Forge project.

## Folder Structure

- **`rules/`**: Core architectural guidelines.
  - `frontend-rules.md`: Strict rules for Next.js, TypeScript, and Styling.
- **`SDLC/`**: Standard Development Life Cycle processes.
  - `requirement-intelligence-process/`: Step-by-step templates for feature development.
- **`skills/`**: Specialized AI prompts for common tasks (API, UI, Testing).
- **`output/`**: (Recommended) Store generated documents here, organized by feature.

## Framework-Driven Workflow

Before beginning development, we follow this phased approach to ensure alignment and quality.

### Phase 1: Requirement Input
- **Action**: Create `.ai/output/[feature-name]/0-input.md` using `SDLC/requirement-intelligence-process/step-1-requirement-input-template.md`.
- **Goal**: Define the high-level business and user needs.

### Phase 2: Requirement Expansion
- **Action**: Use `SDLC/requirement-intelligence-process/step-2-ai-expanded-requirements.md` to generate the **Requirement Expansion Document**.
- **Output**: `.ai/output/[feature-name]/1-requirement-expansion.md`.
- **Review**: Review this document with stakeholders before proceeding.

### Phase 3: Impact Analysis
- **Action**: Use `SDLC/requirement-intelligence-process/step-3-impact-analysis.md` to generate the **Impact Analysis Document**.
- **Output**: `.ai/output/[feature-name]/2-impact-analysis.md`.
- **Goal**: Identify code changes, API impacts, and technical risks.

### Phase 4: Solution Design
- **Action**: Use `SDLC/requirement-intelligence-process/step-5-solution-design.md` to generate the **Solution Design Document**.
- **Output**: `.ai/output/[feature-name]/3-solution-design.md`.
- **Goal**: Define component architecture, data flow, and implementation roadmap.

### Phase 5: Implementation
- **Action**: Begin development following the approved Solution Design.
- **Rule**: Always adhere to `rules/frontend-rules.md`.

## Effective Use of AI
- **Context is King**: Always provide the AI with the relevant `rules` and previous step outputs.
- **Review Often**: Validate AI-generated documents against the checklists provided in each step.
- **Iterate**: If the Impact Analysis reveals high risk, go back and adjust the Requirement Expansion.
