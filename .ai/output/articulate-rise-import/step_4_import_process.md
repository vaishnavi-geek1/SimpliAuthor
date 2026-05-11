# Step 4: Import Process (Flyer + Popup)

## Import Initiation
- Clicking "Continue" in Step 3 locks all mappings and triggers the backend import job.
- The UI transitions to a non-blocking state.

## Persistent UI (Import Flyer)
- **Position**: Bottom-right of the screen.
- **States**:
  - **Started**: "Course import has started."
  - **Processing**: "Importing course..." (with spinner).
  - **Success**: "Course imported successfully."
  - **Failed**: "Course import failed."
- **Interaction**: Clicking the flyer opens the detailed progress popup.

## Detailed View (Import Progress Popup)
- **Content**:
  - Package Name.
  - Course Name.
  - Progress indicator (% or active stage).
  - List of Processing Steps with completion status.
- **Success State**:
  - "Course imported successfully."
  - Summary of imported lessons, assets, and mapped components.
  - Actions: **Open Course**, **Preview Course**, **Go to Course Library**, **Download Import Report**.
- **Failure State**:
  - "Course import failed."
  - Failure reason and stage.
  - Actions: **Retry Import**, **Download Error Report**.

## Backend Workflow
1. Extract course structure.
2. Parse lessons and components.
3. Apply component mappings.
4. Transform content and migrate assets.
5. Create SimpliAuthor course record.
6. Prepare course preview.
