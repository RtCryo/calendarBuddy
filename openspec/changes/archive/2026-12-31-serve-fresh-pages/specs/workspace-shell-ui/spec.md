## ADDED Requirements

### Requirement: A load gets the released page
The UI's web server SHALL answer requests for the page and its files with `Cache-Control: no-cache`, so that a browser asks before it uses a stored copy.

#### Scenario: After a release
- **WHEN** a browser that has opened the UI before loads it after a new release was deployed
- **THEN** it gets the new page

#### Scenario: Nothing changed
- **WHEN** a browser loads the UI again and nothing was released
- **THEN** the server answers that its copy is unchanged
