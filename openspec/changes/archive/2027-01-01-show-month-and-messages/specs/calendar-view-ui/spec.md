# Spec Delta

## MODIFIED Requirements

### Requirement: Users navigate periods and the state is shareable
The page SHALL show the visible period as its heading, and provide previous, next, and Today actions and a view switcher whose options are icons with a tooltip and an accessible name on viewports wider than 1200 px and words otherwise. The view, the selected day, the shown period, the member filter, and whether the day is closed SHALL be kept in the URL so that reloads, browser history, and copied links restore the same calendar. While another period or filter loads, the previous calendar SHALL stay visible with a loading status. Loading and error states SHALL follow the design system. An empty period SHALL be announced to assistive technology, SHALL NOT look like a loading failure, and SHALL NOT be explained by a visible text in the month and week views.

Previous and next SHALL move by one month in the month view, by one week in the week view, and by 30 days in the agenda, and move the selected day along. In the month view, Page Up and Page Down on a day, and on viewports wider than 1200 px the mouse wheel over the grid while the page itself does not scroll, SHALL move by one month and keep the selected day; one push of the wheel SHALL NOT move by more than one month. At 1200 px or less, a horizontal swipe over the calendar SHALL do the same as previous and next. Today SHALL select today and show its period, and on viewports wider than 1200 px also open its day. Selecting a visible day SHALL NOT move the calendar; selecting one outside the shown period SHALL show its period. When midnight passes while the page is open, today's mark SHALL move to the new day, and a calendar that shows today SHALL keep following it.

#### Scenario: Navigate and reload
- **WHEN** a user moves to the next month, selects Anna, and reloads the page
- **THEN** the same month, view, and member filter are shown

#### Scenario: Select a day in another row
- **WHEN** a user selects 1 November in the last week of October, and reloads the page
- **THEN** 1 November is selected and October is shown before and after the reload

#### Scenario: Return to today
- **WHEN** a user has moved to March and activates Today
- **THEN** the current month is shown again and today is selected

#### Scenario: Return to today on the tablet
- **WHEN** a user has moved to March at 1200 px or less and activates Today
- **THEN** the current month is shown again and no sheet covers the calendar

#### Scenario: New week begins
- **WHEN** the calendar is open on today and Sunday turns into Monday
- **THEN** Monday is marked as today and its month is shown without a reload

#### Scenario: Empty period
- **WHEN** the visible period has no appointments
- **THEN** the empty grid is shown without a visible notice, and assistive technology is told that there are no appointments

#### Scenario: Change the period on a slow connection
- **WHEN** a user moves to the next month and its appointments are still loading
- **THEN** the page keeps its layout and announces that appointments are loading

#### Scenario: Swipe on the tablet
- **WHEN** a user swipes to the left over the month at 1200 px or less
- **THEN** the next month is shown, as with the next button

### Requirement: Users can view the whole family or one member
The page SHALL provide a labeled filter as a group of buttons with the whole family and each family member. The whole family SHALL be a compact icon button, no larger than a member's marker button, with the tooltip and accessible name "Whole family". Members SHALL be shown with color marker, initials, and name. At 1200 px or less, the filter SHALL be one button in the bar that shows the selected member's initials in their color, or those of several members for the whole family with the number of those who do not fit; its accessible name SHALL say what is selected. It SHALL open the group of options with their names, which closes after a choice, a press outside, or Escape. Exactly one option SHALL be selected and exposed as such. With a member selected, only that member's appointments SHALL be shown; general appointments SHALL be shown only with the whole family selected. Outside the narrow month's day markers, every appointment SHALL show its title and its time or, in lists and the week view, "All day"; in the month view, days narrower than 110 px MAY show the title alone. Membership SHALL never depend on color alone: rows in the day panel and the agenda SHALL name the participants as visible text, or say "Whole family" when all members of a family with more than two take part, or "General" for a general appointment, and the accessible name of every appointment that can be opened SHALL list each participant or say that it is general. Without any family members, the calendar SHALL be fully usable for general appointments; the messages of `workspace-shell-ui`, not the calendar, SHALL lead to adding members.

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
- **THEN** "New appointment" is available, general appointments are shown, and a message leads to adding members in the settings

#### Scenario: General appointment with a member selected
- **WHEN** a user selects Anna while a general appointment lies in the shown period
- **THEN** the general appointment is not shown, and it appears again with the whole family selected

#### Scenario: General appointment without color perception
- **WHEN** the color of general appointments is also Anna's color
- **THEN** the row in the day panel says "General" for the one and "Anna" for the other

### Requirement: Summaries of a day include general appointments
Where a day shows one marker per member instead of its appointments, in the narrow month and the narrow week's row of days, a day with general appointments SHALL also show one marker in their color, after those of the members. Where the day's accessible name lists the members, it SHALL also say "general".

#### Scenario: Narrow month
- **WHEN** a day has an appointment of Anna and two general appointments below 600 px
- **THEN** it shows Anna's marker and one marker for general appointments, and its accessible name gives three appointments, Anna, and general

#### Scenario: Only general appointments
- **WHEN** a day has nothing but general appointments
- **THEN** its marker shows that the day is not free

### Requirement: The calendar fits smaller windows
At 1200 px or less, the calendar page SHALL consist of one line at the top, the calendar over the whole width, and one bar at the lower end. The month and week views SHALL fill the height between them, and the page SHALL NOT scroll in windows at least 560 px high, or at least 640 px high at 680 px or less. The hourly grid SHALL still scroll within its own region. In lower windows, or when a notice needs room, the page SHALL scroll behind the bar instead of making days smaller than their least height, and every day SHALL be movable out from behind the bar.

