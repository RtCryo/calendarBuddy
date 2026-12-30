# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: calendar-api publishes calendar tools over MCP
`calendar-api` SHALL serve an MCP endpoint at `/mcp` as `homebuddy-voice` requires, with these tools, each acting for the account of the token: `get_context`, `find_appointments` (up to 100 days, optional text and member), `create_appointment`, `update_appointment` (one appointment or occurrence), `update_appointment_series`, `delete_appointments`, `create_family_member`, `update_family_member`, `remove_family_member`, and `set_general_color`. The member removal, the series update, and the deletion SHALL declare a preview; the other data-changing tools SHALL declare `none`. Every parameter schema SHALL reject unknown properties. Tools SHALL apply the rules of the REST API, return its error messages, and count in the same business metrics.

#### Scenario: Tool list
- **WHEN** a client with a valid token lists the tools
- **THEN** it receives the tools and previews above with strict schemas, annotations, and confirmation declarations

#### Scenario: Without a token
- **WHEN** `/mcp` is called without a valid token for `calendarbuddy`
- **THEN** it answers 401

#### Scenario: Another account's appointment
- **WHEN** a tool is called with another account's appointment id
- **THEN** it answers not found and nothing changes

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
