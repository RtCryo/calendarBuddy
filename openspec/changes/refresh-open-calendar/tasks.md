# Tasks

## 1. Implementation

- [x] 1.1 Keep shown data when a silent reload fails, and order answers by what was applied, in the calendar, the account, and the family list. Verify with tests for a failed reload, an older answer, and an open removal question.
- [x] 1.2 Reload every 60 seconds while the page is visible and when it becomes visible again. Verify with a simulated clock: visible, hidden, shown again, an open editor that keeps its input, a failed read, and the next successful one.
- [x] 1.3 Describe the refresh in `docs/ARCHITECTURE.md` and link the change in `docs/README.md`. Verify that all links resolve.

## 2. Completion

- [x] 2.1 Run `npm run test`, `npm run lint`, and `npm run build` in `ui/`, and `openspec validate refresh-open-calendar --strict`. Verify that all pass.
- [ ] 2.2 Archive the change, then open the pull request.
