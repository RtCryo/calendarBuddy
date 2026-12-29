# Proposal

## Why

Four parts of the redesigned calendar look unfinished. Previous, Today, and next are three separate heavy boxes, while the view switch beside them is one control. In the day panel, the arrows stand far apart around the date and the close button is the only one with a border. The time and weather panel is a flat list with empty space beside the clock. In the week view, the columns of the header and the all-day row do not line up with the hours below, so the edge of today has a visible step.

## What Changes

- **Period navigation.** Previous, Today, and next become one segmented control in the style of the view switch.
- **Day panel header.** Previous and next day form the same segmented control at the left, followed by the date and, below it, the relative day and number of appointments. Close is a plain icon at the right without a border. It still appears after a press and fades out.
- **Time and weather.** A card in the primary color holds the time and date, the current temperature and condition, the place, and, new, today's lowest and highest temperature. The coming hours and the next three days follow as two bordered groups. Each day shows its temperatures on a bar with a common scale. Weather icons get their own colors for sun, precipitation, and clouds.
- **Week grid.** Header, all-day row, and hours share the same column edges, with or without a visible scrollbar. Column lines run through all three, and hour lines stay visible on tinted days.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-view-ui`: the week view's columns line up, and its lines are visible on every day background.
- `calendar-day-panel`: arrangement of the day's header.
- `weather-clock`: today's lowest and highest temperature, and the days' temperatures on a common scale.
- `ui-design-system`: one segmented control for stepping through periods and days, and contrast on the time and weather card.

## Impact

- `ui`: `CalendarPage`, `DayPanel`, `WeekView`, `ClosedDay`, `index.css`, their tests, and `DESIGN_SYSTEM.md`.
- No change to `calendar-api`, the database, URLs, or voice tools. The weather request stays the same; today's temperatures are already part of the answer.
- No root change: no contract between services is affected. The segmented control is recorded as a calendarBuddy pattern.

Mockups: [week and day panel](mockups/week.png), [week with the day closed](mockups/closed-day.png), and [panel states](mockups/panel-states.png). Where a mockup and a spec differ, the spec applies.
