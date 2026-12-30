# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: calendarBuddy shares the finanzBuddy component anatomy`
- TO: `### Requirement: calendarBuddy owns the shared design-system reference`

## MODIFIED Requirements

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
