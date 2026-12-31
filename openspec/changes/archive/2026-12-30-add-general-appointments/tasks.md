# Tasks

## 1. Prerequisites

- [x] 1.1 Confirm that `show-time-and-weather-by-default` and `color-appointments-by-member` are archived and merged, then create the branch `add-general-appointments` from the updated `main`; verify with `git log` and that the requirements modified here match `openspec/specs/` apart from this change's edits

## 2. API

- [x] 2.1 Accept an empty list of participants and reject a missing one in `AppointmentService`; verify with tests in `AppointmentApiTest` for create, update to general and back, a family without members, a missing list, a foreign participant, and queries with and without `memberId`
- [x] 2.2 Cover general series: one occurrence with a participant, a change of all occurrences, and the removal of a member; verify with API tests that general appointments are neither counted nor deleted by a removal
- [x] 2.3 Add the column `general_color`, `generalColor` in `GET /api/account`, and `PUT /api/account/general-color`; verify with tests in `AccountSettingsApiTest` for the default, all nine colors, unknown and missing values, and a second account, and that members and day colors still reject `graphite`
- [x] 2.4 Update the account settings and appointment rules in `docs/ARCHITECTURE.md` and `calendar-api/README.md`; verify against the `appointments` and `calendar-settings` deltas

## 3. Voice tools

- [x] 3.1 Create a general appointment when no participants are given, add `general` to every described appointment, and adapt the descriptions of `create_appointment`, `participantIds`, and `find_appointments`; verify in `McpToolsTest` with no, one, and several members, an update without and with an empty list, and a deletion preview, replacing the test that expects a question
- [x] 3.2 Add `set_general_color` and return the color in `get_context`; verify in `McpToolsTest` the tool list, confirmation `none`, strict schema, stored value, and the error for an unknown color
- [x] 3.3 Update the description of the voice tools in `docs/ARCHITECTURE.md`; verify against the `calendar-voice-control` delta

## 4. Calendar UI

- [x] 4.1 Add graphite to the colors for general appointments only and let `appearance()` return the general color for an empty list; verify with unit tests for general, one member, several members, and unknown participants
- [x] 4.2 Show general appointments in the month, week, agenda, and day panel with the text "General" and an accessible name, and add their marker after those of the members in the narrow month, narrow week, and compact weeks; verify with calendar tests for coming, running, and ended ones and for day names
- [x] 4.3 Make participants optional in the editor with the hint that the appointment will be general, preselect only the filtered member, and show "General" in the details; verify with tests for saving without participants, a family with one member, an active filter, and assigning a member later, and remove the old validation test
- [x] 4.4 Enable "New appointment" without members and replace the notice by a link to add members; verify with a calendar test for a family without members
- [x] 4.5 Update member colors and appointment patterns in `ui/DESIGN_SYSTEM.md`, including graphite and its contrasts; verify against the `ui-design-system` delta and that a search finds no remaining `whole-family` style

## 5. Settings UI

- [x] 5.1 Add the "General" row and its color dialog to the Family section, also without members, and adapt the text for an empty family; verify with tests for choosing by keyboard, a color used by a member, a failed save, and a family without members
- [x] 5.2 Reload the account after a voice change; verify with a test that a changed color appears without a page reload and an open editor keeps its input

## 6. Integration

- [x] 6.1 Run `./mvnw spotless:check verify` in `calendar-api/` (needs Docker; ask first), `npm run lint`, `npm test`, and `npm run build` in `ui/`, and `openspec validate add-general-appointments --strict`; verify that all pass
- [x] 6.2 Check creating, assigning, filtering, and coloring general appointments in the browser at 1440, 1000, and 375 px with no, one, and four members; verify that they are recognizable and nothing overflows
- [ ] 6.3 With the owner's consent, since it uses the paid provider, hold real conversations through the unchanged voiceBuddy: nobody named, an unknown name, the whole family, assigning, deleting, and changing the color; verify the outcomes of the scenarios in `calendar-voice-control`
  - Postponed: the voice conversations are part of the joint check of the whole local stack after the merge. The outcomes the tools decide are covered by `McpToolsTest`; whether the assistant asks or not depends on the model and is still open.
