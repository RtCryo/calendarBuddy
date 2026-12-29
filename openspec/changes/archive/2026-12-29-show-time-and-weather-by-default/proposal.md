# Proposal

## Why

The calendar usually hangs where nobody is using it. There the time and weather are more useful than a day that someone left open.

## What Changes

- The panel shows the time and weather by default; a day is shown after the user selects it.
- An unused day gives way to the time and weather after a pause the family chooses in the settings (default 1 minute, or never).

- Appointments in month cells are no longer clickable; they are opened from the day panel.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-day-panel`: closed by default and closing after a pause.
- `calendar-view-ui`: no day is selected on opening.
- `calendar-settings`: the pause and how the account stores it.

## Impact

`calendar-api`: one column (changeset `007`), `PUT /api/account/day-panel`, and `dayPanelSeconds` in the account. `ui`: calendar page, settings, voice page action. No root change.
