# calendar-voice-control Specification

## Purpose
Defines calendarBuddy's part of the root capability `homebuddy-voice`: its MCP tools, previews, and embedded voice button.

## Requirements

### Requirement: calendar-api publishes calendar tools over MCP
`calendar-api` SHALL serve an MCP endpoint at `/mcp` as `homebuddy-voice` requires, with these tools, each acting for the account of the token: `get_context`, `find_appointments` (up to 100 days, optional text and member), `create_appointment`, `update_appointment` (one appointment or occurrence), `update_appointment_series`, `delete_appointments`, `create_family_member`, `update_family_member`, and `remove_family_member`. The last one, the series update, and the deletion SHALL declare a preview; the other data-changing tools SHALL declare `none`. Every parameter schema SHALL reject unknown properties. Tools SHALL apply the rules of the REST API, return its error messages, and count in the same business metrics.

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
Without an end, a timed appointment SHALL last one hour. Without participants, the only member SHALL be used; with several members the tool SHALL fail asking which one, and without members it SHALL say that a member must be created first. In an update, an omitted field SHALL stay unchanged and an empty value SHALL clear it, merged in one transaction. A new start without an end SHALL keep the appointment's length.

#### Scenario: One member
- **WHEN** an appointment is created without participants in a family with one member
- **THEN** it is stored for that member, ending one hour after its start

#### Scenario: Rename only
- **WHEN** an update carries only a new title
- **THEN** all other values stay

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
