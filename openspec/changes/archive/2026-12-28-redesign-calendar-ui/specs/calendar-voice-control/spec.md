# Spec Delta

## MODIFIED Requirements

### Requirement: The UI embeds the voice button
Signed-in pages SHALL show `homebuddy-voice`, registered as `calendarbuddy`; the sign-in pages SHALL NOT. The UI SHALL proxy `/voice/` to voiceBuddy, offer the page action `show_calendar` (date, view, member), whose date SHALL become the selected day, center its week, and open the day if it is closed, reload the current page's data after a voice change without closing an open dialog or editor or losing its input, and follow its normal sign-in flow when voice control reports an expired sign-in. It SHALL work unchanged when voiceBuddy is not available.

The button SHALL float at the lower right on every signed-in page. calendarBuddy SHALL set its distances, so that it lies within the lower right corner of the day panel on viewports wider than 1200 px, and SHALL take over keeping content clear of it instead of leaving an empty strip at the end of the page: the end of every scrolling area under the button SHALL have enough room to move its last control out from under it.

#### Scenario: Change appears
- **WHEN** an appointment is created by voice while the calendar is open
- **THEN** it appears without a page reload

#### Scenario: Open dialog
- **WHEN** data changes by voice while the editor has unsaved input in the dialog or the day panel
- **THEN** the editor stays open with that input

#### Scenario: Show another date while editing
- **WHEN** the assistant shows another date while the editor in the day panel has unsaved input
- **THEN** the calendar moves to that date and the editor stays open with its input

#### Scenario: No empty strip
- **WHEN** a user opens the calendar at 1440 by 900 px with voice control on
- **THEN** the calendar and the day panel reach to the lower end of the window, and the button lies over the free end of the panel

#### Scenario: Editor under the button
- **WHEN** the editor is open in the day panel
- **THEN** Save and Cancel are not covered by the button

#### Scenario: voiceBuddy stopped
- **WHEN** voiceBuddy is not running
- **THEN** the UI starts and works, shows no button, and shows no error
