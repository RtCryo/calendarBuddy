# workspace-shell-ui Specification

## Purpose
Defines the authenticated calendarBuddy workspace shell and its navigation.

## Requirements

### Requirement: The workspace shell identifies calendarBuddy and its destinations
The authenticated workspace SHALL use the shell defined by the root capability `homebuddy-ui-family`, for which calendarBuddy's design-system reference is the model, with the calendarBuddy brand mark and name, navigation links to Calendar and Settings, and, in the sidebar, the signed-in email and sign-out as an icon with a tooltip and an accessible name. It SHALL NOT show a breadcrumb or a separate top bar. The workspace root SHALL open the Calendar. `/family` SHALL lead to the settings. Unknown authenticated routes SHALL show a not-found state with a link to the Calendar.

#### Scenario: View workspace navigation
- **WHEN** an authenticated user views the workspace shell
- **THEN** it shows the calendarBuddy brand and contains Calendar and Settings links with the current page marked as active

#### Scenario: Open the workspace root
- **WHEN** an authenticated user opens `/`
- **THEN** the user is taken to `/calendar`

#### Scenario: Open an old family link
- **WHEN** an authenticated user opens `/family`
- **THEN** the settings with the family members are shown

#### Scenario: Narrow viewport
- **WHEN** the shell is viewed at 1200 px or less
- **THEN** the page has no sidebar and no strip, and the menu contains the navigation, the signed-in email, and sign-out

### Requirement: The sidebar can be collapsed
On viewports wider than 1200 px, the sidebar SHALL offer a control that collapses it to icons and expands it again. Collapsed links SHALL keep their accessible names and show a tooltip, and sign-out SHALL stay available. The sidebar SHALL be expanded at first, and the choice SHALL be remembered in the browser.

#### Scenario: Collapse and reload
- **WHEN** a user collapses the sidebar and reloads the page
- **THEN** the sidebar is still collapsed and the content uses the freed width

#### Scenario: Assistive technology
- **WHEN** the sidebar is collapsed
- **THEN** its control says that it expands the sidebar, and the links are still named Calendar and Settings

### Requirement: A load gets the released page
The UI's web server SHALL answer requests for the page and its files with `Cache-Control: no-cache`, so that a browser asks before it uses a stored copy.

#### Scenario: After a release
- **WHEN** a browser that has opened the UI before loads it after a new release was deployed
- **THEN** it gets the new page

#### Scenario: Nothing changed
- **WHEN** a browser loads the UI again and nothing was released
- **THEN** the server answers that its copy is unchanged

### Requirement: Smaller windows open the sidebar from a menu button
At 1200 px or less, every page of the workspace SHALL use the whole width without a sidebar or strip. A menu button, at the left of the calendar's bar and at the left of the heading on every other page, SHALL open the sidebar over the page, with the brand, the links with their texts, the email, and sign-out, and without the collapse control. It SHALL be closed each time the page is loaded.

A press outside, Escape, Back, a close button, and following a link SHALL close it; the press outside SHALL NOT activate what lies under it. After following a link, Back SHALL lead to the page before and SHALL NOT open the menu again. Opening and closing SHALL NOT move the page or change what it shows. While it is open, focus SHALL stay in it, and it SHALL return to the menu button when it is closed without following a link. The button SHALL have a tooltip and an accessible name. The voice button SHALL stay visible and usable while the menu is open. The menu SHALL close when the time and weather take the window.

#### Scenario: Open the calendar on the tablet
- **WHEN** the app opens the calendar in a window of 961 × 601 px or 601 × 961 px
- **THEN** neither sidebar nor strip is shown, and the calendar uses the whole width

#### Scenario: Go to the settings
- **WHEN** a user opens the menu, activates Settings, and uses Back
- **THEN** the settings are shown without the menu, and Back shows the calendar without the menu

#### Scenario: Close without a choice
- **WHEN** the menu is open and the user presses a day beside it
- **THEN** the menu closes and the day does not open

#### Scenario: Back closes the menu
- **WHEN** the menu is open and the user uses Back
- **THEN** the menu closes and the same page stays

#### Scenario: Reload with an open menu
- **WHEN** the page is loaded again while the menu is open
- **THEN** the menu is closed

#### Scenario: Sign out on the tablet
- **WHEN** a user opens the menu and activates sign-out
- **THEN** the user is signed out as from the sidebar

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
