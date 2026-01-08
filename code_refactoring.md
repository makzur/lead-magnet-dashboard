---
description: A systematic workflow for AI-assisted code refactoring and review. Use this to improve code quality, readability, and performance without successful breakage.
---

# Code Refactoring & Review Workflow

Use this workflow when asked to "refactor", "clean up", or "review" code. This follows the "Plan-Act-Reflect" best practices for AI agents.

## 1. Assessment & Scoping (Read)
Before changing anything, deeply understand the current state.

**Action**:
- **Identify Target**: Which files or functions need refactoring?
- **Analyze**: Use `view_file` to read the code. Look for "code smells" (long functions, duplicated logic, unclear naming, magic numbers).
- **Check Tests**: Are there existing tests? Run them (`run_command`) to establish a baseline. If no tests exist, consider writing a basic one first.

## 2. Planning (Think)
Don't rush to rewrite. Create a refactoring plan.

**Action**:
- **Define Goal**: What is the primary objective? (Performance? Readability? Modernization? pattern compliance?)
- **Draft Plan**: Create an explicit list of changes (e.g., "Extract logic in lines 50-80 to function `processUserMap`").
- **Risk Assessment**: What might break? (e.g., "Changing this public method signature will break consumer X").

## 3. Execution (Act)
Make changes safely and incrementally.

**Action**:
- **Incremental Steps**: Apply changes in logical chunks. Avoid "Big Bang" rewrites if possible.
- **Safe Editing**: Use `replace_file_content` for contiguous blocks or `multi_replace_file_content` for scattered changes.
- **Refactor**: Apply the planned changes, ensuring you update comments and documentation to match new logic.

## 4. Verification (Reflect)
Ensure the refactor improved the code without breaking functionality.

**Action**:
- **Run Tests**: Run the tests again. They MUST pass. If they fail, fix the code immediately.
- **Self-Critique**: Read your own code. Is it actually better? simpler?
- **Final Output**: Summarize the specific improvements made (e.g., "Reduced function complexity by 50%", "Improved variable naming for clarity").
