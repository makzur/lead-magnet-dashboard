---
description: A proven "Research → Plan → Implement → Validate" workflow for building new features or writing significant code.
---

# Feature Implementation Workflow

Use this workflow when asked to build a new feature, app, or component. This follows industry best practices for agentic coding.

## 1. Research & Context Engineering
Don't start coding immediately. Gather context to "pack" your context window with relevant info.

**Action**:
- **Understand the Goal**: Re-read the user request.
- **Explore Existing Code**: Use `list_dir`, `view_file_outline`, and `grep_search` to understand existing patterns, styles, and utilities.
- **Check Documentation**: If using a library, use `search_web` or context tools to verify syntax/APIs if you aren't 100% sure.

## 2. Plan (Architectural Reasoning)
Create a solid plan before writing a single line of code.

**Action**:
- **Draft a Plan**: Outline the steps, files to create, and functions to write.
- **Think about Edge Cases**: What could go wrong? Error handling?
- **Verify with User**: If the plan is complex (more than a few files), briefly present it to the user for approval.

## 3. Implementation (Iterative Chaining)
Build step-by-step. Don't dump everything at once.

**Action**:
- **Scaffold**: Create the file structure first (`write_to_file` with empty or skeleton code).
- **Implement Core Logic**: Write the main logic.
- **Refine**: Add error handling, types, and imports.
- **Review**: Self-correct your code *before* submitting it (check for missing imports, syntax errors).

## 4. Validate & Polish
Ensure it works and looks good.

**Action**:
- **Test**: Run the code or existing tests if possible (`run_command`).
- **Linter/Build**: Check for lint errors or build issues.
- **Refine**: If it's UI, ensure it meets the "Premium Design" aesthetic (vibrant, responsive, animations).
- **Final Output**: Confirm completion to the user.
