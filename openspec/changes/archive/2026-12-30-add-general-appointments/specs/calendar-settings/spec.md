# Spec Delta

## ADDED Requirements

### Requirement: The family chooses the color of general appointments
The Family section of the settings SHALL list general appointments after the members, with their color, the name "General", and an action to change the color. The entry SHALL also be shown for a family without members and SHALL NOT be removable or renamable. The dialog SHALL offer graphite and the eight member colors, each with its name; there SHALL be no free color input. The default SHALL be graphite. A color that members use SHALL stay available and SHALL be shown with their names. The choice SHALL apply to all general appointments, existing and new, in every session of the account. When saving fails, the previous color SHALL stay and an error SHALL be shown.

#### Scenario: Change the color
- **WHEN** a user chooses teal for general appointments and saves
- **THEN** all general appointments are teal, and another device of the family shows this after loading the calendar

#### Scenario: Color of a member
- **WHEN** Anna's color is coral and a user opens the color choice for general appointments
- **THEN** coral can be chosen and is marked as Anna's color

#### Scenario: Family without members
- **WHEN** a user without family members opens `/settings`
- **THEN** the color of general appointments can be changed

#### Scenario: Keyboard only
- **WHEN** a user chooses the color using only the keyboard
- **THEN** each color is reachable, announced by its name, and the selected color is indicated by more than color alone

### Requirement: The account stores the color of general appointments
`GET /api/account` SHALL also return `generalColor`, which is `graphite` until the family chooses another one. `PUT /api/account/general-color` SHALL store `color` for the signed-in account. It SHALL accept `graphite` and the member color keys; a missing or unknown value SHALL be rejected with 400 and a field error and change nothing. `graphite` SHALL NOT become available for members or day colors.

#### Scenario: Default
- **WHEN** an account has never chosen this color
- **THEN** `GET /api/account` returns `graphite` as `generalColor`

#### Scenario: Unknown color
- **WHEN** a client sends `pink`
- **THEN** the answer is 400 with an error for `color` and the stored color stays

#### Scenario: Another account
- **WHEN** one account stores a color for general appointments
- **THEN** other accounts keep theirs
