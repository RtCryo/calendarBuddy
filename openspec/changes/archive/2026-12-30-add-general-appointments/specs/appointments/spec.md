# Spec Delta

## MODIFIED Requirements

### Requirement: Users manage private appointments
The system SHALL let an authenticated user create, read, update, and delete only their own appointments through `/api/appointments`. An appointment SHALL have a title trimmed to 1 to 200 characters, optional location up to 200 characters, optional notes up to 2000 characters, and any number of participants that are members of the same account. An appointment without participants SHALL be a general appointment, which belongs to the family as a whole. The list of participants SHALL always be sent; an empty list SHALL mean a general appointment, and a missing one SHALL be invalid, so that participants are never removed by accident. Invalid input SHALL be rejected with 400 and field errors; ids of another account SHALL be answered with 404. No rejected request SHALL change data.

#### Scenario: Create an appointment for one member
- **WHEN** a user creates `Dentist` for member Anna on 2026-11-10 from 09:00 to 09:30
- **THEN** the appointment is saved with Anna as its only participant

#### Scenario: Create an appointment for several members
- **WHEN** a user creates `Parents' evening` for two members
- **THEN** the appointment is saved once and belongs to both members

#### Scenario: Create a general appointment
- **WHEN** a user submits `Chimney sweep` with an empty list of participants
- **THEN** the appointment is saved without participants, also in a family that has no members

#### Scenario: Make an appointment general
- **WHEN** a user updates Anna's appointment with an empty list of participants
- **THEN** it becomes a general appointment and keeps its other values

#### Scenario: Occurrence of a general series
- **WHEN** a user adds Ben to one occurrence of a repeating general appointment
- **THEN** only that occurrence belongs to Ben and all others stay general

#### Scenario: Reject an appointment without participants
- **WHEN** a client submits an appointment in which the list of participants is missing, not empty
- **THEN** the system returns 400 and changes nothing

#### Scenario: Reject a foreign participant
- **WHEN** a user submits a participant id belonging to another account
- **THEN** the system rejects the request without revealing that member

### Requirement: Appointments can be queried by period and member
`GET /api/appointments` SHALL accept a date range `from` (inclusive) and `to` (exclusive) in the account time zone of at most 100 days and an optional `memberId`. It SHALL return one item per own one-off appointment and per repeating occurrence that overlaps the range, with participants, ordered by start and then title. Each item SHALL identify its appointment, its occurrence date, and whether it belongs to a series. With `memberId`, it SHALL return only items that member participates in, and therefore no general appointments. A larger or inverted range SHALL be rejected with 400.

#### Scenario: Query the whole family for a month view
- **WHEN** the UI requests the range covering the visible weeks of November 2026 without `memberId`
- **THEN** all family appointments overlapping those weeks are returned, including ones that started earlier

#### Scenario: Query one member
- **WHEN** the UI requests the same range with Anna's `memberId`
- **THEN** only appointments with Anna as a participant are returned, including shared ones

#### Scenario: General appointments in a query
- **WHEN** the range contains a general appointment
- **THEN** it is returned with an empty list of participants without `memberId`, and not returned with one
