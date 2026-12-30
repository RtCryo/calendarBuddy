# Proposal

## Why

Appointments carry small markers with the members' initials. They take space from the title and have to be read one by one, while the color, which is recognized at a glance, is mostly limited to the marker itself.

## What Changes

- Remove the initials and the "All" marker from appointments in the month, week, agenda, and day panel.
- Fill every appointment with the full color of its member, with white text.
- Divide an appointment of several members, including one of the whole family, into equal slanted parts, one per member color, separated by a thin white line.
- Show ended appointments white with an outline in the members' colors instead of a pale fill.
- Show the passed share of a running appointment as a darker part of its color.
- Name the members as text in the rows of the day panel and the agenda, so that membership does not depend on color.
- Show dots instead of initials beside the number of events in compact past weeks.

The member filter, appointment details, editor, and settings keep the initials beside the names; the filter thereby explains the colors. The dots of the narrow month stay as they are.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-view-ui`: appointments show members by color, with names in lists instead of initials, and ended ones are outlined.
- `calendar-day-panel`: the passed share of a running appointment is a darker part, because every appointment is now filled.
- `ui-design-system`: rules for member fills, slanted division, outlines, and when a color needs a name; the "All" marker is dropped.

## Impact

- `ui`: `src/calendar/` (appearance, markers, event row, month and week views), `src/index.css`, their tests, and `DESIGN_SYSTEM.md`.
- No change to the API, stored data, member colors, or voice control, and no root change: this is behavior inside calendarBuddy.
- Builds on `show-time-and-weather-by-default`, which changes the same files and one of the same requirements and has to be archived first.
