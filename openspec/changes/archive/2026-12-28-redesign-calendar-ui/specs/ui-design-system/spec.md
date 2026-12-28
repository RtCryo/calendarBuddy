# Spec Delta

## MODIFIED Requirements

### Requirement: Calendar patterns are documented and accessible
The reference SHALL define the month grid, week time grid, agenda list, day panel, time and weather panel, appointment entry and multi-day bar, member color swatch, member filter, color picker, and settings page, including their states (past, today, coming, selected, focused, hovered, overflow "+N more", empty) and wide, tablet, and narrow behavior. The eight member colors SHALL be unchanged and each meet 4.5:1 against white; light member surfaces SHALL be derived from them, and text on them SHALL meet 4.5:1. The reference SHALL list the day backgrounds that can be chosen, each with its contrast to body, muted, and member-colored text of at least 4.5:1. The "All" marker SHALL use the strong text color, so it is not mistaken for a member or an action. On a tinted day, appointments SHALL be set apart from the background. Member colors SHALL always be accompanied by the member's name or initials. The only exception is the day markers of the narrow month, whose day SHALL name the members in its accessible name and list them with initials when selected. Grids SHALL expose meaningful roles and labels and SHALL scroll within their own regions rather than the page.

#### Scenario: Member color without color perception
- **WHEN** a user who cannot distinguish colors views appointments of several members
- **THEN** each appointment's members are identifiable by visible or accessible text

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion and changes period or opens an appointment
- **THEN** non-essential transitions are removed without hiding the state change

## ADDED Requirements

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
