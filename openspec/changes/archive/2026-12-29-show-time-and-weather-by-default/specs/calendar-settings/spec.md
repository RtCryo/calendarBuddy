# Spec Delta

## MODIFIED Requirements

### Requirement: One page holds the family's settings
The UI SHALL provide a `/settings` page with the sections Family, Place and time, Day panel, and Day colors. Place and time SHALL show the weather place with actions to choose, change, and remove it, and the account's time zone for information. A section that fails to load SHALL show its error with a retry and SHALL NOT hide the others.

#### Scenario: Open the settings
- **WHEN** a signed-in user opens `/settings`
- **THEN** the members, the weather place, the time zone, the pause after which the day closes, and the four day colors are shown

#### Scenario: No weather place
- **WHEN** no weather place is set
- **THEN** the section says so and offers to choose one

## ADDED Requirements

### Requirement: The family chooses when an unused day closes
The settings SHALL let the user choose after which pause an unused day gives way to the time and weather: 15 or 30 seconds, 1, 2, 5, or 10 minutes, or never. The default SHALL be 1 minute. A change SHALL be saved at once; when saving fails, the previous value SHALL stay and an error SHALL be shown.

#### Scenario: Choose two minutes
- **WHEN** a user chooses 2 minutes and another device of the family loads the calendar
- **THEN** an unused day closes there after 2 minutes

### Requirement: The account stores the pause
`GET /api/account` SHALL also return `dayPanelSeconds`, where 0 means never and 60 is the default. `PUT /api/account/day-panel` SHALL store `seconds` for the signed-in account. A missing value and values other than 0 or 10 to 3600 SHALL be rejected with 400 and a field error and change nothing.

#### Scenario: Value out of range
- **WHEN** a client sends 5 seconds
- **THEN** the answer is 400 with an error for `seconds` and the stored value stays
