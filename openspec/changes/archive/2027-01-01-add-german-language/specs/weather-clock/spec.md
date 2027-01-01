# Spec Delta

## ADDED Requirements

### Requirement: The place search follows the language
Results of the place search SHALL be shown in the chosen language where the weather service knows the names in it. The chosen place SHALL be stored with the name shown and SHALL keep it when the language changes.

#### Scenario: Search in German
- **WHEN** the language is German and a user searches for Berlin and picks the first result
- **THEN** the place is stored and shown as "Berlin, Deutschland"

#### Scenario: Change the language afterwards
- **WHEN** the place is stored as "Berlin, Germany" and the language changes to German
- **THEN** the place is still shown as "Berlin, Germany" until somebody chooses it again

## MODIFIED Requirements

### Requirement: Weather requests carry no personal data
The browser SHALL request weather directly from the weather service and send only the rounded coordinates, the time zone, and, for a search, the entered name and the language chosen in the settings. It SHALL NOT send the access token, cookies, the page address, member or appointment data, or the device's own location. No homeBuddy container SHALL contact the weather service.

#### Scenario: Inspect a weather request
- **WHEN** the UI requests the forecast
- **THEN** the request has no `Authorization`, `Cookie`, or `Referer` header and names no member or appointment
