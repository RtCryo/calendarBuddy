# Spec Delta

## MODIFIED Requirements

### Requirement: The family chooses when an unused day closes
The settings SHALL let the user choose after which pause the time and weather replace an unused day, or, at 1200 px or less, an unused calendar: 15 or 30 seconds, 1, 2, 5, or 10 minutes, or never. The default SHALL be 1 minute. A change SHALL be saved at once; when saving fails, the previous value SHALL stay and an error SHALL be shown.

#### Scenario: Tablet and computer
- **WHEN** a user chooses 5 minutes
- **THEN** the setting says that it applies to an unused day and, on small screens, to the unused calendar, and both follow it

#### Scenario: Choose two minutes
- **WHEN** a user chooses 2 minutes and another device of the family loads the calendar
- **THEN** an unused day closes there after 2 minutes
