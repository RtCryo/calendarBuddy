# Spec Delta

## ADDED Requirements

### Requirement: The family chooses the language
The settings SHALL let the user choose English or Deutsch, each written in its own language. The default SHALL be English. A change SHALL be saved at once and SHALL apply to every session of the account; when saving fails, the previous language SHALL stay and an error SHALL be shown in it.

#### Scenario: Choose German
- **WHEN** a user chooses Deutsch and another device of the family loads the calendar
- **THEN** the calendar is German on both

#### Scenario: Back to English
- **WHEN** the language is German and a user who reads no German opens the settings
- **THEN** the choice offers "English" under this name

#### Scenario: Saving fails
- **WHEN** a user chooses Deutsch and the language cannot be saved
- **THEN** the page stays English and shows an English error

### Requirement: The account stores the language
`GET /api/account` SHALL also return `language`, which is `en` until the family chooses another one. `PUT /api/account/language` SHALL store `language` for the signed-in account. It SHALL accept `en` and `de`; a missing or unknown value SHALL be rejected with 400 and a field error and change nothing. The language SHALL NOT change any other answer of the API or of the voice tools.

#### Scenario: Default
- **WHEN** an account has never chosen a language
- **THEN** `GET /api/account` returns `en` as `language`

#### Scenario: Unknown language
- **WHEN** a client sends `fr`
- **THEN** the answer is 400 with an error for `language` and the stored language stays

#### Scenario: Another account
- **WHEN** one account stores `de`
- **THEN** other accounts keep their language

## MODIFIED Requirements

### Requirement: One page holds the family's settings
The UI SHALL provide a `/settings` page with the sections Family, Language, Place and time, Day panel, and Day colors. Place and time SHALL show the weather place with actions to choose, change, and remove it, and the account's time zone for information. A section that fails to load SHALL show its error with a retry and SHALL NOT hide the others.

#### Scenario: Open the settings
- **WHEN** a signed-in user opens `/settings`
- **THEN** the members, the language, the weather place, the time zone, the pause after which the day closes, and the four day colors are shown

#### Scenario: No weather place
- **WHEN** no weather place is set
- **THEN** the section says so and offers to choose one
