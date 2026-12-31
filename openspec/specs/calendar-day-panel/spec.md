# calendar-day-panel Specification

## Purpose
Shows the selected day next to or below the calendar and lets the user read, add, and change its appointments without losing sight of the month.

## Requirements

### Requirement: The selected day is shown with the calendar
The calendar page SHALL show the selected day in a panel beside the calendar on viewports wider than 1200 px and below it otherwise. The panel SHALL be omitted in the agenda view at 1200 px or less and in the week view at 680 px or less, where the view shows the day itself. On viewports wider than 1200 px, the calendar and the panel SHALL reach to the lower end of the window when its height allows it. The panel SHALL name the date, say whether it is today or how many days it is away, give the number of appointments, and offer the previous and next day. It SHALL list all-day appointments first and then timed ones by start, each with start and end, title, location if any, and participants. For today, it SHALL mark the current time between past appointments and those that are running or still to come, make past ones less prominent, say for a running one that ends today how long it still lasts, and say how long it is until the next one. A running timed appointment SHALL be darker from the left by the share of its time that has passed; all-day appointments SHALL NOT show a passed share. Without appointments it SHALL say that nothing is planned.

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

#### Scenario: Running appointment
- **WHEN** it is 18:24 and today has an appointment from 18:00 to 19:00
- **THEN** the current time is marked above it and it says that it ends in 36 minutes

#### Scenario: Half of an appointment has passed
- **WHEN** it is 18:30 and today has an appointment from 18:00 to 19:00 and an all-day one
- **THEN** the left half of the timed one is darker and the all-day one has one shade

### Requirement: Details and editing stay in the panel on wide viewports
On viewports wider than 1200 px, appointment details, the editor, the choice between this and all occurrences, warnings, delete confirmation, and conflict steps SHALL replace the day's content in the panel while the calendar stays visible and usable. Each step SHALL offer a way back. Focus SHALL move into a newly shown step and, on return, to the appointment or, if it is gone, to the day's heading. After saving, the panel SHALL show the day on which the appointment starts.

#### Scenario: Read an appointment
- **WHEN** a user activates an appointment in the day's list beside the month on a wide viewport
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
Pressing the day panel SHALL show a close button at its top right. The button SHALL fade out about three seconds after the last interaction with the panel and SHALL NOT react to pointers while invisible. It SHALL always be reachable by keyboard and assistive technology and SHALL be visible while it has focus or the pointer is on it. Escape in the day's list SHALL close the day too. A closed day SHALL be replaced by the time and weather, and selecting any day SHALL show the panel's day again. The day SHALL be closed until the user selects one, also when a link names a date without saying that the day is open. Selecting a day, Today, and saving an appointment SHALL open it. Where the panel is omitted, the day the view shows SHALL stay selected. The close button SHALL NOT appear in details or the editor. Switching to the agenda SHALL close the day, because it lists the days itself; switching to the month or week view SHALL keep it as it is.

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

### Requirement: The day's header keeps its controls in place
The header of the selected day SHALL show the previous and next day as one control at its left, then the date as heading with the relative day and the number of appointments below it, and the close button at its right. The previous and next day controls SHALL keep their position when the date or the number of appointments changes and when the close button appears or fades out. A text that does not fit SHALL wrap and SHALL NOT be cut or run under a control.

#### Scenario: Step through several days
- **WHEN** a user activates the next day several times without moving the pointer
- **THEN** each activation selects the following day, although the length of the date changes

#### Scenario: Close button appears
- **WHEN** a user presses the panel
- **THEN** the close button appears at the right and nothing else in the header moves

#### Scenario: Long texts in the narrowest panel
- **WHEN** the panel is 320 px wide and shows "Wed, 30 September" with "In 92 days, 10 appointments"
- **THEN** both texts are fully readable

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
