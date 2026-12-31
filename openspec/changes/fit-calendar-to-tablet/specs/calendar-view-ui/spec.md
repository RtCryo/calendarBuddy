# Spec Delta

## ADDED Requirements

### Requirement: The calendar fits smaller windows
At 1200 px or less, the calendar page SHALL consist of one line at the top, the calendar over the whole width, and one bar at the lower end. The month and week views SHALL fill the height between them, and the page SHALL NOT scroll in windows at least 560 px high when they are wider than 680 px, and at least 640 px high otherwise. The hourly grid SHALL still scroll within its own region. In lower windows, or when a notice needs room, the page SHALL scroll behind the bar instead of making days smaller than their least height, and every day SHALL be movable out from behind the bar.

The line at the top SHALL show the period at the left and the current weather and time at the right.

#### Scenario: Tablet across
- **WHEN** the month is shown in a window of 961 × 601 px
- **THEN** all five weeks, the line, and the bar are visible without scrolling, and coming weeks have room for at least two rows of appointments per day

#### Scenario: Tablet upright
- **WHEN** the month is shown in a window of 601 × 961 px
- **THEN** all five weeks, the line, and the bar are visible without scrolling, and the days show the titles of their appointments

#### Scenario: Week on the tablet
- **WHEN** the week view is shown in a window of 961 × 601 px
- **THEN** the page does not scroll, and the hours scroll within the grid

#### Scenario: Phone held across
- **WHEN** the month is shown in a window of 800 × 360 px
- **THEN** the page scrolls and every day and control can be reached

### Requirement: One bar holds the controls of smaller windows
At 1200 px or less, the bar SHALL hold all controls of the calendar page in three groups: the menu button and the member filter at the left; previous, Today, and next as one control in the middle; the view switch and "New appointment" at the right, followed by room for the voice button at the lower right corner. The voice button SHALL NOT cover a day, an appointment, or a control in its resting state.

Today and the views SHALL be written as words without an icon, "New appointment" SHALL show a plus and the word "New", and menu, previous, and next SHALL be icons with an accessible name and a tooltip. No control SHALL have a caption below an icon. The selected view SHALL be marked by more than its color. Where the width does not suffice for three views side by side, the view switch SHALL be one button that names the current view and opens the choice of the three. Below 600 px the bar SHALL have two rows. It SHALL fit without sideways scrolling from 320 px, and changing the period, view, or filter SHALL NOT move or resize its controls.

#### Scenario: Bar across
- **WHEN** the calendar is shown in a window of 961 px
- **THEN** Month, Week, and Agenda are written side by side in one row with all other controls

#### Scenario: Bar upright
- **WHEN** the calendar is shown in a window of 601 px and the user presses "Month" in the bar and chooses Week
- **THEN** the week is shown, the button says "Week", and nothing in the bar has moved

#### Scenario: Phone
- **WHEN** the calendar is shown in a window of 360 px
- **THEN** the bar has two rows, and every control has a target of at least 44 by 44 px

#### Scenario: Voice button
- **WHEN** the voice button is shown on the calendar page in either orientation of the tablet
- **THEN** it stands at the right end of the bar, and the last day of the last week is fully visible and can be pressed

#### Scenario: No voice service
- **WHEN** voiceBuddy is not available
- **THEN** the other controls stand at the same place as with the voice button

## MODIFIED Requirements

### Requirement: The calendar offers month, week, and agenda views
The `/calendar` page SHALL provide month, week, and agenda views with weeks starting on Monday. The month view SHALL be the default on every viewport. Today SHALL be indicated by text or accessible name as well as visual emphasis.

The month view SHALL show five weeks: the centered week, the two weeks before it, and the two weeks after it. The current week SHALL be centered when the calendar opens. The first day of a month and a Monday outside the shown month SHALL name their month. On viewports wider than 680 px, the centered week SHALL be the tallest, and past weeks other than the centered one SHALL be compact, lower than all others, with one row of appointments per day. In a compact week, a day with several appointments SHALL show the participants' markers and the number of appointments instead, and an appointment over several days SHALL be a bar only if none of its days in that week has another one. At 680 px or less, all days SHALL have the same size.

At 600 px or more, weeks that are not compact SHALL show as many appointments per day as fit, at least three on viewports wider than 1200 px and at least two otherwise; the "+N more" control counts as one of these rows. An all-day appointment or one touching several days SHALL be one continuous bar per week across its days. When a day has more appointments than fit, its last row SHALL be a "+N more" control that selects the day. Appointments in the cells of the month view SHALL be for reading only: activating one SHALL select the day under it, and the appointment SHALL be opened from the day's list. Below 600 px, the month view SHALL instead show a marker per participating member under the day number, and each day's accessible name SHALL give the number of appointments and the members.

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
- **WHEN** a user opens the calendar below 600 px
- **THEN** the month is shown with days of equal size, and member markers, nothing stands below it but the bar, and the page has no horizontal overflow

#### Scenario: Week on a narrow viewport
- **WHEN** a user opens the week view at 680 px or less and activates Friday in the row of days
- **THEN** the hourly grid shows Friday's appointments

