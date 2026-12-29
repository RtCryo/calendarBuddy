# Spec Delta

## MODIFIED Requirements

### Requirement: The calendar offers month, week, and agenda views
The `/calendar` page SHALL provide month, week, and agenda views with weeks starting on Monday. The month view SHALL be the default on every viewport. Today SHALL be indicated by text or accessible name as well as visual emphasis.

The month view SHALL show five weeks: the centered week, the two weeks before it, and the two weeks after it. The current week SHALL be centered when the calendar opens. The first day of a month and a Monday outside the shown month SHALL name their month. On viewports wider than 680 px, the centered week SHALL be the tallest, and past weeks other than the centered one SHALL be compact, lower than all others, with one row of appointments per day. In a compact week, a day with several appointments SHALL show the participants' markers and the number of appointments instead, and an appointment over several days SHALL be a bar only if none of its days in that week has another one. At 680 px or less, all days SHALL have the same size.

On viewports wider than 680 px, the centered week and the weeks after it SHALL show as many appointments per day as fit, and at least three. An all-day appointment or one touching several days SHALL be one continuous bar per week across its days. When a day has more appointments than fit, its last row SHALL be a "+N more" control that selects the day. Appointments in the cells of the month view SHALL be for reading only: activating one SHALL select the day under it, and the appointment SHALL be opened from the day's list. At 680 px or less, the month view SHALL instead show a marker per participating member under the day number, and each day's accessible name SHALL give the number of appointments and the members.

The week view SHALL show an all-day row and an hourly grid that scrolls within its own region and initially shows 07:00; overlapping timed appointments SHALL be laid out side by side, and the current time SHALL be marked on today. At 680 px or less, the week view SHALL show the week's seven days with member markers and the hourly grid of the selected day only.

The agenda view SHALL list 30 days grouped by day and omit days without appointments. An appointment over several days SHALL be listed on each of them with its last day, and the current time SHALL be marked between today's past appointments and those that are running or still to come; a running one that ends today SHALL say how long it still lasts, and a running timed one SHALL be filled by the share of its time that has passed.

#### Scenario: Open the calendar
- **WHEN** a signed-in user opens `/calendar` on Wednesday, 14 October 2026 on a wide viewport
- **THEN** the weeks from 28 September to 1 November are shown, the week from 12 to 18 October is in the middle and the tallest, and today is marked and no day is selected

#### Scenario: First week of a month
- **WHEN** a user opens the calendar on 1 October
- **THEN** the week of 1 October is still in the middle, with two weeks before and two weeks after it

#### Scenario: Busy day in month view
- **WHEN** a day has more appointments than fit in month view on a wide viewport
- **THEN** the last row says how many more there are, and activating it selects the day, which lists all of them

#### Scenario: Activate an appointment in a cell
- **WHEN** a user activates an appointment in a month cell
- **THEN** its day is selected, the panel lists the appointment, and no details open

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
- **THEN** the month is shown with days of equal size, member markers, and the time and weather below it, without page-level horizontal overflow

#### Scenario: Week on a narrow viewport
- **WHEN** a user opens the week view at 680 px or less and activates Friday in the row of days
- **THEN** the hourly grid shows Friday's appointments

### Requirement: Users navigate periods and the state is shareable
The page SHALL show the visible period as its heading, which in the month view is the month of the centered week, and provide previous, next, and Today actions and a view switcher whose options are icons with a tooltip and an accessible name. The view, the selected day, the shown period, the member filter, and whether the day is closed SHALL be kept in the URL so that reloads, browser history, and copied links restore the same calendar. While another period or filter loads, the previous calendar SHALL stay visible with a loading status. Loading, empty, and error states SHALL follow the design system and an empty period SHALL NOT look like a loading failure.

Previous and next SHALL move by one month in the month view, by one week in the week view, and by 30 days in the agenda, and move the selected day along. In the month view, Page Up and Page Down on a day, and on viewports wider than 1200 px the mouse wheel over the grid while the page itself does not scroll, SHALL move the grid by one week and keep the selected day. Today SHALL select today, open its day, and center the current week. Selecting a visible day SHALL NOT move the calendar; selecting one outside the shown period SHALL show its week. When midnight passes while the page is open, today's mark SHALL move to the new day, and a calendar that shows today SHALL keep following it.

#### Scenario: Navigate and reload
- **WHEN** a user moves to the next month, selects Anna, and reloads the page
- **THEN** the same month, view, and member filter are shown

#### Scenario: Select a day in another row
- **WHEN** a user selects 30 October while the week of 14 October is centered, and reloads the page
- **THEN** 30 October is selected and the week of 14 October is centered before and after the reload

#### Scenario: Return to today
- **WHEN** a user has moved to March and activates Today
- **THEN** the current week is centered again and today is selected

#### Scenario: New week begins
- **WHEN** the calendar is open on today and Sunday turns into Monday
- **THEN** Monday is marked as today and its week is centered without a reload

#### Scenario: Empty period
- **WHEN** the visible period has no appointments
- **THEN** the grid is shown with a notice that there are no appointments

#### Scenario: Change the period on a slow connection
- **WHEN** a user moves to the next month and its appointments are still loading
- **THEN** the page keeps its layout and announces that appointments are loading

### Requirement: Past, today, coming, and selected days look different
In the month, week, and agenda views, past days, today, and coming days SHALL have different backgrounds, by default gray, light indigo, and white. The difference SHALL NOT depend on color alone: today SHALL show its number in a filled circle and the word "Today" (in the narrow month a filled tile and "today" in the accessible name), and past days SHALL use a lighter weight and outlined member markers. Appointments that ended earlier today SHALL look like past ones. The selected day SHALL have a frame and keep the background of its state. Not more than one day SHALL have the frame, and none while the day is closed.

#### Scenario: Open the calendar
- **WHEN** a user selects today
- **THEN** today has its background, the circled number, the word "Today", and the frame

#### Scenario: Another day is selected
- **WHEN** a user selects 16 October while today is 14 October
- **THEN** the frame is on 16 October, and today keeps its background, circled number, and the word "Today"

#### Scenario: Without color perception
- **WHEN** a user who cannot distinguish colors views the month
- **THEN** past days, today, and the selected day can be told apart by weight, markers, text, and frame
