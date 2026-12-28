# calendar-day-panel Specification

## Purpose
Shows the selected day next to or below the calendar and lets the user read, add, and change its appointments without losing sight of the month.

## Requirements

### Requirement: The selected day is shown with the calendar
The calendar page SHALL show the selected day in a panel beside the calendar on viewports wider than 1200 px and below it otherwise. The panel SHALL be omitted in the agenda view at 1200 px or less and in the week view at 680 px or less, where the view shows the day itself. On viewports wider than 1200 px, the calendar and the panel SHALL reach to the lower end of the window when its height allows it. The panel SHALL name the date, say whether it is today or how many days it is away, give the number of appointments, and offer the previous and next day. It SHALL list all-day appointments first and then timed ones by start, each with start and end, title, location if any, and participants. For today, it SHALL mark the current time between past and later appointments, make past ones less prominent, and say how long it is until the next one. Without appointments it SHALL say that nothing is planned.

#### Scenario: Select a day
- **WHEN** a user activates 16 October in the month view
- **THEN** 16 October is marked as selected and the panel lists its appointments

#### Scenario: Next day in another month
- **WHEN** 31 October is selected and the user activates the next day
- **THEN** 1 November is selected, and if it was not visible, its week is shown

#### Scenario: Day in the past
- **WHEN** a user selects 8 October while today is 14 October
- **THEN** the panel says that the day was 6 days ago and shows its appointments as past

#### Scenario: Today at 13:10
- **WHEN** today has appointments at 09:30 to 10:15 and at 14:00
- **THEN** the current time is marked between them and the later one says that it starts in 50 minutes

#### Scenario: Free day
- **WHEN** the selected day has no appointments
- **THEN** the panel says that nothing is planned and offers no second way to add an appointment

### Requirement: Details and editing stay in the panel on wide viewports
On viewports wider than 1200 px, appointment details, the editor, the choice between this and all occurrences, warnings, delete confirmation, and conflict steps SHALL replace the day's content in the panel while the calendar stays visible and usable. Each step SHALL offer a way back. Focus SHALL move into a newly shown step and, on return, to the appointment or, if it is gone, to the day's heading. After saving, the panel SHALL show the day on which the appointment starts.

#### Scenario: Read an appointment
- **WHEN** a user activates an appointment in the month view on a wide viewport
- **THEN** its details appear in the panel, the month stays visible, and going back shows the day

#### Scenario: Save on another day
- **WHEN** a user moves an appointment from 14 to 16 October and saves
- **THEN** 16 October is selected and its list contains the appointment

### Requirement: Unsaved input is not lost by accident
While the editor in the panel has unsaved changes, selecting another day or appointment, activating "New appointment", or leaving the editor with Escape or the back control SHALL ask whether to discard the changes. Changing the period, view, or member filter SHALL keep the editor open with its input. Cancel SHALL discard without asking.

#### Scenario: Select another day while typing
- **WHEN** a user has typed a title and activates another day
- **THEN** the UI asks whether to discard the changes, and declining keeps the editor and the typed title

#### Scenario: Look something up while typing
- **WHEN** a user has typed a title and moves to the next month
- **THEN** the next month is shown and the editor keeps its input

### Requirement: The day can be closed
Pressing the day panel SHALL show a close button at its top right. The button SHALL fade out about three seconds after the last interaction with the panel and SHALL NOT react to pointers while invisible. It SHALL always be reachable by keyboard and assistive technology and SHALL be visible while it has focus or the pointer is on it. Escape in the day's list SHALL close the day too. A closed day SHALL be replaced by the time and weather, and selecting any day SHALL show the panel's day again. The close button SHALL NOT appear in details or the editor. On viewports wider than 1200 px, the agenda view SHALL start with the day closed, because it lists the days itself.

#### Scenario: Close the day
- **WHEN** a user presses the panel and then the close button
- **THEN** the day disappears, the current time and weather take its place, and no day is marked as selected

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
