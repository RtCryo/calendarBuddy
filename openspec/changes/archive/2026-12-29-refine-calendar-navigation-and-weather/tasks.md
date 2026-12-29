# Tasks

UI checks for every group: `npm run test`, `npm run lint`, and `npm run build` in `ui/`.

## 1. Stepping control and day header

- [x] 1.1 Add `Stepper` with a group label, previous, next, and optional content between them, with 44 px targets and an uncovered focus outline; verify with a component test for names, order, and handlers
- [x] 1.2 Use it for the period with Today in the middle in `CalendarPage`; verify that the existing navigation tests pass with unchanged accessible names
- [x] 1.3 Rebuild the header of `DayPanel` as stepper, date with relative day and count below, and quiet close button; verify that the tests for stepping, press, fade, focus, and Escape pass, and with a test for the order of the controls
- [x] 1.4 Check the header in the browser at panel widths of 320 and 440 px and at 375 px viewport width; verify that "Wed, 30 September" with "In 92 days, 10 appointments" is fully readable and that the arrows do not move when the day changes or close appears
- [x] 1.5 Describe the segmented control, the calendar header, and the day panel header in `ui/DESIGN_SYSTEM.md`; verify against "Stepping controls are one segmented control" and "The day's header keeps its controls in place"

## 2. Week grid

- [x] 2.1 Reserve the scrollbar's space in header, all-day row, and hours, keep the first two from shrinking, and move their focus outlines inside; verify by measuring the column edges in the browser with classic and overlay scrollbars at 1440, 1024, and 768 px, and that a full all-day row and focus outlines are not cut
- [x] 2.2 Add `--grid-line`, use it for all lines of the week grid, continue the column lines through header and all-day row, and align "All day" with the hour labels; verify in the browser on all ten day backgrounds and in the one-day week at 375 px
- [x] 2.3 Describe alignment and grid lines in the week pattern of `ui/DESIGN_SYSTEM.md`; verify against "The week view is one aligned grid"

## 3. Time and weather

- [x] 3.1 Add pure functions for today's lowest and highest temperature by date and for the bars' common scale; verify with unit tests for the example of the spec, a constant temperature, a missing day, and a forecast loaded before midnight
- [x] 3.2 Build the card with time, date, current weather, place, and today's temperatures, and show time and date alone without weather; verify with updated tests for a set place, no place, loading, failure, an unknown weather code, and the change at midnight
- [x] 3.3 Rebuild the coming hours and next three days as groups with bars hidden from assistive technology and the icon color tokens; verify with tests that values and conditions stay available as text and that the forecast request is unchanged
- [x] 3.4 Give focus on the card a white outline; verify in the browser by moving focus to the time
- [x] 3.5 Update the time and weather pattern and the icon colors with their contrast in `ui/DESIGN_SYSTEM.md`; verify the documented pairs with a contrast calculation

## 4. Integration checks

- [x] 4.1 Run all UI checks and `openspec validate refine-calendar-navigation-and-weather --strict`; verify that everything passes
- [x] 4.2 Compare month, week, and agenda with the mockups at 1440, 1024, 768, and 375 px, with the day open and closed; verify that there is no page-level horizontal overflow, that the voice button covers no content that cannot be scrolled free, and that all changed controls work by keyboard
