# weather-clock Specification

## Purpose
Shows the current time and the local weather in place of a closed day, for one place the family chooses, without exposing calendar data.

## Requirements

### Requirement: A closed day shows the time and weather
On viewports wider than 1200 px, a closed day's place SHALL show the current time and date in the account time zone, updated every minute, and, when a weather place is set, the place's name, the current temperature and condition, today's lowest and highest temperature, an outlook for the coming hours, and the lowest and highest temperature of the next three days. Time, date, and current weather SHALL be shown together in one card. Without a place, while loading, and when the weather is not available, the card SHALL show the time and date alone, and the prompt or status SHALL follow below it. The temperatures of the next three days SHALL also be shown as bars on a scale common to these days; the bars SHALL be hidden from assistive technology, which gets the values as text. A value missing in the forecast SHALL be left out without affecting the others. Conditions SHALL be given as text or accessible name as well as an icon. Temperatures SHALL be in degrees Celsius. The source of the weather data SHALL be credited with a link.

#### Scenario: Close the day with a place set
- **WHEN** the weather place is Berlin and the user closes the day on a wide viewport
- **THEN** the time, the date, and Berlin's current weather, today's lowest and highest temperature, coming hours, and next three days are shown

#### Scenario: Time passes
- **WHEN** the panel is open at 13:10 and one minute passes
- **THEN** it shows 13:11 without a reload

#### Scenario: Compare the next days
- **WHEN** the next three days have 6° to 9°, 3° to 7°, and 2° to 5°
- **THEN** the bars share a scale from 2° to 9°, and the warmest day's bar reaches furthest to the right

#### Scenario: Constant temperature
- **WHEN** all three days have the same single temperature as lowest and highest
- **THEN** the values and full bars are shown without an error

#### Scenario: No place
- **WHEN** no weather place is set and the day is closed on a wide viewport
- **THEN** the card shows the time and date, and the choice of a place is offered below it

#### Scenario: After midnight
- **WHEN** midnight passes while an earlier forecast is still shown
- **THEN** today's lowest and highest temperature are those of the new day

### Requirement: Weather failures do not affect the calendar
Weather SHALL be requested only while it is shown and at most every 30 minutes per open page, except after the place changes. When a request fails, the last values SHALL stay for up to two hours after they were loaded; after that, or without earlier values, the panel SHALL say that the weather is not available. The clock and the calendar SHALL work without the weather service.

#### Scenario: No internet access
- **WHEN** the weather service cannot be reached and no values were loaded
- **THEN** the time is shown with a note that the weather is not available, and the calendar works

#### Scenario: Day open
- **WHEN** a user opens a link to an open day on a wide viewport and never closes the day
- **THEN** no request is sent to the weather service

### Requirement: The family chooses one weather place
Without a place, the panel SHALL offer to choose one. The user SHALL be able to search by name, pick a result shown with its region and country, and change or remove the place later in the settings. The search SHALL run only when the user submits it. The choice SHALL apply to every session of the account.

#### Scenario: Choose a place
- **WHEN** a user searches for Berlin and picks "Berlin, Germany"
- **THEN** its weather is shown, and another device of the family shows it after loading the calendar

#### Scenario: Unknown name
- **WHEN** a search has no result
- **THEN** the UI says that no place was found and keeps the entered text

#### Scenario: Remove the place
- **WHEN** a user removes the place
- **THEN** no weather is requested and the panel offers to choose a place

### Requirement: The account stores the weather place
`GET /api/account` SHALL also return `weatherPlace`, which is null or has `name`, `latitude`, and `longitude`. `PUT /api/account/weather-place` SHALL store it for the signed-in account and `DELETE /api/account/weather-place` SHALL clear it. The name SHALL be trimmed to 1 to 200 characters, the latitude SHALL be from -90 to 90, and the longitude from -180 to 180; coordinates SHALL be rounded to two decimals. Invalid input SHALL be rejected with 400 and field errors and change nothing.

#### Scenario: Store a place
- **WHEN** an account stores Berlin with 52.52437 and 13.41053
- **THEN** `GET /api/account` returns Berlin with 52.52 and 13.41

#### Scenario: Invalid coordinates
- **WHEN** a latitude of 91 is sent
- **THEN** the API answers 400 with an error on `latitude` and the stored place stays

#### Scenario: Another account
- **WHEN** one account stores a place
- **THEN** other accounts still have their own place or none

### Requirement: Weather requests carry no personal data
The browser SHALL request weather directly from the weather service and send only the rounded coordinates, the time zone, and, for a search, the entered name and the language chosen in the settings. It SHALL NOT send the access token, cookies, the page address, member or appointment data, or the device's own location. No homeBuddy container SHALL contact the weather service.

#### Scenario: Inspect a weather request
- **WHEN** the UI requests the forecast
- **THEN** the request has no `Authorization`, `Cookie`, or `Referer` header and names no member or appointment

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

### Requirement: The calendar of smaller windows shows weather and time
At 1200 px or less, the line at the top of the calendar page SHALL show the current time, updated every minute, and, when a weather place is set and its weather is known, the current temperature with an icon of the condition. Both SHALL be one button whose accessible name says the time, the temperature, and the condition, and that it opens the time and weather. Without a place or weather, the time SHALL be shown alone, without a prompt or an error.

#### Scenario: Look at the calendar
- **WHEN** the calendar is shown on the tablet and the weather place is Berlin
- **THEN** the current temperature, condition, and time are visible at the top right without scrolling or pressing

#### Scenario: Weather not available
- **WHEN** the weather service cannot be reached and no values were loaded
- **THEN** the line shows the time alone, and the controls stand where they always are

### Requirement: The place search follows the language
Results of the place search SHALL be shown in the chosen language where the weather service knows the names in it. The chosen place SHALL be stored with the name shown and SHALL keep it when the language changes.

#### Scenario: Search in German
- **WHEN** the language is German and a user searches for Berlin and picks the first result
- **THEN** the place is stored and shown as "Berlin, Deutschland"

#### Scenario: Change the language afterwards
- **WHEN** the place is stored as "Berlin, Germany" and the language changes to German
- **THEN** the place is still shown as "Berlin, Germany" until somebody chooses it again
