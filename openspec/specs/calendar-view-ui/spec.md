# calendar-view-ui Specification

## Purpose
Presents the family's appointments as a calendar for the whole family or one member and lets the user create, inspect, edit, and delete appointments.

## Requirements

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

### Requirement: Users create, inspect, edit, and delete appointments in a dialog
Selecting an appointment SHALL open its details with title, time, repeat rule, participants, location, and notes, and Edit and Delete actions. Details, editor, and their follow-up steps SHALL open in the day panel on viewports wider than 1200 px and in the shared dialog otherwise.

The "New appointment" button SHALL be the only control that starts a new appointment. It SHALL open the editor on the selected day, or on today when the day is closed, starting at the next full hour (23:00 at the latest) if that day is today and at 09:00 otherwise, with a length of one hour. With a member filter active, that member SHALL be preselected; otherwise nobody SHALL be, also in a family with one member. Activating a day or time slot SHALL only select the day.

The editor SHALL provide title, date, start and end time, participants, and an all-day option directly, and an end date, repeat, location, and notes on demand; those that have a value SHALL be visible when editing. Participants SHALL be optional: while nobody is chosen, the editor SHALL say that the appointment will be general, and saving SHALL create a general appointment. The details of a general appointment SHALL say "General" in place of participants. Changing the start SHALL keep the length. The editor SHALL validate required fields and date order inline and disable submission while saving. Delete SHALL require confirmation. After success the calendar SHALL refresh; after a 409 conflict the UI SHALL explain that the appointment changed and offer to reload it. Closing the dialog SHALL return focus to its opener.

#### Scenario: Create from an empty day
- **WHEN** a user selects the empty day 2026-11-12 while Ben is selected in the filter and activates "New appointment"
- **THEN** the editor opens with 2026-11-12 as date and Ben as participant

#### Scenario: Activate an empty slot
- **WHEN** a user activates an empty day in the month or an empty hour in the week
- **THEN** that day becomes the selected day and no editor opens

#### Scenario: Move the start
- **WHEN** an appointment lasts from 09:00 to 10:30 and the user changes the start to 14:00
- **THEN** the end becomes 15:30

#### Scenario: Appointment past midnight
- **WHEN** a user adds an end date on the next day and saves 22:00 to 01:00
- **THEN** the appointment is saved with a length of three hours

#### Scenario: Validation in the editor
- **WHEN** a user saves without a title or with an end before the start
- **THEN** the editor shows the errors next to the fields and sends no request

#### Scenario: Delete an appointment
- **WHEN** a user deletes an appointment and confirms
- **THEN** the appointment disappears from the calendar and focus returns to a sensible place in the calendar

#### Scenario: Two devices edit the same appointment
- **WHEN** an appointment was changed on another device after it was opened and the user saves
- **THEN** the UI explains that the appointment changed and offers to reload it without losing the calendar view

#### Scenario: Keyboard use
- **WHEN** a user navigates days and appointments with the keyboard
- **THEN** every day, appointment, and control is reachable with visible focus and an accessible name including date and title for days and appointments

#### Scenario: Save without participants
- **WHEN** a user enters the title `Chimney sweep`, chooses nobody, and saves
- **THEN** the appointment is saved as general and appears in the color of general appointments

#### Scenario: Assign a general appointment
- **WHEN** a user edits a general appointment, chooses Ben, and saves
- **THEN** it belongs to Ben and has his color

#### Scenario: General occurrence of a member's series
- **WHEN** one occurrence of Anna's series is general and a user changes only its title and chooses all occurrences
- **THEN** the series has the new title and still belongs to Anna

### Requirement: Users create and change repeating appointments in the editor
The editor SHALL offer a Repeat selector with Does not repeat, Daily, Weekly, Monthly, and Yearly, an interval field, weekday toggles for weekly repeats preselecting the start's weekday, and an end choice of Never, On date, or After a number of occurrences, with inline validation. Occurrences of a series SHALL show a repeat indicator with accessible text in chips, agenda rows, and details. Saving or deleting an occurrence of a series SHALL first ask whether to apply the change to this occurrence or all occurrences, defaulting to this occurrence. Before saving a schedule change to all occurrences, the UI SHALL warn that individually changed or deleted occurrences will be reset.

#### Scenario: Create a weekly repeat
- **WHEN** a user chooses Weekly, selects Tuesday and Thursday, and ends on a date
- **THEN** the saved series appears on those weekdays in month, week, and agenda views with a repeat indicator

