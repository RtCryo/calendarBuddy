# calendar-settings Specification

## Purpose
Gathers what a family sets up for its calendar on one page: members, weather place, and day colors.

## Requirements

### Requirement: One page holds the family's settings
The UI SHALL provide a `/settings` page with the sections Family, Language, Place and time, Day panel, and Day colors. Place and time SHALL show the weather place with actions to choose, change, and remove it, and the account's time zone for information. A section that fails to load SHALL show its error with a retry and SHALL NOT hide the others.

#### Scenario: Open the settings
- **WHEN** a signed-in user opens `/settings`
- **THEN** the members, the language, the weather place, the time zone, the pause after which the day closes, and the four day colors are shown

#### Scenario: No weather place
- **WHEN** no weather place is set
- **THEN** the section says so and offers to choose one

### Requirement: The family chooses its day colors
The settings SHALL let the user choose the background of past days, today, and coming days, and the color of the selected day's frame. Past and coming days SHALL offer white, gray, and the light tones of the eight member colors; today and the frame SHALL offer the eight member colors, and today's circle SHALL use the chosen color. There SHALL be no free color input. The defaults SHALL be gray, indigo, white, and an indigo frame. Past days, today, and coming days SHALL NOT share a background: a color in use SHALL be shown as unavailable with the state that uses it. The dialog SHALL preview the choice next to the other states before saving. The user SHALL be able to reset one color, if its default is free, or all colors. The choice SHALL apply to every session of the account.

#### Scenario: Change today's color
- **WHEN** a user chooses teal for today and saves
- **THEN** today has a light teal background and a teal circle in all views, and another device of the family shows it after loading the calendar

#### Scenario: Color already in use
- **WHEN** gray is used for past days and a user chooses the color for coming days
- **THEN** gray is shown as unavailable because past days use it

#### Scenario: Reset
- **WHEN** a user resets all day colors
- **THEN** past days are gray, today is indigo, coming days are white, and the frame is indigo

### Requirement: The account stores the day colors
`GET /api/account` SHALL also return `dayColors` with the effective `past`, `today`, `coming`, and `selected` colors. `PUT /api/account/day-colors` SHALL store all four for the signed-in account and `DELETE /api/account/day-colors` SHALL restore the defaults. `past` and `coming` SHALL be `white`, `gray`, or a member color key; `today` and `selected` SHALL be a member color key. Unknown or missing values, and equal values among `past`, `today`, and `coming`, SHALL be rejected with 400 and field errors and change nothing.

#### Scenario: Defaults
- **WHEN** an account has never chosen day colors
- **THEN** `GET /api/account` returns gray, indigo, white, and indigo

#### Scenario: Two states with one color
- **WHEN** teal is sent for both past days and today
- **THEN** the API answers 400 with a field error and the stored colors stay

#### Scenario: Another account
- **WHEN** one account stores day colors
- **THEN** other accounts keep theirs

### Requirement: The family chooses when an unused day closes
The settings SHALL let the user choose after which pause the time and weather replace an unused day, or, at 1200 px or less, an unused calendar: 15 or 30 seconds, 1, 2, 5, or 10 minutes, or never. The default SHALL be 1 minute. A change SHALL be saved at once; when saving fails, the previous value SHALL stay and an error SHALL be shown.

#### Scenario: Tablet and computer
- **WHEN** a user chooses 5 minutes
- **THEN** the setting says that it applies to an unused day and, on small screens, to the unused calendar, and both follow it

#### Scenario: Choose two minutes
- **WHEN** a user chooses 2 minutes and another device of the family loads the calendar
- **THEN** an unused day closes there after 2 minutes

### Requirement: The account stores the pause
`GET /api/account` SHALL also return `dayPanelSeconds`, where 0 means never and 60 is the default. `PUT /api/account/day-panel` SHALL store `seconds` for the signed-in account. A missing value and values other than 0 or 10 to 3600 SHALL be rejected with 400 and a field error and change nothing.

#### Scenario: Value out of range
- **WHEN** a client sends 5 seconds
- **THEN** the answer is 400 with an error for `seconds` and the stored value stays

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
