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
- **WHEN** the shell is viewed at 680 px or less
- **THEN** navigation becomes a horizontal strip and sign-out remains available

### Requirement: The sidebar can be collapsed
On viewports wider than 680 px, the sidebar SHALL offer a control that collapses it to icons and expands it again. Collapsed links SHALL keep their accessible names and show a tooltip, and sign-out SHALL stay available. The sidebar SHALL be expanded at first, and the choice SHALL be remembered in the browser.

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
