# Tasks

## 1. API

- [x] 1.1 Store the pause on the account and add `PUT /api/account/day-panel`; verify with API tests for the default, a stored value, and rejected values
- [x] 1.2 Describe the column and request in `docs/ARCHITECTURE.md`; verify against the spec delta

## 2. UI

- [x] 2.1 Close the day by default and open it on selection, Today, saving, and voice navigation; verify with calendar tests
- [x] 2.2 Close an unused day after the pause; verify with tests for the pause, activity, an open editor, and never
- [x] 2.3 Add the choice to the settings; verify with a settings test for saving and a failed save
- [x] 2.4 Describe the behavior in `ui/DESIGN_SYSTEM.md`; verify against the spec deltas

- [x] 2.5 Make appointments in month cells read-only; verify with calendar tests

## 3. Checks

- [x] 3.1 Run UI checks, API tests, and `openspec validate`; verify that everything passes
