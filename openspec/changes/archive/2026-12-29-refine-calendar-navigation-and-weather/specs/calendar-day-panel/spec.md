# Spec Delta

## ADDED Requirements

### Requirement: The day's header keeps its controls in place
The header of the selected day SHALL show the previous and next day as one control at its left, then the date as heading with the relative day and the number of appointments below it, and the close button at its right. The previous and next day controls SHALL keep their position when the date or the number of appointments changes and when the close button appears or fades out. A text that does not fit SHALL wrap and SHALL NOT be cut or run under a control.

#### Scenario: Step through several days
- **WHEN** a user activates the next day several times without moving the pointer
- **THEN** each activation selects the following day, although the length of the date changes

#### Scenario: Close button appears
- **WHEN** a user presses the panel
- **THEN** the close button appears at the right and nothing else in the header moves

#### Scenario: Long texts in the narrowest panel
- **WHEN** the panel is 320 px wide and shows "Wed, 30 September" with "In 92 days, 10 appointments"
- **THEN** both texts are fully readable
