# Tasks

## 1. Prerequisites

- [x] 1.1 Confirm that `add-general-appointments` is archived and merged, then create the branch `review-voice-appointments` from the updated `main`. Verify that the requirement modified here still matches `openspec/specs/` apart from this change's edits.

## 2. Preview

- [x] 2.1 Extract the building of the request from `AppointmentTools.create`, and add the check without storing to `AppointmentService`. Verify that the existing tests in `McpToolsTest` and `AppointmentApiTest` pass unchanged.
- [x] 2.2 Implement `preview_create_appointment` with the fields and bound arguments of the design. Verify in `McpToolsTest`: timed, all-day, several days, repeating, all fields, only required fields, no participants (shown as "General") in families with no, one, and several members, one and several participants, and that nothing is stored and no metric is counted.
- [x] 2.3 Verify in `McpToolsTest` that preview and creation reject the same inputs with the same message: end before start, skipped time, unknown member, another account's member, and a missing title.
- [x] 2.4 Verify in `McpToolsTest` that creating with the bound arguments stores exactly what was shown, also for a general appointment when a member was added meanwhile and in the hour that occurs twice, and that it fails when a participant was removed meanwhile.

## 3. Declaration

- [x] 3.1 Let `CalendarTools` declare the kind of confirmation, and set `create_appointment` to its preview and `review`. Verify in the tool list test that only this tool is a review and that deletions, series changes, and member removals declare none.
- [x] 3.2 Describe the review in the confirmation section of `docs/ARCHITECTURE.md`, and link the change in `docs/README.md`. Verify that all links resolve.

## 4. Completion

- [x] 4.1 Run `./mvnw spotless:check verify` in `calendar-api/` (needs Docker; ask first) and `openspec validate review-voice-appointments --strict`. Verify that all pass.
- [ ] 4.2 With the owner's consent, create an appointment by voice in the local stack with the released voiceBuddy. Verify that the window shows all details at 1440 and 375 px, and that the appointment appears in the open calendar only after the confirmation. (Postponed to the joint check of the whole stack after both releases; the declaration, the preview, and the creation are covered by `McpToolsTest`.)
- [x] 4.3 Archive the change, then open the pull request.
