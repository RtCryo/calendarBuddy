# Spec Delta

## MODIFIED Requirements

### Requirement: The day gives way to the time and weather after a pause
On viewports wider than 1200 px, when the panel shows the day's list or an appointment's details, and the user does not click, touch, type, or scroll on the page for the time the family chose, the day SHALL close as if the user had closed it, without adding a step to the browser history. Moving the mouse alone SHALL NOT count as use. A conversation with the voice assistant SHALL count as use from its beginning to its end; the pause SHALL start when it has ended. Details SHALL close together with the day. Nothing SHALL close while the editor, a follow-up step such as a delete confirmation, or any other dialog is open, and never when the family turned this off. Smaller viewports SHALL follow the idle screen of `weather-clock` instead, which uses the same pause. Focus that was inside the panel SHALL move to the time.

#### Scenario: Leave the day open
- **WHEN** the chosen time is 60 seconds and a user opens a day on a wide viewport and does nothing for 60 seconds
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

#### Scenario: Talk about the day
- **WHEN** a user talks with the voice assistant for longer than the pause without touching the page
- **THEN** the day stays open, and it closes after the pause that follows the conversation