### Requirement: Users navigate periods and the state is shareable
The page SHALL show the visible period as its heading, which in the month view is the month of the centered week, and provide previous, next, and Today actions and a view switcher whose options are icons with a tooltip and an accessible name on viewports wider than 1200 px and words otherwise. The view, the selected day, the shown period, the member filter, and whether the day is closed SHALL be kept in the URL so that reloads, browser history, and copied links restore the same calendar. While another period or filter loads, the previous calendar SHALL stay visible with a loading status. Loading, empty, and error states SHALL follow the design system and an empty period SHALL NOT look like a loading failure.

Previous and next SHALL move by one month in the month view, by one week in the week view, and by 30 days in the agenda, and move the selected day along. In the month view, Page Up and Page Down on a day, and on viewports wider than 1200 px the mouse wheel over the grid while the page itself does not scroll, SHALL move the grid by one week and keep the selected day. Today SHALL select today and center the current week, and on viewports wider than 1200 px also open its day. Selecting a visible day SHALL NOT move the calendar; selecting one outside the shown period SHALL show its week. When midnight passes while the page is open, today's mark SHALL move to the new day, and a calendar that shows today SHALL keep following it.

#### Scenario: Navigate and reload
- **WHEN** a user moves to the next month, selects Anna, and reloads the page
- **THEN** the same month, view, and member filter are shown

#### Scenario: Select a day in another row
- **WHEN** a user selects 30 October while the week of 14 October is centered, and reloads the page
- **THEN** 30 October is selected and the week of 14 October is centered before and after the reload

#### Scenario: Return to today
- **WHEN** a user has moved to March and activates Today
- **THEN** the current week is centered again and today is selected

#### Scenario: Return to today on the tablet
- **WHEN** a user has moved to March at 1200 px or less and activates Today
- **THEN** the current week is centered again and no sheet covers the calendar

#### Scenario: New week begins
- **WHEN** the calendar is open on today and Sunday turns into Monday
- **THEN** Monday is marked as today and its week is centered without a reload

#### Scenario: Empty period
- **WHEN** the visible period has no appointments
- **THEN** the grid is shown with a notice that there are no appointments

#### Scenario: Change the period on a slow connection
- **WHEN** a user moves to the next month and its appointments are still loading
- **THEN** the page keeps its layout and announces that appointments are loading

### Requirement: Users can view the whole family or one member
The page SHALL provide a labeled filter as a group of buttons with the whole family and each family member. The whole family SHALL be a compact icon button, no larger than a member's marker button, with the tooltip and accessible name "Whole family". Members SHALL be shown with color marker, initials, and name. At 1200 px or less, the filter SHALL be one button in the bar that shows the selected member's initials in their color, or those of several members for the whole family with the number of those who do not fit; its accessible name SHALL say what is selected. It SHALL open the group of options with their names, which closes after a choice, a press outside, or Escape. Exactly one option SHALL be selected and exposed as such. With a member selected, only that member's appointments SHALL be shown; general appointments SHALL be shown only with the whole family selected. Outside the narrow month's day markers and the summaries of compact weeks, every appointment SHALL show its title and its time or, in lists and the week view, "All day"; in the month view, days narrower than 110 px MAY show the title alone. Membership SHALL never depend on color alone: rows in the day panel and the agenda SHALL name the participants as visible text, or say "Whole family" when all members of a family with more than two take part, or "General" for a general appointment, and the accessible name of every appointment that can be opened SHALL list each participant or say that it is general. Without any family members, the calendar SHALL be fully usable for general appointments and SHALL offer a link to add members in the settings.

#### Scenario: Filter by member
- **WHEN** a user selects Anna in the filter
- **THEN** the calendar and the selected day show only appointments Anna participates in and Anna's button is marked as selected

#### Scenario: Filter on the tablet
- **WHEN** a user presses the family's initials in the bar at 1200 px or less and chooses Anna
- **THEN** the choice closes, the button shows Anna's initials in her color, and the calendar shows only her appointments

#### Scenario: Large family
- **WHEN** the family has six members and the whole family is selected on the tablet
- **THEN** the button shows as many initials as fit and the number of the others, and its size stays the same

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
- **THEN** "New appointment" is available, general appointments are shown, and the page links to adding members in the settings

#### Scenario: General appointment with a member selected
- **WHEN** a user selects Anna while a general appointment lies in the shown period
- **THEN** the general appointment is not shown, and it appears again with the whole family selected

#### Scenario: General appointment without color perception
- **WHEN** the color of general appointments is also Anna's color
- **THEN** the row in the day panel says "General" for the one and "Anna" for the other

### Requirement: Summaries of a day include general appointments
Where a day shows one marker per member instead of its appointments, in the narrow month, the narrow week's row of days, and compact weeks, a day with general appointments SHALL also show one marker in their color, after those of the members. Where the day's accessible name lists the members, it SHALL also say "general".

#### Scenario: Narrow month
- **WHEN** a day has an appointment of Anna and two general appointments below 600 px
- **THEN** it shows Anna's marker and one marker for general appointments, and its accessible name gives three appointments, Anna, and general

#### Scenario: Only general appointments
- **WHEN** a day has nothing but general appointments
- **THEN** its marker shows that the day is not free
