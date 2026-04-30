# SCORM Editor Wireframe

This document presents the wireframe for the SCORM Editor interface, incorporating the recently added interactive blocks.

## Interface Overview

The SCORM Editor is designed to provide a seamless experience for uploading, analyzing, and modifying SCORM packages (specifically those exported from Articulate Rise).

### Key Components

1.  **Course Header**: Displays the course name, detection status (e.g., "Articulate Rise"), and primary actions like **Export Course** and **Preview**.
2.  **Navigation Tabs**:
    *   **Content**: The primary editing area for slide text and interactive blocks.
    *   **Images**: A centralized table to view and replace all images in the package.
    *   **Audio**: A centralized table to view and replace all audio tracks in the package.
3.  **Topic Sidebar (Content Tab)**: Lists all detected slides/topics for easy navigation.
4.  **Editing Canvas (Content Tab)**: A responsive grid of block cards. Each card represents an editable element:
    *   **Text/Heading Blocks**: Direct inline editing via textareas.
    *   **Interactive Blocks**: Specialized editors for complex types (Tabs, Accordions, Timelines, Process Steps, Sorting Games, and Multiple Choice Quizzes).
    *   **Image Blocks**: Previews of current images.
5.  **State Persistence**: Each block tracks changes against its original state, allowing for individual or collective "Reset" functionality.

## Visual Representation

![SCORM Editor Wireframe](file:///C:/Users/HirenT/.gemini/antigravity/brain/73287830-0a45-46fe-bb81-99af838f5b86/scorm_editor_wireframe_1777556875072.png)

## Workflow

1.  **Upload**: User drags and drops a SCORM ZIP package.
2.  **Analyze**: The system extracts the package and maps the course structure.
3.  **Edit**: User modifies content, replaces media, and configures interactive blocks.
4.  **Save/Sync**: Changes are saved per slide to the server.
5.  **Export**: The system repackages the modified content into a valid SCORM ZIP for download.
