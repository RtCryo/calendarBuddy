# ui-design-system Specification

## Purpose
Maintains the design-system reference that all homeBuddy UIs share, gives calendarBuddy a recognizable identity, and defines the calendar-specific patterns.

## Requirements

### Requirement: calendarBuddy owns the shared design-system reference
calendarBuddy SHALL maintain the design-system reference that the root capability `homebuddy-ui-family` names for all homeBuddy UIs. The reference SHALL define, without needing another product's document, the token names with the values that all products share, typography, spacing, sizing, radii, elevation, focus, motion, responsive breakpoints, accessibility rules, application shell, page heading, authentication layout, buttons, icons and icon buttons, the stepping control, fields, selectors, checkboxes, notices, status badges, surfaces, dialogs, and empty, loading, and error states. It SHALL say which token values each product chooses itself, and SHALL separate shared patterns from those that exist only in the calendar. For the patterns that finanzBuddy owns it SHALL link to finanzBuddy's reference and not describe them again. A change of a shared value or pattern SHALL update the reference and calendarBuddy's implementation together.

#### Scenario: Compare shared components
- **WHEN** a user sees a primary button, text field, or notice in calendarBuddy and in another product
- **THEN** shape, size, typography, and interaction states are the same and only accent colors differ

#### Scenario: Build a shared element in another product
- **WHEN** a contributor to finanzBuddy or voiceBuddy looks up the size, states, and behavior of an icon button, a select, or the sidebar
- **THEN** calendarBuddy's reference answers it without a second document

#### Scenario: Compare the reference with the app
- **WHEN** a documented token or size is compared with calendarBuddy's styles
- **THEN** both have the same value

#### Scenario: Look up a data table
- **WHEN** a contributor looks up how a data table is built
- **THEN** the reference links to finanzBuddy's, which owns the pattern

#### Scenario: A contributor adds a calendarBuddy screen
- **WHEN** a new calendarBuddy screen is built
- **THEN** it uses the documented anatomy and tokens rather than undocumented one-off values

### Requirement: calendarBuddy has a distinct accessible palette and brand
calendarBuddy SHALL use an indigo primary palette for primary actions, focus, active navigation, and soft accent surfaces, and a calendar brand mark with the name calendarBuddy. Semantic success, warning, danger, info, and neutral tokens SHALL be those of all products, as `homebuddy-ui-family` requires. Every text pair SHALL meet 4.5:1 and every essential control or state boundary 3:1 contrast.

#### Scenario: Identify the service
- **WHEN** a user opens calendarBuddy after using finanzBuddy
- **THEN** the brand name, mark, and accent color make clear it is a different service

#### Scenario: Contrast of the primary palette
- **WHEN** primary text, focus outlines, or primary buttons are rendered on their documented backgrounds
- **THEN** they meet the documented WCAG 2.2 AA thresholds

### Requirement: Calendar patterns are documented and accessible
The reference SHALL define the month grid, week time grid, agenda list, day panel, time and weather panel, appointment entry and multi-day bar, member color swatch, member filter, color picker, and settings page, including their states (past, today, coming, selected, focused, hovered, overflow "+N more", empty) and wide, tablet, and narrow behavior. It SHALL define the fill of an appointment for one and several members, its outline when ended, and its darker part while running. The eight member colors SHALL be unchanged and each meet 4.5:1 against white. Text on a member color, on its darker shade, and on an ended appointment SHALL meet 4.5:1, and fills and outlines SHALL meet 3:1 against every day background that can be chosen. The reference SHALL list these day backgrounds, each with its contrast to body, muted, and member-colored text of at least 4.5:1. General appointments SHALL use one of the eight member colors or graphite, a ninth color with the value of the strong text color that is reserved for them and SHALL meet the same contrasts. Hover and focus SHALL be visible on every fill. Member colors SHALL be accompanied by the member's name or initials, and the color of general appointments by the word "General", with these exceptions: appointments in the month and week grids and the dots of compact weeks and the narrow month. For these, the day panel or, where it is omitted, the accessible names SHALL identify the members and general appointments. Grids SHALL expose meaningful roles and labels and SHALL scroll within their own regions rather than the page.

#### Scenario: Member color without color perception
- **WHEN** a user who cannot distinguish colors views appointments of several members
- **THEN** each appointment's members are identifiable by visible or accessible text

#### Scenario: Focus on a filled appointment
- **WHEN** keyboard focus moves to an indigo appointment, whose color equals the focus color
- **THEN** the focus outline is clearly set apart from the fill

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion and changes period or opens an appointment
- **THEN** non-essential transitions are removed without hiding the state change

#### Scenario: Color of general appointments
- **WHEN** a user chooses any of the nine colors for general appointments
- **THEN** white text on the fill, dark text on the ended appointment, and the outline on every day background meet the required contrasts

### Requirement: Controls have even insets and clear icons
A select's arrow SHALL have the same distance from the right edge as its text has from the left edge, and long values SHALL NOT run under it. Checkboxes SHALL be aligned with the middle of their label's first line at a constant distance. Actions with an unambiguous symbol SHALL be icon-only, with a tooltip, an accessible name, and a target of at least 44 by 44 px. Today, Save, Cancel, and choices with consequences, such as the scope of a change or a delete confirmation, SHALL keep their text.

#### Scenario: Select in the editor
- **WHEN** a user views the Repeat select
- **THEN** its text and its arrow have the same distance from the control's edges

#### Scenario: Icon-only action
- **WHEN** a user hovers over or focuses an icon-only control such as Delete
- **THEN** its name is shown, and assistive technology announces it

#### Scenario: Consequential choice
- **WHEN** a user confirms deleting a repeating appointment
- **THEN** the choices are written as text

### Requirement: Stepping controls are one segmented control
Previous and next, with Today between them where it is offered, SHALL be shown as one segmented control with a common outline and a line between its parts, in the same shape and height as the view switch. Each part SHALL remain a button of its own with its accessible name, a target of at least 44 by 44 px, and visible hover and focus states. The control for the period and the one for the day SHALL look the same.

#### Scenario: Period navigation
- **WHEN** a user views the calendar's header
- **THEN** previous, Today, and next form one control, and each can be activated by pointer and keyboard

#### Scenario: Focus inside the control
- **WHEN** a user moves focus to the middle or last part
- **THEN** the focus outline of that part is not covered by its neighbors

### Requirement: The time and weather card is readable
Text and icons on the card with the time and current weather SHALL meet 4.5:1 against every part of its background, and a focus outline on it SHALL meet 3:1. Weather icons SHALL have colors of their own for sun, precipitation, and clouds that meet 3:1 on their background. These colors SHALL never be the only carrier of a condition.

#### Scenario: Focus on the card
- **WHEN** focus moves to the time on the card
- **THEN** the focus outline is clearly visible on the card

#### Scenario: Weather without color perception
- **WHEN** a user who cannot distinguish colors views the outlook
- **THEN** shape and text or accessible name of each icon give the condition
