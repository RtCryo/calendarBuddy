# Spec Delta

## ADDED Requirements

### Requirement: Summaries of a day include general appointments
Where a day shows one marker per member instead of its appointments, in the narrow month, the narrow week's row of days, and compact weeks, a day with general appointments SHALL also show one marker in their color, after those of the members. Where the day's accessible name lists the members, it SHALL also say "general".

#### Scenario: Narrow month
- **WHEN** a day has an appointment of Anna and two general appointments at 680 px or less
- **THEN** it shows Anna's marker and one marker for general appointments, and its accessible name gives three appointments, Anna, and general

#### Scenario: Only general appointments
- **WHEN** a day has nothing but general appointments
- **THEN** its marker shows that the day is not free

## MODIFIED Requirements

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

### Requirement: Users can view the whole family or one member
The page SHALL provide a labeled filter as a group of buttons with the whole family and each family member. The whole family SHALL be a compact icon button, no larger than a member's marker button, with the tooltip and accessible name "Whole family". Members SHALL be shown with color marker, initials, and name; at 680 px or less a member's button MAY show the marker with initials and keep the name as accessible name. Exactly one option SHALL be selected and exposed as such. With a member selected, only that member's appointments SHALL be shown; general appointments SHALL be shown only with the whole family selected. Outside the narrow month's day markers and the summaries of compact weeks, every appointment SHALL show its title and its time or, in lists and the week view, "All day". Membership SHALL never depend on color alone: rows in the day panel and the agenda SHALL name the participants as visible text, or say "Whole family" when all members of a family with more than two take part, or "General" for a general appointment, and the accessible name of every appointment that can be opened SHALL list each participant or say that it is general. Without any family members, the calendar SHALL be fully usable for general appointments and SHALL offer a link to add members in the settings.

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
