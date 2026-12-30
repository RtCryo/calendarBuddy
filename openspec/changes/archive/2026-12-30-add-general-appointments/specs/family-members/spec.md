# Spec Delta

## MODIFIED Requirements

### Requirement: The family page manages members
The Family section of the `/settings` page SHALL list members with color marker, initials, name, and upcoming appointment count, and provide an Add member action, an edit dialog with name field and an accessible color choice showing each color's name, and a remove action that shows the impact before confirmation. Adding, editing, and removing SHALL be icons with a tooltip and an accessible name that includes the member's name where one is meant; confirming a removal SHALL keep its text. Empty, loading, and error states SHALL follow the design system.

#### Scenario: Empty family
- **WHEN** a user without members opens `/settings`
- **THEN** the Family section explains that members let the family assign appointments to a person, and offers Add member

#### Scenario: Choose a color by keyboard
- **WHEN** a user selects a member color using only the keyboard
- **THEN** each color is reachable, announced by its name, and the selected color is indicated by more than color alone

#### Scenario: Several members
- **WHEN** a screen reader user moves through the actions of Anna and Ben
- **THEN** the actions are announced as "Edit Anna", "Remove Anna", "Edit Ben", and "Remove Ben"
