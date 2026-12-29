# Proposal

## Why

A running appointment should show at a glance how much of it has passed.

## What Changes

- In the day panel and the agenda, a running timed appointment fills from the left by the share of time passed. All-day appointments are not filled.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-day-panel`: fill of a running appointment.
- `calendar-view-ui`: the same in the agenda.

## Impact

`ui`: `EventRow`, `index.css`, tests, and `DESIGN_SYSTEM.md`. No change to the API, data, or the week view.
