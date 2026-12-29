# Proposal

## Why

The calendar works, but it is slow to read and to use. Two tall header rows push the grid down, the view and the member filter hide in selects, every appointment has the same color, clicking a day number starts an appointment instead of showing the day, and details always cover the calendar with a dialog. Past days, today, and coming days look almost the same, and the voice button leaves an empty strip at the end of every page. A UX review chose a month grid with a day panel. The color palette stays.

## What Changes

- **Day panel.** On wide screens a panel beside the calendar shows the selected day, an appointment's details, and the create and edit form. Below 1200 px the day is listed under the calendar, and details and form open in the existing dialog.
- **Weeks around today.** The month view shows five weeks with the current one in the middle: two past weeks, compact on wide screens, and two coming ones. On phones all days have the same size.
- **Clear days.** Past days, today, and coming days have their own look, and a frame marks the selected day. The family can choose these colors from the existing palette.
- **Closing the day.** Pressing the day panel shows a close button at its top right, which fades out after a moment. A closed day is replaced by the current time and the weather.
- **Weather.** The browser requests the forecast from Open-Meteo for one place the family chooses. The place is stored with the account.
- **One way to add.** Only the "+" button starts a new appointment, on the selected day. **BREAKING** for habits: day numbers, empty cells, and week slots select the day instead of opening the editor, and the empty-period notice has no add button.
- **Compact header.** One row holds the period, navigation, the view switcher as icons, and "+". Member filters are buttons with initials and name instead of a select.
- **Readable appointments.** Member colors and initials lead every entry, multi-day appointments are one continuous bar, and the current time is marked.
- **Narrow screens.** The month is the default view, with member dots per day and the day's list below it. The week shows one day's hours under a row of days.
- **Settings.** A page "Settings" replaces "Family" and holds the members, the weather place, and the day colors. `/family` leads there.
- **Voice button.** It stays at the lower right and floats over the free end of the day panel, without an empty strip below the page.
- **Shell.** The top bar with the breadcrumb and the footer are removed. Sign-out becomes an icon in the sidebar, and the sidebar can be collapsed to icons.
- **Controls.** Selects and checkboxes get even insets. Actions with an unambiguous symbol use an icon with a tooltip and an accessible name.

## Capabilities

### New Capabilities

- `calendar-day-panel`: the selected day, its details and form, unsaved input, and closing the day.
- `weather-clock`: the time and weather shown when the day is closed, and the account's weather place.
- `calendar-settings`: the settings page and the account's day colors.

### Modified Capabilities

- `calendar-view-ui`: default view, weeks around today, day states, month entries, day selection, header, filter, and where details and the editor open.
- `family-members`: members are managed in the settings instead of on their own page.
- `workspace-shell-ui`: Settings instead of Family, no breadcrumb, sign-out icon, collapsible sidebar.
- `ui-design-system`: member dots, day backgrounds, the day panel pattern, control insets, and icon-only actions.
- `calendar-voice-control`: `show_calendar` selects the day, and voice changes keep unsaved input in the panel, and the page keeps content clear of the voice button.

## Impact

- `ui`: calendar page, views, appointment editor, settings page, shell, styles, tests, and `DESIGN_SYSTEM.md`.
- `calendar-api`: `/api/account` returns the weather place and the day colors, two new endpoints set and clear them, and two additive Liquibase changesets store them.
- New external service, called by the browser only: Open-Meteo forecast and place search, without a key. No container gains internet access.
- Part of the root change [`refine-voice-button-placement`](../../../../../openspec/changes/archive/2026-12-29-refine-voice-button-placement/proposal.md). voiceBuddy releases its part first; without it, calendarBuddy works and only the empty strip stays.
- finanzBuddy keeps its shell; the differences are recorded as deviations.

Mockups: [calendar](mockups/calendar.png), [day panel states](mockups/day-panel-states.png), [another day selected](mockups/other-day.png), [week](mockups/week.png), [agenda](mockups/agenda.png), [day states](mockups/day-states.png), [settings](mockups/settings.png), [settings dialogs](mockups/settings-dialogs.png), [appointment dialogs](mockups/dialogs.png), and on the phone [month](mockups/phone.png), [week](mockups/phone-week.png), [agenda](mockups/phone-agenda.png), and [settings](mockups/phone-settings.png). Where a mockup and a spec differ, the spec applies.