The line at the top SHALL show the period at the left and the current weather and time at the right.

#### Scenario: Tablet across
- **WHEN** the month is shown in a window of 961 × 601 px
- **THEN** all weeks of the month, the line, and the bar are visible without scrolling, and every day has room for two rows of appointments, also in a month of six weeks

#### Scenario: Tablet upright
- **WHEN** the month is shown in a window of 601 × 961 px
- **THEN** all weeks of the month, the line, and the bar are visible without scrolling, and the days show the titles of their appointments

#### Scenario: Week on the tablet
- **WHEN** the week view is shown in a window of 961 × 601 px
- **THEN** the page does not scroll, and the hours scroll within the grid

#### Scenario: Phone held across
- **WHEN** the month is shown in a window of 800 × 360 px
- **THEN** the page scrolls and every day and control can be reached

### Requirement: One bar holds the controls of smaller windows
At 1200 px or less, the bar SHALL hold all controls of the calendar page as icons without a visible text, each with an accessible name and a tooltip, in groups with clearly more room between them than within them: the menu button; the member filter; previous, Today, and next; the view switch; and "New appointment". Today SHALL show the number of the current day. The selected view SHALL be marked by its background and exposed as pressed.

The voice button SHALL stand in the middle of the bar, larger than the other controls, and SHALL NOT cover a day, an appointment, or a control in its resting state.

Where the width does not suffice for one row, the bar SHALL have two: period and views in the first, the other controls and the voice button in the second. It SHALL fit without sideways scrolling from 320 px, and changing the period, view, or filter SHALL NOT move or resize its controls.

#### Scenario: Bar across
- **WHEN** the calendar is shown in a window of 961 px
- **THEN** all controls are icons in one row, and the three views stand side by side

#### Scenario: Bar upright
- **WHEN** the calendar is shown in a window of 601 px and the user presses Week in the bar
- **THEN** the week is shown, Week is marked, and nothing in the bar has moved

#### Scenario: Phone
- **WHEN** the calendar is shown in a window of 360 px
- **THEN** the bar has two rows, and every control has a target of at least 44 by 44 px

#### Scenario: Voice button
- **WHEN** the voice button is shown on the calendar page in either orientation of the tablet
- **THEN** it stands in the middle of the bar, and the last day of the last week is fully visible and can be pressed

#### Scenario: No voice service
- **WHEN** voiceBuddy is not available
- **THEN** the other controls stand at the same place as with the voice button

## REMOVED Requirements

### Requirement: The calendar offers month, week, and agenda views

**Reason**: The month view no longer shows compact weeks or five weeks around a centered one.

**Migration**: Replaced by "The calendar offers a month, a week, and an agenda view", which keeps the week and agenda views as they were.

## ADDED Requirements

### Requirement: The calendar offers a month, a week, and an agenda view
The `/calendar` page SHALL provide month, week, and agenda views with weeks starting on Monday. The month view SHALL be the default on every viewport. Today SHALL be indicated by text or accessible name as well as visual emphasis.

The month view SHALL show the whole weeks that the shown month touches, four to six, and no others. All weeks SHALL have the same height and together fill the height of the calendar, whatever their number. Days of the previous and the next month in the first and last week SHALL be paler than those of the month, and the first of them in its week SHALL name its month.

At 600 px or more, weeks SHALL show as many appointments per day as fit; the "+N more" control counts as one of these rows. Where fewer than two rows would fit, the rows SHALL be lower. An all-day appointment or one touching several days SHALL be one continuous bar per week across its days. When a day has more appointments than fit, its last row SHALL be a "+N more" control that selects the day. Appointments in the cells of the month view SHALL be for reading only: activating one SHALL select the day under it, and the appointment SHALL be opened from the day's list. Below 600 px, the month view SHALL instead show a marker per participating member under the day number, and each day's accessible name SHALL give the number of appointments and the members.

The week view SHALL show an all-day row and an hourly grid that scrolls within its own region and initially shows 07:00; overlapping timed appointments SHALL be laid out side by side, and the current time SHALL be marked on today. At 680 px or less, the week view SHALL show the week's seven days with member markers and the hourly grid of the selected day only.

The agenda view SHALL list 30 days grouped by day and omit days without appointments. An appointment over several days SHALL be listed on each of them with its last day, and the current time SHALL be marked between today's past appointments and those that are running or still to come; a running one that ends today SHALL say how long it still lasts, and a running timed one SHALL be darker from the left by the share of its time that has passed.

#### Scenario: Open the calendar
- **WHEN** a signed-in user opens `/calendar` on Wednesday, 14 October 2026 on a wide viewport
- **THEN** the five weeks from 28 September to 1 November are shown, all of the same height, the days of September and November are paler, and today is marked and no day is selected

#### Scenario: Month of six weeks
- **WHEN** a user opens May 2027
- **THEN** the six weeks from 26 April to 6 June are shown without scrolling

#### Scenario: Month of four weeks
- **WHEN** a user opens February 2027
- **THEN** the four weeks from 1 to 28 February are shown, and no day of another month

#### Scenario: Busy day in month view
- **WHEN** a day has more appointments than fit in month view on a wide viewport
- **THEN** the last row says how many more there are, and activating it selects the day, which lists all of them

#### Scenario: Activate an appointment in a cell
- **WHEN** a user activates an appointment in a month cell
- **THEN** its day is selected, the panel lists the appointment, and no details open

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
