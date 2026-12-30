# Design

## Context

Critical tools already have previews that return `title`, `items`, and bound `arguments`. With `add-general-appointments`, which is archived before this change, an appointment without participants is general, regardless of the number of members. `AppointmentTools.create` works out defaults (the end, and an empty list when no participants are given) and calls `AppointmentService.create`, which validates and stores in one step. The declaration `homebuddy/confirmation-kind` and labelled `fields` are defined in the root change and in voiceBuddy's `add-review-confirmation`.

## Goals / Non-Goals

**Goals:** one place each for the defaults and for the rules, used by preview and creation.

**Non-Goals:** warnings about overlapping appointments; translated labels.

## Decisions

### 1. Preview and creation build the same request

The part of `create` that turns arguments into an `AppointmentRequest` becomes its own method used by both. `AppointmentService` gets a check that runs its existing validation, including the ownership of participants, without storing. Storing and rolling back was rejected: a read-only tool should not write, not even temporarily.

### 2. All defaults are bound

The preview returns the arguments with `allDay`, `start`, `end`, and `participantIds` filled in. When nobody was named, `participantIds` is bound as an empty list, so the appointment is stored as general, as shown. The real tool validates again, so a member removed meanwhile leads to an error instead of a wrong appointment. The arguments keep the tool's own format, so no second schema is needed.

A local time that occurs twice at the end of daylight saving cannot be written unambiguously in this format. The preview leaves out the end only if it did not come from the user and would be read back as another instant; the creation then works out the same end again. "When" then names both offsets, for example `Sun 31 Oct 2027, 02:30 CEST to 02:30 CET`, because the local times alone would show no duration.

### 3. Fields of the window

| Label | Content | Shown |
|---|---|---|
| (heading) | Title | always |
| When | `Wed 30 Dec 2026, 15:15 to 16:15`, or the days and "all day" | always |
| Participants | Names, or "General" when nobody takes part | always |
| Repeats | For example `Every 2 weeks on Mon, Wed, until 30 Jun 2027` | when it repeats |
| Location | As given | when given |
| Notes | As given, in full | when given |

The window's title is "New appointment". The heading is the `text` of the only item, and the other rows are its `fields`. An end on another day carries its date, a rule with a number of occurrences ends in `, 4 times`, and a location or notes of spaces only count as not given. Labels and dates are English like the other previews and the calendar; title, location, and notes stay in the user's words.

### 4. Metrics

Only the real creation counts as `CREATE`. A preview is not counted, so discarded appointments do not appear in the business metrics.

## Risks / Trade-offs

- [The user meant a person, but the assistant named nobody] → The window says "General", so the user notices it before the appointment is stored and can correct it by voice.
- [This change waits for `add-general-appointments`] → Accepted, because the window would otherwise show a rule that is about to be replaced. voiceBuddy's part does not wait.
- [Preview and creation drift apart] → A test creates with the preview's bound arguments and compares the stored appointment with the fields.

## Migration Plan

Release after voiceBuddy. Rollback is the previous version; creation then runs directly again. voiceBuddy alone is not rolled back: its previous version ignores `fields`, so the user would confirm an appointment without seeing its time and participants.
