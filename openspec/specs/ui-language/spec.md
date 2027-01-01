# ui-language Specification

## Purpose
Lets a family use calendarBuddy in English or German, and defines what follows the chosen language and what does not.

## Requirements

### Requirement: The UI is available in English and German
Every text that calendarBuddy's UI writes itself SHALL be available in English and German and SHALL appear in the chosen language: visible texts, tooltips, accessible names and descriptions, status and error messages, and the names of colors and weather conditions. A page SHALL NOT mix the two languages. Singular and plural SHALL be correct in both. Where another capability quotes a label, such as "Whole family" or "General", it means the English wording; the German UI SHALL show one fixed equivalent for it everywhere.

What users enter, such as titles, names, locations, and notes, the stored name of the weather place, the time zone's identifier, and the product name SHALL stay as they are. The voice control that voiceBuddy embeds and authBuddy's sign-in page SHALL NOT be affected.

#### Scenario: Use the calendar in German
- **WHEN** the language is German and a user opens the calendar, an appointment, the editor, and the settings
- **THEN** all texts of calendarBuddy are German, and the titles of the appointments are as entered

#### Scenario: Screen reader
- **WHEN** the language is German and a screen reader reads a day, an appointment, or an icon button
- **THEN** its accessible name is German, and the page is marked as German, so that it is pronounced correctly

#### Scenario: One and several
- **WHEN** the language is German and a day has one appointment and the next day has two
- **THEN** the days say "1 Termin" and "2 Termine"

#### Scenario: Invalid input
- **WHEN** the language is German and a user saves an appointment without a title
- **THEN** the message at the title is German

#### Scenario: Voice control
- **WHEN** the language is German and the voice window is open
- **THEN** it looks and works as it does with English

### Requirement: Dates follow the language
Dates, weekdays, and months SHALL be written in the chosen language regardless of the browser's language: "Tuesday, 3 November 2026" in English and "Dienstag, 3. November 2026" in German. Short weekdays SHALL have three letters in English and two in German. In both languages weeks SHALL start on Monday and times SHALL use 24 hours. Fields for entering a date or time are drawn by the browser and MAY use the browser's language.

#### Scenario: German dates in an English browser
- **WHEN** the browser is set to English and the calendar to German
- **THEN** the month's heading is "November 2026", its weekdays are Mo, Di, Mi, Do, Fr, Sa, and So, and the day's heading is "Di, 3. November"

#### Scenario: English dates in a German browser
- **WHEN** the browser is set to German and the calendar to English
- **THEN** all dates outside the browser's own fields are English

### Requirement: Changing the language keeps the page
A change of the language SHALL take effect without loading the page again and SHALL keep the page, the shown period, the selected day, open dialogs, and input that is not saved. This SHALL also hold when the change was made on another device and arrives with the next refresh of the account's settings.

#### Scenario: Change it in the settings
- **WHEN** a user chooses Deutsch in the settings
- **THEN** the settings and the navigation are German without a reload, and the focus stays on the choice

#### Scenario: Another device is being used
- **WHEN** a user is typing an appointment on the tablet and somebody changes the language on a computer
- **THEN** the tablet changes its language with its next refresh, and the input is still there

### Requirement: The language is known before the account is loaded
The browser SHALL remember the last language of the account and use it until the account's settings are loaded, including on the pages that are shown while signing in. Without a remembered language it SHALL be English. If the settings cannot be loaded, the remembered language SHALL stay. Once loaded, the account's language SHALL take precedence.

#### Scenario: Load the page again
- **WHEN** a family uses German and a user loads the page again
- **THEN** no English text appears while the page is loading

#### Scenario: First visit
- **WHEN** a browser that has never opened calendarBuddy signs in to an account with German
- **THEN** the messages while signing in are English, and the calendar is German when it appears

#### Scenario: Blocked storage
- **WHEN** the browser does not allow the page to store anything
- **THEN** the calendar works, and its language follows the account after each load

### Requirement: German texts fit
In German no control SHALL lose its label, cover another one, or move out of reach, and no page SHALL scroll sideways, at 360, 601, 961, 1200, and 1440 px. Text that is shortened for lack of room SHALL remain available in full as its accessible name or tooltip.

#### Scenario: Tablet in German
- **WHEN** the German calendar is shown at 961 × 601 px and at 601 × 961 px
- **THEN** the line, the bar, the sheet, and the time and weather have the same arrangement as in English

#### Scenario: Narrow editor
- **WHEN** the German editor is open at 360 px with a weekly repeat
- **THEN** every field, message, and button can be read and used without scrolling sideways
