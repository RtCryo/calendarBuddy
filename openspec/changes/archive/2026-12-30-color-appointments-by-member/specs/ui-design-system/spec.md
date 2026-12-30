# Spec Delta

## MODIFIED Requirements

### Requirement: Calendar patterns are documented and accessible
The reference SHALL define the month grid, week time grid, agenda list, day panel, time and weather panel, appointment entry and multi-day bar, member color swatch, member filter, color picker, and settings page, including their states (past, today, coming, selected, focused, hovered, overflow "+N more", empty) and wide, tablet, and narrow behavior. It SHALL define the fill of an appointment for one and several members, its outline when ended, and its darker part while running. The eight member colors SHALL be unchanged and each meet 4.5:1 against white. Text on a member color, on its darker shade, and on an ended appointment SHALL meet 4.5:1, and fills and outlines SHALL meet 3:1 against every day background that can be chosen. The reference SHALL list these day backgrounds, each with its contrast to body, muted, and member-colored text of at least 4.5:1. The fill of an appointment without a known participant SHALL use the strong text color, so it is not mistaken for a member or an action. Hover and focus SHALL be visible on every fill. Member colors SHALL be accompanied by the member's name or initials, with these exceptions: appointments in the month and week grids and the dots of compact weeks and the narrow month. For these, the day panel or, where it is omitted, the accessible names SHALL identify the members. Grids SHALL expose meaningful roles and labels and SHALL scroll within their own regions rather than the page.

#### Scenario: Member color without color perception
- **WHEN** a user who cannot distinguish colors views appointments of several members
- **THEN** each appointment's members are identifiable by visible or accessible text

#### Scenario: Focus on a filled appointment
- **WHEN** keyboard focus moves to an indigo appointment, whose color equals the focus color
- **THEN** the focus outline is clearly set apart from the fill

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion and changes period or opens an appointment
- **THEN** non-essential transitions are removed without hiding the state change
