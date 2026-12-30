# Spec Delta

## MODIFIED Requirements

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
