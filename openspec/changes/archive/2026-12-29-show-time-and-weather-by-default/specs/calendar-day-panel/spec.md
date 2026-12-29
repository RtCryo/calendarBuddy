# Spec Delta

## MODIFIED Requirements

### Requirement: The day can be closed
Pressing the day panel SHALL show a close button at its top right. The button SHALL fade out about three seconds after the last interaction with the panel and SHALL NOT react to pointers while invisible. It SHALL always be reachable by keyboard and assistive technology and SHALL be visible while it has focus or the pointer is on it. Escape in the day's list SHALL close the day too. A closed day SHALL be replaced by the time and weather, and selecting any day SHALL show the panel's day again. The day SHALL be closed until the user selects one, also when a link names a date without saying that the day is open. Selecting a day, Today, and saving an appointment SHALL open it. The close button SHALL NOT appear in details or the editor. Switching to the agenda SHALL close the day, because it lists the days itself; switching to the month or week view SHALL keep it as it is.

#### Scenario: Close the day
- **WHEN** a user presses the panel and then the close button
- **THEN** the day disappears, the current time and weather take its place, and no day is marked as selected

#### Scenario: Open the calendar
- **WHEN** a user opens `/calendar`
- **THEN** the time and weather are shown and no day is marked as selected

#### Scenario: Open the agenda
- **WHEN** a user switches to the agenda on a wide viewport
- **THEN** the time and weather are shown beside the list, and activating a date shows that day

#### Scenario: Button fades out
- **WHEN** a user presses the panel and does nothing for a few seconds
- **THEN** the close button fades out and the day stays open

#### Scenario: Keyboard only
- **WHEN** a user moves focus through the panel with Tab
- **THEN** the close button becomes visible on focus and closes the day with Enter

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** the close button appears and disappears without a fade

### Requirement: Details and editing stay in the panel on wide viewports
On viewports wider than 1200 px, appointment details, the editor, the choice between this and all occurrences, warnings, delete confirmation, and conflict steps SHALL replace the day's content in the panel while the calendar stays visible and usable. Each step SHALL offer a way back. Focus SHALL move into a newly shown step and, on return, to the appointment or, if it is gone, to the day's heading. After saving, the panel SHALL show the day on which the appointment starts.

#### Scenario: Read an appointment
- **WHEN** a user activates an appointment in the day's list beside the month on a wide viewport
- **THEN** its details appear in the panel, the month stays visible, and going back shows the day

#### Scenario: Save on another day
- **WHEN** a user moves an appointment from 14 to 16 October and saves
- **THEN** 16 October is selected and its list contains the appointment

## ADDED Requirements

### Requirement: The day gives way to the time and weather after a pause
When the panel shows the day's list or an appointment's details, or those details are open in a dialog beside the panel, and the user does not click, touch, type, or scroll on the page for the time the family chose, the day SHALL close as if the user had closed it, without adding a step to the browser history. Moving the mouse alone SHALL NOT count as use. Details SHALL close together with the day. Nothing SHALL close while the editor, a follow-up step such as a delete confirmation, or any other dialog is open, and never when the family turned this off. Where the panel is omitted, nothing SHALL change. Focus that was inside the panel SHALL move to the time.

#### Scenario: Leave the day open
- **WHEN** the chosen time is 60 seconds and a user opens a day and does nothing for 60 seconds
- **THEN** the time and weather replace the day

#### Scenario: Keep using the page
- **WHEN** a user clicks or scrolls every 30 seconds while the chosen time is 60 seconds
- **THEN** the day stays open

#### Scenario: Only the mouse moves
- **WHEN** the mouse moves over the page but nothing is clicked, typed, or scrolled for the chosen time
- **THEN** the time and weather replace the day

#### Scenario: Leave details open
- **WHEN** an appointment's details are open and nothing is done for the chosen time
- **THEN** the details close and the time and weather are shown

#### Scenario: Editing
- **WHEN** an appointment's editor is open for longer than the chosen time
- **THEN** it stays open with its input

#### Scenario: Turned off
- **WHEN** the family chose never
- **THEN** the day stays open until the user closes it
