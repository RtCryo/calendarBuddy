# Proposal

## Why

`create_appointment` stores what the assistant understood without showing it first. The root change [`review-voice-appointments`](../../../../openspec/changes/review-voice-appointments/proposal.md) introduces a review: the user sees the complete appointment and confirms it by voice, by a press, or by not objecting for 15 seconds. calendarBuddy has to describe the appointment for this window and declare the review.

## What Changes

- A new read-only tool, `preview_create_appointment`, checks the appointment by the same rules as the creation and describes it in full: title, date and time, participants, repetition, location, and notes. An appointment for which nobody was named is shown as "General".
- `create_appointment` names this preview and declares a review instead of running directly.
- What is stored is exactly what was shown, including the values calendarBuddy added, such as the end after one hour.
- Creating an appointment in the calendar's own editor does not change. Neither do voice changes of a single appointment or of family members, which still run directly.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-voice-control`: preview and review for creating an appointment.

## Impact

- `calendar-api`: `CalendarTools`, `AppointmentTools`, a check without storing in `AppointmentService`, and `McpToolsTest`. No database or REST change.
- `ui`: no change. The window belongs to voiceBuddy's widget, and the calendar already reloads after voice changes.
- **Order:** release after voiceBuddy's [`add-review-confirmation`](../../../../voiceBuddy/openspec/changes/add-review-confirmation/proposal.md). An older voiceBuddy would ask for a press for each new appointment and discard it after 60 seconds. Its window would show only the title, because it ignores `fields`.
- **Builds on** [`add-general-appointments`](../archive/2026-12-30-add-general-appointments/proposal.md), which is archived. It decides that an appointment without participants is general, also in a family with one member, and changes the same requirement and the same tool.
