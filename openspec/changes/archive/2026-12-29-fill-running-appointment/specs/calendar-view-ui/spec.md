# Spec Delta

## MODIFIED Requirements

### Requirement: The calendar offers month, week, and agenda views
The `/calendar` page SHALL provide month, week, and agenda views with weeks starting on Monday. The month view SHALL be the default on every viewport. Today SHALL be indicated by text or accessible name as well as visual emphasis.

The month view SHALL show five weeks: the centered week, the two weeks before it, and the two weeks after it. The current week SHALL be centered when the calendar opens. The first day of a month and a Monday outside the shown month SHALL name their month. On viewports wider than 680 px, the centered week SHALL be the tallest, and past weeks other than the centered one SHALL be compact, lower than all others, with one row of appointments per day. In a compact week, a day with several appointments SHALL show the participants' markers and the number of appointments instead, and an appointment over several days SHALL be a bar only if none of its days in that week has another one. At 680 px or less, all days SHALL have the same size.

On viewports wider than 680 px, the centered week and the weeks after it SHALL show as many appointments per day as fit, and at least three. An all-day appointment or one touching several days SHALL be one continuous bar per week across its days. When a day has more appointments than fit, its last row SHALL be a "+N more" control that selects the day. At 680 px or less, the month view SHALL instead show a marker per participating member under the day number, and each day's accessible name SHALL give the number of appointments and the members.

The week view SHALL show an all-day row and an hourly grid that scrolls within its own region and initially shows 07:00; overlapping timed appointments SHALL be laid out side by side, and the current time SHALL be marked on today. At 680 px or less, the week view SHALL show the week's seven days with member markers and the hourly grid of the selected day only.

The agenda view SHALL list 30 days grouped by day and omit days without appointments. An appointment over several days SHALL be listed on each of them with its last day, and the current time SHALL be marked between today's past appointments and those that are running or still to come; a running one that ends today SHALL say how long it still lasts, and a running timed one SHALL be filled by the share of its time that has passed.

#### Scenario: Open the calendar
- **WHEN** a signed-in user opens `/calendar` on Wednesday, 14 October 2026 on a wide viewport
- **THEN** the weeks from 28 September to 1 November are shown, the week from 12 to 18 October is in the middle and the tallest, and today is marked and selected

#### Scenario: First week of a month
- **WHEN** a user opens the calendar on 1 October
- **THEN** the week of 1 October is still in the middle, with two weeks before and two weeks after it

#### Scenario: Busy day in month view
- **WHEN** a day has more appointments than fit in month view on a wide viewport
- **THEN** the last row says how many more there are, and activating it selects the day, which lists all of them

#### Scenario: Day in a compact week
- **WHEN** a day in a past week has an appointment of Leo and one of Anna and Ben
- **THEN** it shows the three markers and that there are two appointments, and selecting the day lists both

#### Scenario: Appointment over several days
- **WHEN** an all-day appointment lasts from Monday to Wednesday
- **THEN** the month view shows one bar with its title across the three days, not three entries

#### Scenario: Overlapping appointments in week view
- **WHEN** two timed appointments overlap on one day in week view
- **THEN** both are fully readable side by side within that day's column

#### Scenario: Several days in the agenda
- **WHEN** an all-day appointment lasts from 19 to 23 October
- **THEN** the agenda lists it on each of the five days and says that it lasts until 23 October

#### Scenario: Narrow viewport
- **WHEN** a user opens the calendar at 680 px or less
- **THEN** the month is shown with days of equal size, member markers, and the selected day's appointments below it, without page-level horizontal overflow

#### Scenario: Week on a narrow viewport
- **WHEN** a user opens the week view at 680 px or less and activates Friday in the row of days
- **THEN** the hourly grid shows Friday's appointments
