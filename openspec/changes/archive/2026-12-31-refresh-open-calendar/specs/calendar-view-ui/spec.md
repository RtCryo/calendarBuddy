# Spec Delta

## ADDED Requirements

### Requirement: Open pages keep themselves current
calendarBuddy implements the board readiness of the root capability [`homebuddy-android`](../../../../../../../openspec/changes/add-homebuddy-android/specs/homebuddy-android/spec.md). While a signed-in page is visible, it SHALL read the data it shows again about every 60 seconds, and once when it becomes visible again. A hidden page SHALL NOT read. Reading again SHALL NOT close a dialog or the editor, lose typed input, or change the shown period, view, filter, or selected day. An appointment whose details or editor are already open SHALL keep what it showed when it was opened.

When such a read fails, the page SHALL keep what it shows, without an error, and SHALL try again at the next occasion. A page that could not be loaded at all SHALL show its data once a later read succeeds. An older answer SHALL NOT replace a newer one.

#### Scenario: Added on another device
- **WHEN** the calendar is open and visible and an appointment of the shown period is added on another device
- **THEN** it appears within two minutes without any action on this page

#### Scenario: While typing
- **WHEN** data changed on another device while the editor has unsaved input
- **THEN** the calendar shows the change and the editor stays open with its input

#### Scenario: Hidden page
- **WHEN** the page is hidden for ten minutes and then shown again
- **THEN** it reads nothing while hidden and reads once when it is shown

#### Scenario: Server restarts
- **WHEN** a read fails while the calendar is shown
- **THEN** the appointments stay visible, and changes appear with the next successful read

#### Scenario: Open removal question
- **WHEN** a read fails while Settings asks whether to remove a member
- **THEN** the question and the list of members stay
