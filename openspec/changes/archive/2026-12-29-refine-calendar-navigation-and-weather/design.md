# Design

## Context

See [proposal.md](proposal.md) for the motivation. What shapes the approach:

- `WeekView` renders `.week-head`, `.week-all-day`, and `.hour-scroll` as three boxes with the same grid template. Only `.hour-scroll` scrolls, so a classic scrollbar narrows its columns alone. Measured in Chrome with the real stylesheet at a 900 px wide grid: the right edge of the second day is at 321.6 px in the header and 317.3 px in the hours, and the error grows to 15 px at the last day.
- Grid lines use `--color-border` (`#e8edf3`), which almost equals today's default background (`#e8e5fc`). Only hour cells have a line at their left.
- `IconButton` and the view switch already exist. The stepping buttons are separate, bordered buttons.
- The forecast request already contains today's `temperature_2m_min` and `temperature_2m_max`; `ClosedDay` skips them.
- The `h2` with the time is the panel's focus target when an appointment step closes over a closed day, with the primary color as outline. Closing the day itself returns focus to the day in the calendar.

## Goals / Non-Goals

**Goals:**

- Change presentation only; keep behavior, accessible names, URL state, and requests.
- Reuse existing tokens and add only the weather icon colors and the grid line.

**Non-Goals:**

- No change to the view switch, member filter, month, agenda, or appointment flow.
- No change to when the close button appears or fades.
- No further weather data such as rain probability or wind, and no background that changes with the weather.
- No dark mode and no change to finanzBuddy.

## Decisions

### 1. A `Stepper` component for period and day

`Stepper` takes the labels and handlers for previous and next and optional content between them, and renders a `role="group"` with a label. `CalendarPage` passes the Today button; `DayPanel` passes nothing and labels the group "Day". The accessible names "Previous period", "Next period", "Previous day", and "Next day" stay.

The buttons keep their own outer border and their 44 px, and only the borders between them become a light divider. A border on the container would leave 42 px for the buttons, below the required target. A focused part gets a higher `z-index`, so its neighbors do not cover the outline.

*Alternatives:* a soft filled group without an outline looks lighter, but does not match the view switch in the same row. Quiet arrows without any frame, as today in the panel, do not read as one control.

### 2. Day header: stepper, date, close

The stepper is at the left. Its position then depends neither on the length of the date nor on the close button, and the space of the faded close button is at the end of the row, where it does not look like a gap. The date comes before the relative day, because it is the heading. Close becomes `quiet`; fading, timer, and focus behavior stay as they are.

At the minimum panel width of 320 px, 156 px remain for the text including its 8 px inset. "Tue, 29 December" fits on one line; "Wed, 30 September" wraps, which is accepted at this width only.

*Alternative:* the stepper at the right, before close. Tried in a mockup: with close faded out, a hole of 44 px stays beside the stepper.

### 3. Reserve the scrollbar's space in all three parts of the week

`.week-head`, `.week-all-day`, and `.hour-scroll` get `scrollbar-gutter: stable`; the first two also need `overflow: hidden`, because the gutter applies to scroll containers only. All three then have the same content width: the space of a classic scrollbar, or nothing with overlay scrollbars. In the mockup, all edges are equal to the tenth of a pixel.

Consequences to handle: the first two need `flex: none`, because `overflow: hidden` lets a flex item shrink below its content. Focus outlines inside them get a negative offset, because they would be cut.

*Alternatives:* a sticky header inside the scroller aligns in every browser, but focus and scrolling into view can then end up under the header, and a tall all-day row would take space from the hours. Measuring the scrollbar in JavaScript needs a layout effect and an observer for something CSS can do.

### 4. Grid lines as a translucent token

`--grid-line: color-mix(in srgb, var(--color-text-strong) 11%, transparent)` replaces `--color-border` in the week grid. A translucent line darkens whatever background the family chose, so no value per background is needed. Header and all-day cells get the same left line as hour cells. "All day" is aligned and colored like the hour labels.

### 5. Time and weather card

The card uses a gradient from `--color-primary` to `--color-primary-dark` with white text: 7.24:1 at the lightest and 9.83:1 at the darkest point. Time and date are at the left, temperature with icon and condition at the right, and below a line the place and "5° to 8° today". Long place names and conditions wrap. The focus outline inside the card is white.

The card is always shown; the right side and the lower line depend on the forecast. So the clock does not jump when the weather arrives or fails, apart from the content below.

Today's values are looked up by date in `daily.time` and not by index, because a forecast can be up to two hours old when midnight passes.

*Alternative:* a background per condition (sunny, rainy). Rejected: each one needs its own contrast check, and the panel would leave the calendar's palette.

### 6. Outlook

Hours and days are two groups with a border and `--radius-card`. A day row shows weekday, icon, lowest value, bar, and highest value. A pure function returns start and end of each bar in percent from the lowest and highest value of the three days; a range of zero gives a full bar. The bar has `aria-hidden`, and the existing hidden words "lowest" and "highest" stay with the values.

Icon colors are new tokens, so they do not borrow a meaning from member or semantic colors:

| Token | Value | On white | Conditions |
|---|---|---|---|
| `--sky-sun` | `#a86200` | 4.76:1 | clear, mostly clear, partly cloudy |
| `--sky-rain` | `#2f6799` | 5.96:1 | drizzle, rain, snow, thunderstorm |
| `--sky-cloud` | `#59677a` | 5.76:1 | overcast, fog |

On the card, the icon is white.

## Risks / Trade-offs

- [`scrollbar-gutter` is missing in Safari before 18.2] → There the step stays as it is today with classic scrollbars; Safari's default overlay scrollbars are not affected.
- [jsdom has no layout, so unit tests cannot prove the alignment] → The task measures the column edges in a real browser with classic and with overlay scrollbars.
- [The card is the strongest color in the panel and near the voice button] → The card is at the top and the button at the lower end; the wide layout keeps free room between them.
- [Tests look for "Partly cloudy, Berlin, Germany" as one text] → Condition and place become separate texts, and the tests change with the task that moves them.
