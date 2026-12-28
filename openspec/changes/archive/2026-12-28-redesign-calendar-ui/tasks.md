# Tasks

UI checks for every group: `npm run test`, `npm run lint`, and `npm run build` in `ui/`. API check: `./mvnw verify` in `calendar-api/`.

## 1. Weather place and day colors in calendar-api

- [x] 1.1 Add Liquibase changeset `005` with the three nullable columns, the all-or-none check, and a rollback; verify that the API tests start on the migrated schema
- [x] 1.2 Return `weatherPlace` from `GET /api/account` and add `PUT` and `DELETE /api/account/weather-place` with trimming, limits, rounding, and field errors; verify with API tests for every scenario of "The account stores the weather place" and for 401 without a token
- [x] 1.3 Add changeset `006`, return `dayColors` from `GET /api/account`, and add `PUT` and `DELETE /api/account/day-colors`; verify with API tests for every scenario of "The account stores the day colors", for unknown and missing values, and for 401 without a token
- [x] 1.4 Describe the fields and endpoints in `docs/ARCHITECTURE.md` and `calendar-api/README.md`; verify that names and limits match the API tests

## 2. Shared controls

- [x] 2.1 Add `Icons.tsx` and `IconButton` (required label, tooltip, 44 px target); verify with a component test for name, tooltip, and disabled state
- [x] 2.2 Give selects an own arrow with equal insets and align checkboxes at a constant distance; verify in the browser on the editor and member dialog at 1440, 768, and 375 px
- [x] 2.3 Record both and the icon rule in `ui/DESIGN_SYSTEM.md`; verify against the requirement "Controls have even insets and clear icons"

## 3. Shell

- [x] 3.1 Remove top bar, breadcrumb, and footer, and move email and the sign-out icon into the sidebar, or into the strip on narrow screens; verify with updated `AppShell` tests
- [x] 3.2 Add the collapsible sidebar with its remembered state; verify with tests for collapse, reload, accessible names, and unavailable `localStorage`
- [x] 3.3 Record the shell deviation from finanzBuddy with its rationale in `ui/DESIGN_SYSTEM.md`; verify that the calendar, family, and not-found pages have no overflow at 1440, 768, and 375 px

- [x] 3.4 Replace the family page with `/settings`, redirect `/family`, and allow both as return paths; verify with tests for navigation, the redirect, sign-in with either return path, and the existing member tests with the new icon names
- [x] 3.5 Set the voice button's distances and reserve, and pad the ends of the scrolling areas; verify with tests for the properties, and in the browser that nothing breaks with a voiceBuddy release that does not know them

## 4. Calendar header and views

- [x] 4.1 Replace header and toolbar with one row (period heading, navigation, view icons, "+") and member buttons; verify with tests for URL state, selected state, and the period heading
- [x] 4.2 Make `date` the selected day, add `at` for the shown period and `day=closed`, and let day numbers, empty cells, and week slots only select; verify with tests for selection without moving the grid, Today, links with `date` alone, arrow keys, history, and that no editor opens
- [x] 4.3 Implement the five weeks and the month lanes for a given number of rows as pure functions; verify with unit tests for the first and last week of a year, both time changes, bars across weeks, overlapping bars, one, three, and six rows, and timed appointments past midnight
- [x] 4.4 Render the centered, compact, and other weeks, bars, entries with initials, and "+N more" in the month, and the compact month with markers at 680 px or less, as default view everywhere; verify with tests for the "Open the calendar", "First week of a month", "Busy day", "Day in a compact week", "Appointment over several days", and "Narrow viewport" scenarios
- [x] 4.5 Move by week with Page Up, Page Down, and the wheel; verify with tests that the selected day stays and that the wheel does nothing while the page itself scrolls
- [x] 4.6 Show past days, today, coming days, and the selected day in all views from CSS custom properties, and move today at midnight; verify with tests for "Past, today, coming, and selected days look different", exactly one or no frame, and a fake-timer test from Sunday to Monday
- [x] 4.7 Restyle week and agenda with member surfaces, mark the current time, list appointments over several days on each day in the agenda, and show one day's hours in the week at 680 px or less; verify that the overlap test still passes, the mark appears on today only, and the "Several days in the agenda" and "Week on a narrow viewport" scenarios pass
- [x] 4.8 Keep the previous calendar while loading and remove the add button from the empty notice; verify with tests for slow loading, late responses, errors with Retry, and an empty period
- [x] 4.9 Update the calendar patterns, day backgrounds and member surfaces with their contrast values, and responsive rules in `ui/DESIGN_SYSTEM.md`; verify the documented contrast pairs with a contrast calculation

## 5. Day panel and appointment flow

- [x] 5.1 Add `DayPanel` with date, count, previous and next day, all-day and timed lists, current time, and empty state, beside or below the calendar; verify with tests for every scenario of "The selected day is shown with the calendar"
- [x] 5.2 Extract `AppointmentFlow` from `AppointmentDialog` and use it in the panel and the dialog; verify that the existing detail, series, delete, and conflict tests pass in both containers
- [x] 5.3 Rebuild details and form: icons for Edit and Delete, separate date and times, member buttons, optional end date, repeat, location, and notes, length kept when the start moves, and the new default start; verify with tests for the scenarios of the editor requirement, including an appointment past midnight
- [x] 5.4 Ask before unsaved input is replaced and keep the form when the period, view, or filter changes; verify with tests for both scenarios, for Cancel, and for a voice change and `show_calendar` during editing
- [x] 5.5 Add focus handling between steps and select the appointment's day after saving; verify with keyboard tests for open, back, save, and delete
- [x] 5.6 Document the day panel pattern in `ui/DESIGN_SYSTEM.md` and the voice behavior in `docs/ARCHITECTURE.md`; verify that both match the specs

## 6. Closing the day, time, and weather

- [x] 6.1 Add the fading close button and the closed state; verify with fake-timer tests for press, fade, focus, Escape, invisible button ignoring pointers, and no button in details or editor
- [x] 6.2 Add the clock and date in the account time zone; verify with a fake-timer test across a minute and across midnight
- [x] 6.3 Add the Open-Meteo module with weather codes, the 30-minute limit, and the two-hour fallback; verify with tests that requests carry no token, cookie, or referrer and that nothing is requested while the day is open
- [x] 6.4 Add the weather display with credit, and choosing, changing, and removing the place in the panel and in the settings; verify with tests for search, no result, failure without earlier values, and removal
- [x] 6.5 Document the browser's connection to Open-Meteo, what it sends, and the place search in `docs/ARCHITECTURE.md` and the panel in `ui/DESIGN_SYSTEM.md`; verify against "Weather requests carry no personal data"

## 7. Day colors in the settings

- [x] 7.1 Add the section Day colors with the dialog for one state, its preview, unavailable colors, and reset for one or all; verify with tests for every scenario of "The family chooses its day colors", by keyboard, and with an accessibility check
- [x] 7.2 Document the settings page and the day colors in `ui/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, and the READMEs that name the family page; verify that no text still describes `/family` as a page of its own

## 8. Integration checks

- [x] 8.1 Run all UI and API checks and `openspec validate redesign-calendar-ui --strict`; verify that everything passes
- [x] 8.2 With the user's consent to use Docker, build the stack and compare the calendar with the mockups at 1440, 1024, 768, and 375 px, with the voiceBuddy release that supports the distances; verify that no empty strip remains, that every control can be moved out from under the voice button, and that all flows work with the keyboard only
- [x] 8.3 In that stack, inspect the weather requests in the browser and block both Open-Meteo hosts; verify the headers and that the calendar and clock keep working
