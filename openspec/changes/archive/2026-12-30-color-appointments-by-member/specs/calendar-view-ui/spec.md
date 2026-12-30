# Spec Delta

## ADDED Requirements

### Requirement: Appointments have the colors of their members
In the month, week, and agenda views and in the day panel, an appointment SHALL be filled with the full color of its participating member and have white text. It SHALL NOT show initials or an "All" marker. An appointment of several members, including one of the whole family, SHALL be divided into equal parts with slanted borders, one for each different member color in the family's order, separated by a thin white line. Members who share a color SHALL share one part. An appointment without a known participant SHALL have a neutral fill that is not a member color.

An appointment that has ended or lies on a past day SHALL be white with dark text and an outline in the same colors. The passed share of a running timed appointment in the day panel and the agenda SHALL be a darker shade of its colors.

#### Scenario: Appointment of one member
- **WHEN** Anna, whose color is indigo, has an appointment tomorrow
- **THEN** it is indigo with white text in the month, week, and agenda views and in the day panel, and shows no initials

#### Scenario: Appointment of two members
- **WHEN** Anna and Ben have a common appointment tomorrow
- **THEN** it is shown once, with a slanted border between a part in Anna's color and an equal part in Ben's color

#### Scenario: Appointment of the whole family
- **WHEN** all four members of a family, each with a different color, take part in an appointment
- **THEN** it has four equal parts in their colors and no "All" marker

#### Scenario: Members with the same color
- **WHEN** two members with the same color take part in an appointment
- **THEN** it has this color without a division, and the day panel names both

#### Scenario: Ended appointment
- **WHEN** an appointment of Anna and Ben ended earlier today
- **THEN** it is white with dark text and an outline that is half in Anna's and half in Ben's color

#### Scenario: Running appointment
- **WHEN** half of a timed appointment of Leo has passed
- **THEN** the left half of its row in the day panel is a darker shade of Leo's color and its text stays white

#### Scenario: Member color changes
- **WHEN** a user changes Ben's color in the settings and returns to the calendar
- **THEN** Ben's appointments have the new color

## MODIFIED Requirements

### Requirement: The calendar offers month, week, and agenda views
The `/calendar` page SHALL provide month, week, and agenda views with weeks starting on Monday. The month view SHALL be the default on every viewport. Today SHALL be indicated by text or accessible name as well as visual emphasis.

The month view SHALL show five weeks: the centered week, the two weeks before it, and the two weeks after it. The current week SHALL be centered when the calendar opens. The first day of a month and a Monday outside the shown month SHALL name their month. On viewports wider than 680 px, the centered week SHALL be the tallest, and past weeks other than the centered one SHALL be compact, lower than all others, with one row of appointments per day. In a compact week, a day with several appointments SHALL show the participants' markers and the number of appointments instead, and an appointment over several days SHALL be a bar only if none of its days in that week has another one. At 680 px or less, all days SHALL have the same size.

On viewports wider than 680 px, the centered week and the weeks after it SHALL show as many appointments per day as fit, and at least three. An all-day appointment or one touching several days SHALL be one continuous bar per week across its days. When a day has more appointments than fit, its last row SHALL be a "+N more" control that selects the day. Appointments in the cells of the month view SHALL be for reading only: activating one SHALL select the day under it, and the appointment SHALL be opened from the day's list. At 680 px or less, the month view SHALL instead show a marker per participating member under the day number, and each day's accessible name SHALL give the number of appointments and the members.

The week view SHALL show an all-day row and an hourly grid that scrolls within its own region and initially shows 07:00; overlapping timed appointments SHALL be laid out side by side, and the current time SHALL be marked on today. At 680 px or less, the week view SHALL show the week's seven days with member markers and the hourly grid of the selected day only.

The agenda view SHALL list 30 days grouped by day and omit days without appointments. An appointment over several days SHALL be listed on each of them with its last day, and the current time SHALL be marked between today's past appointments and those that are running or still to come; a running one that ends today SHALL say how long it still lasts, and a running timed one SHALL be darker from the left by the share of its time that has passed.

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

### Requirement: Users can view the whole family or one member
The page SHALL provide a labeled filter as a group of buttons with the whole family and each family member. The whole family SHALL be a compact icon button, no larger than a member's marker button, with the tooltip and accessible name "Whole family". Members SHALL be shown with color marker, initials, and name; at 680 px or less a member's button MAY show the marker with initials and keep the name as accessible name. Exactly one option SHALL be selected and exposed as such. With a member selected, only that member's appointments SHALL be shown. Outside the narrow month's day markers and the summaries of compact weeks, every appointment SHALL show its title and its time or, in lists and the week view, "All day". Membership SHALL never depend on color alone: rows in the day panel and the agenda SHALL name the participants as visible text, or say "Whole family" when all members of a family with more than two take part, and the accessible name of every appointment that can be opened SHALL list each participant. Without any family members, the calendar SHALL direct the user to add the first member.

#### Scenario: Filter by member
- **WHEN** a user selects Anna in the filter
- **THEN** the calendar and the selected day show only appointments Anna participates in and Anna's button is marked as selected

#### Scenario: Shared appointment in family view
- **WHEN** an appointment has Anna and Ben as participants in the whole-family view
- **THEN** it is shown once with both members' colors, and its row in the day panel names both

#### Scenario: Appointment with a location
- **WHEN** an appointment of Ben has a location
- **THEN** its row in the day panel shows both the location and Ben's name

#### Scenario: Appointment of the whole family
- **WHEN** all members of a family with more than two members participate in an appointment
- **THEN** its row in the day panel says "Whole family", and its accessible name lists every member

#### Scenario: No members yet
- **WHEN** a user without family members opens the calendar
- **THEN** the page explains that a member is needed and links to adding one in the settings

### Requirement: Past, today, coming, and selected days look different
In the month, week, and agenda views, past days, today, and coming days SHALL have different backgrounds, by default gray, light indigo, and white. The difference SHALL NOT depend on color alone: today SHALL show its number in a filled circle and the word "Today" (in the narrow month a filled tile and "today" in the accessible name), and past days SHALL use a lighter weight, outlined instead of filled appointments, and outlined member markers. Appointments that ended earlier today SHALL look like past ones. The selected day SHALL have a frame and keep the background of its state. Not more than one day SHALL have the frame, and none while the day is closed.

#### Scenario: Open the calendar
- **WHEN** a user selects today
- **THEN** today has its background, the circled number, the word "Today", and the frame

#### Scenario: Another day is selected
- **WHEN** a user selects 16 October while today is 14 October
- **THEN** the frame is on 16 October, and today keeps its background, circled number, and the word "Today"

#### Scenario: Without color perception
- **WHEN** a user who cannot distinguish colors views the month
- **THEN** past days, today, and the selected day can be told apart by weight, filled or outlined appointments and markers, text, and frame
