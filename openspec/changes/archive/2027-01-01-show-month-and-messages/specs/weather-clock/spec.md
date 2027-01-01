# Spec Delta

## MODIFIED Requirements

### Requirement: Time and weather are the idle screen of smaller windows
At 1200 px or less, the time and weather SHALL be shown on a screen that covers the whole window with a very large time, the date, and, when a weather place is set, its name, the current temperature and condition, today's lowest and highest temperature, and the credited source. The coming hours and next days SHALL NOT be shown there. Without a place, while loading, and when the weather is not available, it SHALL show the time and date with the prompt or status. It SHALL appear on the calendar page in every view when the user does not click, touch, type, or scroll for the pause the family chose, and at once when the user activates the weather and time at the top of the calendar. An open day, appointment details, or menu SHALL close when it appears. It SHALL NOT appear by itself while the editor, a follow-up step, or any other dialog except the menu is open, or when the family chose never. Moving the mouse alone SHALL NOT count as use. A conversation with the voice assistant SHALL count as use from its beginning to its end; the pause SHALL start when it has ended. Loading the page SHALL show the calendar first.

A press anywhere, Escape, Enter, or a day shown by the voice assistant SHALL hide it and show the calendar with the period, view, and filter it had; the press SHALL NOT activate what lies under it. The link to the source of the weather data and the choice of a place SHALL keep their own function. It SHALL be named for assistive technology and contain a button that shows the calendar; focus SHALL move into it when it appears and back to the calendar when it is hidden. It SHALL NOT add a step to the browser history.

The voice button SHALL stay visible and usable above it, and a press on it SHALL NOT hide the screen. In windows of 961 × 601 px and 601 × 961 px, all of its content SHALL be visible without scrolling, and the time SHALL be the largest text.

#### Scenario: Nobody uses the tablet
- **WHEN** the pause is 1 minute and nobody touches the calendar for a minute at 1200 px or less
- **THEN** the time and weather fill the window

#### Scenario: Back to the calendar
- **WHEN** the idle screen is shown and the user presses it where a day lies underneath
- **THEN** the calendar appears as it was before, and no day opens

#### Scenario: Look at the weather now
- **WHEN** a user activates the time at the top of the calendar
- **THEN** the time and weather fill the window without waiting, also when the family chose never

#### Scenario: Unfinished appointment
- **WHEN** the editor is open for longer than the pause
- **THEN** the idle screen does not appear and the input stays

#### Scenario: Day left open
- **WHEN** a day's sheet is open and nobody uses the page for the pause
- **THEN** the idle screen appears, and a press shows the calendar without the sheet

#### Scenario: Speak to the idle screen
- **WHEN** the idle screen is shown and the user presses the voice button and asks for tomorrow's appointments, and the assistant shows that day
- **THEN** the conversation starts with this one press, and the calendar with tomorrow's day replaces the idle screen

#### Scenario: Wide window
- **WHEN** the calendar is unused in a window of 1400 px
- **THEN** the time and weather appear in the panel only, as before

#### Scenario: Talk to the calendar
- **WHEN** a user talks with the voice assistant for longer than the pause without touching the calendar
- **THEN** the idle screen does not appear during the conversation, and it appears after the pause that follows it
