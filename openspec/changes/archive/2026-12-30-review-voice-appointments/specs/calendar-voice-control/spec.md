# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
