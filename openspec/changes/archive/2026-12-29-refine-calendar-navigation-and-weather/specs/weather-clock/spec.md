# Spec Delta

## MODIFIED Requirements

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
