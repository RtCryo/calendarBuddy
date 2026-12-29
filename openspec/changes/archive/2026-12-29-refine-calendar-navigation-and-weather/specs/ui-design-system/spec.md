# Spec Delta

## ADDED Requirements

### Requirement: Stepping controls are one segmented control
Previous and next, with Today between them where it is offered, SHALL be shown as one segmented control with a common outline and a line between its parts, in the same shape and height as the view switch. Each part SHALL remain a button of its own with its accessible name, a target of at least 44 by 44 px, and visible hover and focus states. The control for the period and the one for the day SHALL look the same.

#### Scenario: Period navigation
- **WHEN** a user views the calendar's header
- **THEN** previous, Today, and next form one control, and each can be activated by pointer and keyboard

#### Scenario: Focus inside the control
- **WHEN** a user moves focus to the middle or last part
- **THEN** the focus outline of that part is not covered by its neighbors

### Requirement: The time and weather card is readable
Text and icons on the card with the time and current weather SHALL meet 4.5:1 against every part of its background, and a focus outline on it SHALL meet 3:1. Weather icons SHALL have colors of their own for sun, precipitation, and clouds that meet 3:1 on their background. These colors SHALL never be the only carrier of a condition.

#### Scenario: Focus on the card
- **WHEN** focus moves to the time on the card
- **THEN** the focus outline is clearly visible on the card

#### Scenario: Weather without color perception
- **WHEN** a user who cannot distinguish colors views the outlook
- **THEN** shape and text or accessible name of each icon give the condition
