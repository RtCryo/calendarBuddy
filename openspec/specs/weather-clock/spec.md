# weather-clock Specification

## Purpose
Shows the current time and the local weather in place of a closed day, for one place the family chooses, without exposing calendar data.

## Requirements

### Requirement: A closed day shows the time and weather
When the day is closed, its place SHALL show the current time and date in the account time zone, updated every minute, and, when a weather place is set, the place's name, the current temperature and condition, today's lowest and highest temperature, an outlook for the coming hours, and the lowest and highest temperature of the next three days. Time, date, and current weather SHALL be shown together in one card. Without a place, while loading, and when the weather is not available, the card SHALL show the time and date alone, and the prompt or status SHALL follow below it. The temperatures of the next three days SHALL also be shown as bars on a scale common to these days; the bars SHALL be hidden from assistive technology, which gets the values as text. A value missing in the forecast SHALL be left out without affecting the others. Conditions SHALL be given as text or accessible name as well as an icon. Temperatures SHALL be in degrees Celsius. The source of the weather data SHALL be credited with a link.

#### Scenario: Close the day with a place set
- **WHEN** the weather place is Berlin and the user closes the day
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
- **WHEN** no weather place is set and the day is closed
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
- **WHEN** a user opens the calendar and never closes the day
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
The browser SHALL request weather directly from the weather service and send only the rounded coordinates, the time zone, and, for a search, the entered name. It SHALL NOT send the access token, cookies, the page address, member or appointment data, or the device's own location. No homeBuddy container SHALL contact the weather service.

#### Scenario: Inspect a weather request
- **WHEN** the UI requests the forecast
- **THEN** the request has no `Authorization`, `Cookie`, or `Referer` header and names no member or appointment