#### Scenario: Choose the scope of a change
- **WHEN** a user saves a change to an occurrence of a series
- **THEN** the UI asks for this occurrence or all occurrences before sending the request, and canceling the choice sends nothing

#### Scenario: Warn before resetting exceptions
- **WHEN** a user changes the start time of all occurrences of a series that has a moved occurrence
- **THEN** the UI warns that individual changes will be reset and saves only after confirmation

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

### Requirement: The week view is one aligned grid
In the week view, the header, the all-day row, and the hourly grid SHALL have the same column edges at every viewport width, whether or not the browser reserves space for a scrollbar. Lines between the days SHALL run through all three parts. The lines between days and hours SHALL be visible on every day background the family can choose. Focus outlines in the header and the all-day row SHALL be fully visible.

#### Scenario: Visible scrollbar
- **WHEN** a user opens the week view in a browser whose scrollbar takes up space
- **THEN** the left and right edges of today's background are at the same position in the header, the all-day row, and the hours

#### Scenario: Overlay scrollbar
- **WHEN** a user opens the week view in a browser whose scrollbar takes up no space
- **THEN** the columns line up and no empty strip appears at the right

#### Scenario: Lines on a tinted day
- **WHEN** today or a past day has a tinted background
- **THEN** the hour lines continue across that day

#### Scenario: Keyboard focus in the header
- **WHEN** a user moves focus to a day in the week's header
- **THEN** the whole focus outline is visible

### Requirement: Appointments have the colors of their members
In the month, week, and agenda views and in the day panel, an appointment SHALL be filled with the full color of its participating member and have white text. It SHALL NOT show initials or an "All" marker. An appointment of several members, including one of the whole family, SHALL be divided into equal parts with slanted borders, one for each different member color in the family's order, separated by a thin white line. Members who share a color SHALL share one part. A general appointment SHALL be filled with the color the family chose for general appointments, without a division. An appointment that has participants of whom none is known to the page SHALL be graphite and SHALL NOT be called general.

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

#### Scenario: General appointment
- **WHEN** the family chose teal for general appointments and `Chimney sweep` has no participants
- **THEN** it is teal with white text in all views and the day panel, and once it has ended it is white with a teal outline

#### Scenario: Unknown participant
- **WHEN** the only participant of an appointment was added after the page loaded the members
- **THEN** the appointment is graphite, also if the family chose teal for general appointments, and does not say "General"

### Requirement: Summaries of a day include general appointments
Where a day shows one marker per member instead of its appointments, in the narrow month, the narrow week's row of days, and compact weeks, a day with general appointments SHALL also show one marker in their color, after those of the members. Where the day's accessible name lists the members, it SHALL also say "general".

#### Scenario: Narrow month
- **WHEN** a day has an appointment of Anna and two general appointments below 600 px
- **THEN** it shows Anna's marker and one marker for general appointments, and its accessible name gives three appointments, Anna, and general

#### Scenario: Only general appointments
- **WHEN** a day has nothing but general appointments
- **THEN** its marker shows that the day is not free

### Requirement: Open pages keep themselves current
calendarBuddy implements the board readiness of the root capability [`homebuddy-android`](https://github.com/RtCryo/homeBuddy/blob/main/openspec/specs/homebuddy-android/spec.md). While a signed-in page is visible, it SHALL read the data it shows again about every 60 seconds, and once when it becomes visible again. A hidden page SHALL NOT read. Reading again SHALL NOT close a dialog or the editor, lose typed input, or change the shown period, view, filter, or selected day. An appointment whose details or editor are already open SHALL keep what it showed when it was opened.

When such a read fails, the page SHALL keep what it shows, without an error, and SHALL try again at the next occasion. A page that could not be loaded at all SHALL show its data once a later read succeeds. An older answer SHALL NOT replace a newer one.

#### Scenario: Added on another device
- **WHEN** the calendar is open and visible and an appointment of the shown period is added on another device
- **THEN** it appears within two minutes without any action on this page

#### Scenario: While typing
- **WHEN** data changed on another device while the editor has unsaved input
- **THEN** the calendar shows the change and the editor stays open with its input

#### Scenario: Hidden page
- **WHEN** the page is hidden for ten minutes and then shown again
- **THEN** it reads nothing while hidden and reads once when it is shown

#### Scenario: Server restarts
- **WHEN** a read fails while the calendar is shown
- **THEN** the appointments stay visible, and changes appear with the next successful read

#### Scenario: Open removal question
- **WHEN** a read fails while Settings asks whether to remove a member
- **THEN** the question and the list of members stay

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
