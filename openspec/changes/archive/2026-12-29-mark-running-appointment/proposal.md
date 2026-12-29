# Proposal

## Why

In the day panel and the agenda, the line for the current time stands below an appointment that is running, so it looks past.

## What Changes

- The current time is marked above the first appointment that has not ended.
- A running appointment that ends today says how long it still lasts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-day-panel`: position of the current time and the text of a running appointment.
- `calendar-view-ui`: the same in the agenda.

## Impact

`ui`: `EventRow`, its tests, and `DESIGN_SYSTEM.md`. No change to the API, data, or the week view.
