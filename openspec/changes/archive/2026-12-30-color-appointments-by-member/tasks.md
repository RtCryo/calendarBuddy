# Tasks

## 1. Prerequisites

- [x] 1.1 Confirm that `show-time-and-weather-by-default` is archived and merged, then create the branch `color-appointments-by-member` from the updated `main`; verify with `git log` and that the requirements modified here still match `openspec/specs/` apart from this change's edits

## 2. Colors

- [x] 2.1 Return the distinct member colors in the family's order from `appearance()` and add the helper for `--fill` and `--outline`; verify with unit tests for one, two, and four members, members with the same color, and no participant
- [x] 2.2 Replace the "Member surfaces" section in part 2 and update "Member colors" in `ui/DESIGN_SYSTEM.md` with fill, division, outline, darker part, and their contrasts; verify against the `ui-design-system` delta

## 3. Views

- [x] 3.1 Remove the markers from month entries, bars, and week blocks and fill or outline them, including the neutral fill; verify with calendar tests that they contain no initials or "All" and carry the expected colors when coming and ended
- [x] 3.2 Do the same for rows in the day panel, agenda, and all-day row, and show the names or "Whole family" before location and waiting time; verify with tests for one member with a location, two members, and the whole family, and that accessible names still list everyone
- [x] 3.3 Show the passed share of a running row as a darker part; verify with the existing test for running appointments and a stylesheet test
- [x] 3.4 Show dots beside the number of events in compact weeks; verify by adapting the test for compact weeks, which counts `.marker`
- [x] 3.5 Give fills visible hover and focus states and remove the unused `Markers` component and marker styles; verify that a search finds no remaining use and that initials still appear in the filter, details, editor, and settings
- [x] 3.6 Update the patterns for entry and bar, week, event row, day panel, and member marker and the text on past days in `ui/DESIGN_SYSTEM.md`; verify against the `calendar-view-ui` delta

## 4. Integration

- [x] 4.1 Run `npm run lint`, `npm test`, and `npm run build` in `ui/` and `openspec validate color-appointments-by-member --strict`; verify that all pass
- [x] 4.2 Check month, week, agenda, and day panel in the browser at 1440, 1000, and 375 px with one, two, four, and eight members, ended and running appointments, tinted day backgrounds, and keyboard focus; verify that titles stay readable across the separating lines and nothing overflows the page
