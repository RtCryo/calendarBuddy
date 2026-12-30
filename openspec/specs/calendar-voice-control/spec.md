# calendar-voice-control Specification

## Purpose
Defines calendarBuddy's part of the root capability `homebuddy-voice`: its MCP tools, previews, and embedded voice button.

## Requirements

### Requirement: calendar-api publishes calendar tools over MCP
`calendar-api` SHALL serve an MCP endpoint at `/mcp` as `homebuddy-voice` requires, with these tools, each acting for the account of the token: `get_context`, `find_appointments` (up to 100 days, optional text and member), `create_appointment`, `update_appointment` (one appointment or occurrence), `update_appointment_series`, `delete_appointments`, `create_family_member`, `update_family_member`, `remove_family_member`, and `set_general_color`. The member removal, the series update, and the deletion SHALL declare a preview as critical actions; `create_appointment` SHALL declare a preview as a review; the other data-changing tools SHALL declare `none`. Every parameter schema SHALL reject unknown properties. Tools SHALL apply the rules of the REST API, return its error messages, and count in the same business metrics.

#### Scenario: Tool list
- **WHEN** a client with a valid token lists the tools
- **THEN** it receives the tools and previews above with strict schemas, annotations, and confirmation declarations

#### Scenario: Without a token
- **WHEN** `/mcp` is called without a valid token for `calendarbuddy`
- **THEN** it answers 401

#### Scenario: Another account's appointment
- **WHEN** a tool is called with another account's appointment id
- **THEN** it answers not found and nothing changes

### Requirement: Times are local to the account
Tools SHALL take and return timed values as `YYYY-MM-DDTHH:mm` in the account's time zone. A time skipped by daylight saving SHALL be rejected with an explanation, and a time that occurs twice SHALL mean the earlier one.

#### Scenario: Skipped time
- **WHEN** an appointment is created at 02:30 on the day `Europe/Berlin` changes to summer time
- **THEN** nothing is stored and the error explains that this time does not exist

### Requirement: Defaults and partial changes
Without an end, a timed appointment SHALL last one hour. Without participants, or with an empty list, a new appointment SHALL be general, regardless of the number of members. In an update, an omitted field SHALL stay unchanged and an empty value SHALL clear it, merged in one transaction. A new start without an end SHALL keep the appointment's length.

#### Scenario: One member
- **WHEN** an appointment is created without participants in a family with one member
- **THEN** it is stored as a general appointment and not for that member, ending one hour after its start

#### Scenario: No or several members
- **WHEN** an appointment is created without participants in a family without members or with several
- **THEN** it is stored as a general appointment without an error or a question

#### Scenario: Rename only
- **WHEN** an update carries only a new title
- **THEN** all other values stay, including the participants

#### Scenario: Make an appointment general
- **WHEN** an update carries an empty list of participants
- **THEN** the appointment becomes general and all other values stay

### Requirement: Series changes match the UI
`update_appointment_series` SHALL give the same result as choosing all occurrences in the UI for the same edit of one occurrence. Its preview SHALL say when the change discards individually changed or deleted occurrences.

#### Scenario: Title of a later occurrence
- **WHEN** the title is changed through an occurrence weeks after the start
- **THEN** the series keeps its start and every occurrence shows the new title

#### Scenario: Time change resets exceptions
- **WHEN** the preview describes a time change of a series with a moved occurrence
- **THEN** it says that individual changes will be discarded

### Requirement: Previews describe and bind critical actions
Each critical tool SHALL have a read-only preview returning a title, one item per affected record with its stored title, date, and time, the consequences, and the arguments the real tool will run with, including the current versions, or for a member removal the current removal counts. The real tool SHALL reject a record that changed since.

#### Scenario: Delete several
- **WHEN** the preview is asked for three appointments
- **THEN** it lists all three with scope and changes nothing

#### Scenario: Changed meanwhile
- **WHEN** a previewed appointment is changed before the deletion runs
- **THEN** it is not deleted and the result says that it changed

#### Scenario: Member removal impact changed
- **WHEN** an appointment of the member is added after the preview
- **THEN** the removal is rejected and nothing is deleted

### Requirement: The UI embeds the voice button
Signed-in pages SHALL show `homebuddy-voice`, registered as `calendarbuddy`; the sign-in pages SHALL NOT. The UI SHALL proxy `/voice/` to voiceBuddy, offer the page action `show_calendar` (date, view, member), whose date SHALL become the selected day, center its week, and open the day if it is closed, reload the current page's data after a voice change without closing an open dialog or editor or losing its input, and follow its normal sign-in flow when voice control reports an expired sign-in. It SHALL work unchanged when voiceBuddy is not available.

