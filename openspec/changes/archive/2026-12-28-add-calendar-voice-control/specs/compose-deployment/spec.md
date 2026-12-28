# Spec Delta

## MODIFIED Requirements

### Requirement: calendarBuddy network membership
`calendarbuddy-postgres` SHALL join only `calendarbuddy-backend`, with the alias `postgres`. `calendarbuddy-calendar-api` SHALL join `calendarbuddy-backend`, `calendarbuddy-identity`, `calendarbuddy-metrics`, and `calendarbuddy-voice`. `calendarbuddy-ui` SHALL join `homebuddy-edge`, `calendarbuddy-identity`, and `voicebuddy-embed`, and SHALL NOT join `calendarbuddy-backend`, `calendarbuddy-voice`, or any metrics network. `calendarbuddy-backend` SHALL be declared internal in this file. The external networks SHALL be created by the root bootstrap.

#### Scenario: A UI cannot reach the database
- **WHEN** a process in `calendarbuddy-ui` connects to `postgres` or `calendarbuddy-postgres`
- **THEN** the name does not resolve and the connection fails

#### Scenario: The API reaches its database
- **WHEN** `calendarbuddy-calendar-api` connects to `postgres:5432`
- **THEN** the connection succeeds over `calendarbuddy-backend`

#### Scenario: voiceBuddy reaches the tools
- **WHEN** `voicebuddy-app` connects to `calendarbuddy-calendar-api:8080`
- **THEN** the connection succeeds over `calendarbuddy-voice`
