# Design

## Context

The layout for smaller windows comes from `fit-calendar-to-tablet`. The family reviewed mockups and a test build on its tablet.

## Decisions

### 1. One whole month instead of five weeks around a centered one

The heading, the buttons, and the grid now mean the same: a month. *Alternative:* one past week and three coming ones kept the near future in view, but the heading named a month that was shown only in part.

### 2. Rows share the height

Four to six equal rows fill the window, with 48 px as the least height. The number of appointment rows is measured. Where fewer than two rows of 27 px fit, as in a month of six weeks on the tablet, rows of 22 px are used. *Alternative:* always six rows would leave empty weeks of other months in view.

### 3. Messages in the sidebar

The family asked for the hints to leave the calendar. They are derived from the account and the family, so nothing is stored but the dismissed ones, in the browser. A dismissed message is forgotten as soon as its reason has gone. *Alternative:* a window of its own over the calendar would be one more layer for two hints.

### 4. Swipe with pointer events

A swipe needs 56 px and must be at least twice as wide as high, and the browser keeps vertical panning. There is no dependency and no carousel; the new period slides in, without motion if the user prefers that.

## Risks

- Another month on every wheel push would skip months on a touchpad, so the wheel rests for a short time after each move.