The button SHALL float at the lower right on every signed-in page. calendarBuddy SHALL set its distances, so that it lies within the lower right corner of the day panel on viewports wider than 1200 px, and SHALL take over keeping content clear of it instead of leaving an empty strip at the end of the page: the end of every scrolling area under the button SHALL have enough room to move its last control out from under it.

#### Scenario: Change appears
- **WHEN** an appointment is created by voice while the calendar is open
- **THEN** it appears without a page reload

#### Scenario: Open dialog
- **WHEN** data changes by voice while the editor has unsaved input in the dialog or the day panel
- **THEN** the editor stays open with that input

#### Scenario: Show another date while editing
- **WHEN** the assistant shows another date while the editor in the day panel has unsaved input
- **THEN** the calendar moves to that date and the editor stays open with its input

#### Scenario: No empty strip
- **WHEN** a user opens the calendar at 1440 by 900 px with voice control on
- **THEN** the calendar and the day panel reach to the lower end of the window, and the button lies over the free end of the panel

#### Scenario: Editor under the button
- **WHEN** the editor is open in the day panel
- **THEN** Save and Cancel are not covered by the button

#### Scenario: voiceBuddy stopped
- **WHEN** voiceBuddy is not running
- **THEN** the UI starts and works, shows no button, and shows no error

### Requirement: General appointments are controlled by voice
The descriptions of the tools SHALL tell the assistant to leave the participants out when the user names nobody, without asking who takes part, and to ask when the user means a person who cannot be matched to a member. They SHALL distinguish a general appointment from one of the whole family, in which every member takes part. Every result that describes an appointment SHALL say whether it is general. General appointments SHALL be found, changed, repeated, and deleted with the same tools, previews, and confirmations as all others.

`set_general_color` SHALL store the color of general appointments under the rules of the API and SHALL need no confirmation. `get_context` SHALL return the current one. An open page SHALL show the new color without a reload.

#### Scenario: Nobody named
- **WHEN** a user in a family with several members says "create an appointment tomorrow at ten, chimney sweep"
- **THEN** a general appointment is created without a question about who takes part, and appears in the open calendar

#### Scenario: Unknown person
- **WHEN** a user says "dentist for Maria tomorrow at nine" and no member is called Maria
- **THEN** the assistant asks who is meant, and no general appointment is created

#### Scenario: For the whole family
- **WHEN** a user asks for an appointment for the whole family
- **THEN** it is created with every member as participant and is not general

#### Scenario: Assign later
- **WHEN** a user says "the chimney sweep is for Ben" about a general appointment
- **THEN** Ben becomes its only participant

#### Scenario: Delete
- **WHEN** a user asks to delete a general appointment
- **THEN** it is deleted only after the user confirms in the window on screen

#### Scenario: Change the color
- **WHEN** a user says "make general appointments teal" while the calendar is open
- **THEN** the color is stored for the family and the general appointments in the open calendar become teal

### Requirement: New appointments are reviewed before they are stored
`create_appointment` SHALL have the read-only preview `preview_create_appointment` with the same parameters. The preview SHALL store nothing, SHALL NOT count as a creation in the business metrics, and SHALL reject every input that the creation would reject, with the same message.

It SHALL describe the appointment as it would be stored, including values that calendarBuddy fills in: the title; the date with weekday, start, and end in the account's time zone, or the days of an all-day appointment; the names of the participants, or "General" for a general appointment; the repetition with its end; the location; and the complete notes. A repetition, location, or notes that the appointment does not have SHALL be left out. The preview SHALL bind the arguments so that the creation stores exactly what was described, or fails when that is no longer possible.

#### Scenario: Complete description
- **WHEN** the preview is asked for a weekly appointment with a location, notes, and two participants
- **THEN** it returns all of these with labels, and the calendar is unchanged

#### Scenario: Filled-in values
- **WHEN** the preview is asked for an appointment at 15:15 without an end or participants in a family with one member
- **THEN** it shows the time from 15:15 to 16:15 and "General", and not this member

#### Scenario: Member added meanwhile
- **WHEN** a member is added after the preview of a general appointment and the appointment is then created with the bound arguments
- **THEN** it is stored as general, as it was shown

#### Scenario: Participant removed meanwhile
- **WHEN** a participant is removed after the preview
- **THEN** the creation fails with a message, and nothing is stored

#### Scenario: Invalid input
- **WHEN** the preview is asked for an appointment whose end is before its start
- **THEN** it returns the message of the REST API
