# Spec Delta

## ADDED Requirements

### Requirement: The week view is one aligned grid
In the week view, the header, the all-day row, and the hourly grid SHALL have the same column edges at every viewport width, whether or not the browser reserves space for a scrollbar. Lines between the days SHALL run through all three parts. The lines between days and hours SHALL be visible on every day background the family can choose. Focus outlines in the header and the all-day row SHALL be fully visible.

#### Scenario: Visible scrollbar
- **WHEN** a user opens the week view in a browser whose scrollbar takes up space
- **THEN** the left and right edges of today's background are at the same position in the header, the all-day row, and the hours

#### Scenario: Overlay scrollbar
- **WHEN** a user opens the week view in a browser whose scrollbar takes up no space
- **THEN** the columns line up and no empty strip appears at the right

#### Scenario: Lines on a tinted day
- **WHEN** today or a past day has a tinted background
- **THEN** the hour lines continue across that day

#### Scenario: Keyboard focus in the header
- **WHEN** a user moves focus to a day in the week's header
- **THEN** the whole focus outline is visible
