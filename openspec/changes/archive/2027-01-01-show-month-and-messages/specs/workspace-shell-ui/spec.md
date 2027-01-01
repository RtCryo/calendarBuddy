# Spec Delta

## ADDED Requirements

### Requirement: Messages wait behind a bell
What the family could still set up SHALL be a message in the sidebar or menu and SHALL NOT stand on the calendar page: adding family members while there are none, and choosing a place for the weather while none is chosen. The sidebar SHALL have an entry "Messages" with a bell and the number of messages, also when collapsed, and the menu button SHALL show the number as well. Without messages no number SHALL be shown. The numbers SHALL be part of the accessible names or descriptions.

The entry SHALL show the list in place of the navigation, with a control that leads back; in a collapsed sidebar it SHALL expand the sidebar while the list is shown, without changing the remembered choice. Each message SHALL say in one sentence what it is good for, lead to the section of the settings where it can be done, and be dismissible. A dismissed message SHALL stay away in this browser until its reason has gone and come back. A message SHALL go by itself when its reason does. The menu SHALL start with the navigation each time it is opened.

#### Scenario: New family
- **WHEN** a user without family members and without a place opens the calendar
- **THEN** the calendar shows no request to set up anything, and the menu button or the sidebar shows the number 2

#### Scenario: Follow a message
- **WHEN** a user opens the messages and activates "Add member"
- **THEN** the settings open at the family, and the navigation is shown again

#### Scenario: Dismiss a message
- **WHEN** a user dismisses the message about family members and reloads the page
- **THEN** it is not shown, and it returns only after a member was added and the last member was removed

#### Scenario: Nothing to say
- **WHEN** the family has members and a place
- **THEN** no number is shown, and the list says that there are no messages
