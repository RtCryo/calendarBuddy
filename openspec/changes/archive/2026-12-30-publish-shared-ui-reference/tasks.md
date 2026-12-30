# Tasks

## 1. Reference

- [x] 1.1 Create the branch `publish-shared-ui-reference` from the updated `main`. Verify that the requirements modified here still match `openspec/specs/` apart from this change's edits.
- [x] 1.2 Write the shared foundations by design decisions 1 and 2: principles, token table with ownership, typography, spacing and sizes, focus, motion, breakpoints, and accessibility. Verify with a script or by hand that every token and value equals `ui/src/index.css`, and that every contrast in the table is computed from these values.
- [x] 1.3 Describe the shared patterns with anatomy, sizes, states, and narrow behavior: shell with collapsing and strip (design decision 3), page heading, authentication layout, buttons, icon buttons, stepping control, fields, selects, checkboxes, notices, status badges, surfaces, dialogs, and empty, loading, and error states. Verify each against its component or class, and against every requirement of the root `homebuddy-ui-family` delta.
- [x] 1.4 Move the calendar-only sections into their own part without changing their content. Verify by diff that no rule was lost.
- [x] 1.5 Link to finanzBuddy for data tables, numbered pagination, side panels, and the drop zone, and remove the table of differences. Verify that a search for "finanzBuddy" in the document finds only these links.

## 2. Instructions

- [x] 2.1 Update `AGENTS.md`, `ui/AGENTS.md`, `ui/README.md`, and `openspec/config.yaml`: calendarBuddy's reference is the shared one, and a shared change is announced to the other products. Verify that none of them names finanzBuddy as the anatomy reference.
- [x] 2.2 Update `docs/README.md`. Verify that all links in the changed files resolve.

## 3. Completion

- [x] 3.1 Run `npm run lint`, `npm test`, and `npm run build` in `ui/` and `openspec validate publish-shared-ui-reference --strict`. Verify that all pass and that the diff contains no file under `ui/src/`.
- [x] 3.2 Archive the change, then open the pull request.
