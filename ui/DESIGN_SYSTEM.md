# calendarBuddy UI design system

calendarBuddy adopts the [finanzBuddy UI design system](../../finanzBuddy/ui/DESIGN_SYSTEM.md) as its anatomy reference and the root [`homebuddy-ui-family`](../../openspec/specs/homebuddy-ui-family/spec.md) contract. Typography, spacing, radii, elevation, focus outline, motion, breakpoints, shell, buttons, fields, tables, notices, dialogs, and empty/loading/error states are the same as in finanzBuddy, with identical CSS token names in `src/index.css`. This file records only what differs and the patterns that exist only in a calendar. Where this file differs from the shared anatomy, the difference and its reason are listed under [Divergence](#divergence-from-finanzbuddy).

## Divergence from finanzBuddy

| Token | finanzBuddy | calendarBuddy | Verified pair |
|---|---|---|---|
| `--color-primary`, `--color-focus` | `#167D68` | `#4F46B8` indigo | 7.24:1 on white, 6.72:1 on page |
| `--color-primary-dark` | `#116653` | `#3D3594` | 9.83:1 on white, 8.49:1 on the soft surface |
| `--color-text-strong`, `--color-ink` | `#172B4D` | `#1E2A4A` | 14.14:1 on white |
| `--color-page` | `#F6F8FB` | `#F6F6FC` | muted text 5.35:1 |
| `--color-primary-soft-surface` | `#F7FBF9` | `#EEEDFA` | primary 6.25:1, muted 4.97:1 |
| `--color-primary-soft-border` | `#AFCFC4` | `#C9C6EC` | decorative only |
| Brand mark | invoice glyph | calendar glyph | white on primary 7.24:1 |

The semantic success, warning, danger, info, and neutral tokens, `--color-text`, `--color-text-muted`, `--color-control-border` (4.02:1), `--color-border`, and every spacing, size, radius, shadow, and motion token are unchanged. Finance-only tokens (amounts, metrics, drop zone, document-row hover) are not used by calendarBuddy and are omitted. Shadow tokens use the calendarBuddy navy `30 42 74`. A shared `@homebuddy/ui` package remains a follow-up once both UIs stabilize.

The anatomy differs in these places:

| Part | finanzBuddy | calendarBuddy | Rationale |
|---|---|---|---|
| Shell | Top bar with breadcrumb, footer | Neither; email and sign-out (icon) at the foot of the sidebar, or in the strip at 680 px or less | The breadcrumb repeats the active navigation entry and the brand names the product; the calendar gains the height |
| Sidebar | Fixed width | Collapsible to 72 px icons, expanded at first, remembered in the browser | The month beside the day panel needs the width |
| Select | Native arrow | Own arrow, 14 px from the right edge like the text from the left, with 40 px right padding | Even insets; long values never run under the arrow |
| Checkbox | Native placement | 16 px box centered on the label's first line, always 8 px from the text | Constant spacing in every dialog |

## Icons and icon buttons

Icons are inline SVGs in `src/components/Icons.tsx`, in the stroke style of the shell; there is no icon library. An action with an unambiguous symbol (previous, next, add, edit, delete, close, back, sign-out, view switch, search, reset) is an `IconButton`: the required `label` is both tooltip and accessible name, and the target is at least 44 by 44 px. It names what it acts on where several exist ("Edit Anna"). Variants are default (bordered), `quiet`, `primary`, `danger`, and `danger-text`. Today, Save, Cancel, and choices with consequences (the scope of a change, a delete confirmation, discarding input) keep their text.

## Stepping control

Previous and next, for the period in the calendar header (with Today between them) and for the day in the day panel, are one segmented control (`Stepper`) in the shape and 44 px height of the view switch. Each part is a button of its own with its accessible name and a target of at least 44 by 44 px, and keeps its outline; only the borders between the parts are a light divider (`--color-border`). Hover fills the part, and a focused part lies above its neighbors, so its outline is never covered. A group label names the control ("Period", "Day"). No other stepping buttons exist.

## Weather colors

Weather icons have their own tokens, so they borrow no meaning from member or semantic colors. Shape and text or accessible name always give the condition too.

| Token | Value | On white | Conditions |
|---|---|---|---|
| `--sky-sun` | `#A86200` | 4.76:1 | clear, mostly clear, partly cloudy |
| `--sky-rain` | `#2F6799` | 5.96:1 | drizzle, rain, snow, thunderstorm |
| `--sky-cloud` | `#59677A` | 5.76:1 | overcast, fog |

The card with the time and current weather has a gradient from `--color-primary` to `--color-primary-dark`. Its text and icons are white: 7.24:1 at the lightest and 9.83:1 at the darkest point. A focus outline on the card is white with the same ratios.

## Member colors

Members choose one of eight fixed keys. Each is a CSS custom property `--member-color` set by a `member-<key>` class and is used as the background of a marker that always contains the member's initials, so identity never depends on color. White initials on the marker and the marker color on white both meet 4.5:1.

| Key | Value | On white | On soft surface |
|---|---|---|---|
| `indigo` | `#4F46B8` | 7.24:1 | 6.25:1 |
| `teal` | `#116653` | 6.89:1 | 5.95:1 |
| `coral` | `#AD3D2D` | 6.03:1 | 5.21:1 |
| `rose` | `#A53059` | 6.63:1 | 5.72:1 |
| `amber` | `#895500` | 6.24:1 | 5.39:1 |
| `sky` | `#216493` | 6.35:1 | 5.48:1 |
| `violet` | `#70449A` | 7.04:1 | 6.08:1 |
| `slate` | `#46556C` | 7.56:1 | 6.53:1 |

A new color must reach 4.5:1 against white and stay distinguishable from the existing eight by more than hue alone (initials remain the identifier).

## Member surfaces

A light member surface is the member color at 10 % over white (`color-mix(in srgb, var(--member-color) 10%, white)`). Text on it meets 4.5:1: the member color itself at least 5.21:1 (coral), muted text at least 4.92:1 (rose), strong text more than 12:1. Multi-day bars use the full member color with white text. An appointment with several participants takes the color of the first one in the family's order and shows all initials. When all members of a family with more than two take part, it uses a white surface with a control border and one "All" marker in the strong text color, so it is not mistaken for indigo, which is a member and the action color.

## Day backgrounds

Past days, today, and coming days have different backgrounds, chosen in the settings; the selected day has a 2 px frame and keeps the background of its state. The three backgrounds never share a color, and there is no free color input. The page sets `--day-past`, `--day-today`, `--day-coming`, `--today-accent`, and `--selected-frame` (`src/calendar/dayColors.ts`). Defaults: past gray, today indigo, coming white, frame indigo. Today and the frame use the eight member colors; past and coming days offer all ten backgrounds.

"Member text" is the lowest contrast of the eight member colors on the background (coral).

| Background | Value | Body text | Muted text | Member text |
|---|---|---|---|---|
| White | `#ffffff` | 10.46:1 | 5.76:1 | 6.03:1 |
| Gray | `#eef2f6` | 9.30:1 | 5.12:1 | 5.36:1 |
| Indigo | `#e8e5fc` | 8.49:1 | 4.67:1 | 4.89:1 |
| Teal | `#e1eae7` | 8.53:1 | 4.70:1 | 4.92:1 |
| Coral | `#f7e6e2` | 8.65:1 | 4.76:1 | 4.99:1 |
| Rose | `#f6e4e8` | 8.56:1 | 4.71:1 | 4.93:1 |
| Amber | `#f0e8e0` | 8.63:1 | 4.75:1 | 4.97:1 |
| Sky | `#e2eaf1` | 8.60:1 | 4.74:1 | 4.96:1 |
| Violet | `#ebe6f2` | 8.54:1 | 4.70:1 | 4.92:1 |
| Slate | `#e5e7eb` | 8.45:1 | 4.65:1 | 4.87:1 |

The state never depends on color alone: today has its number in a filled circle and the word "Today" (in the narrow month a filled tile and "today" in the accessible name), past days use a lighter weight, muted text, and outlined markers, and appointments that ended earlier today look like past ones. Coming days have a bold number and solid markers. On a tinted day, entries get a white edge. Days outside the heading's month are not dimmed, because dimming means "past"; they name their month where it changes.

## Calendar patterns

All grids expose roles and labels, scroll inside their own region, and never cause page-level horizontal overflow at 680 px or less. The calendar time zone is the account zone (`Europe/Berlin` by default) in every view and in the editor. Dates in labels use English long form ("Tuesday, 3 November 2026") regardless of the browser locale.

| Pattern | Anatomy | States and behavior |
|---|---|---|
| Calendar header | One row: period heading, the stepping control (previous, Today, next), view switch (icons), "+" (the only way to start a new appointment); below it the member filter | The view switch is a group with `aria-pressed`. While another period loads, the previous calendar stays with a loading status; an empty period shows the grid with a short notice; an error shows an alert with Retry |
| Month grid | `role="grid"`, weekdays Monday first, five weeks with the centered one in the middle; rows are compact (64 px) for past weeks, tallest for the centered week | Selecting a day never opens the editor. Arrow keys move between days; Page Up, Page Down, and (above 1200 px, while the page does not scroll) the wheel move by one week and keep the selection. `aria-current="date"` marks today, `aria-selected` the selected day |
| Entry and multi-day bar | Entry: marker, start time, title on one line. Bar: full member color across its days, one per week | As many rows as fit, three at least; then "+N more", which selects the day. In a past week, a day with several appointments shows markers and their number instead, and a bar appears only if none of its days there has another appointment. Entries and bars are for reading only: a click on one selects the day under it, and the day panel opens the appointment |
| Week | Day header buttons, all-day row, "Hourly schedule" region (62 px hours) starting at 07:00. One aligned grid: all three reserve the same space for a scrollbar (`scrollbar-gutter: stable`), so their column edges match with classic and overlay scrollbars; column lines run through all three; lines are `--grid-line`, the strong text color at 11 %, visible on every day background; "All day" is aligned and colored like the hour labels | Focus outlines in the header and the all-day row lie inside, so they are not cut. Overlapping appointments share the column side by side; an empty slot only selects the day; the current time is a line on today; appointments of an hour or less show markers at the top right |
| Agenda | 30 days in one list, the date in a column beside its appointments (above them at 680 px or less), one line per appointment, days without appointments omitted; an appointment over several days appears on each with its last day | Selecting a date selects the day; the current time is marked between today's appointments |
| Event row | Start and end time or "All day", title, location, markers; used in the day panel and agenda | Ended appointments are neutral and muted; the next one today says how long until it starts. Accessible name: date, time, title, participants, "repeats" |
| Day panel | Header: the stepping control for the day at the left, the date as heading with relative day and count below, and a quiet close button at the right. The arrows stay in place when the texts change or close appears, and long texts wrap. Then all-day first, then timed by start; on today the current time stands above what is running or still to come, a running timed appointment (never an all-day one) fills from the left with its member color at 22 % by the share of time passed, with `--color-text` for its secondary text, and says when it ends if that is today, and the next one when it starts | Free day: "Nothing planned" and no second add button. A press shows the close button, which fades after about 3 s without interaction, ignores pointers while invisible, and stays reachable by keyboard; Escape closes the day. Omitted in the agenda at 1200 px or less and in the week at 680 px or less |
| Appointment flow | Details, editor, scope choice, reset warning, delete confirmation, and conflict replace each other, in the panel above 1200 px (with Back) and in the dialog otherwise (with Close) | Focus moves into each step and back to the appointment or the day heading. The editor shows title, date, times, members, and all-day; end date, repeat, location, and notes are added on demand. Moving the start keeps the length. In the panel, unsaved input is only replaced after "Discard changes"; changing period, view, or filter keeps the editor |
| Time and weather | What the panel shows until a day is selected, and again after the chosen pause without a click, touch, key, or scroll on the page (also from an appointment's details; never while the editor, a follow-up step, or another dialog is open). It replaces the day: a card with time and date at the left, current temperature and condition at the right, and below a line the place and today's lowest and highest temperature; then two bordered groups, the coming hours and the next three days (weekday, icon, lowest, bar on a scale common to the three days, highest); credit link | Updates every minute. Without a place, while loading, and without weather the card shows time and date alone, followed by "Choose a place" or status text. A missing value is left out. Bars are hidden from assistive technology; conditions have text or an accessible name as well as an icon; degrees Celsius |
| Member filter | Group of buttons: a round "Whole family" icon button, then marker and name per member | Exactly one is pressed; at 680 px or less the name stays as accessible name only |
| Member marker | Initials on the member color; "All" for the whole family; dots only in the narrow month | Dots are decorative: the day's accessible name lists the members |
| Color picker | Radio group "Color" with swatch and visible name; for day colors with a preview of the states | Arrow keys move the selection; the selected one has a check mark. A background used by another state is dashed, disabled, and names that state |
| Settings page | Sections Family, Day panel (a select for the pause after which an unused day closes), Place and time (place with choose, change, remove; time zone for information), Day colors (rows with a sample, edit, reset all); two columns, one at 900 px or less | Each section loads and fails on its own; member rows have color marker, name, upcoming count, edit, and remove with its impact |
| Place search | Dialog with a "Town or city" field, search button, and results with region and country | Searches only on submit; "No place was found" keeps the input |

## Nothing moves by itself

Changing the period, view, or day must not shift controls or the calendar. The loading and empty-period texts lie in the gap above the calendar and take no height. The heading takes the free space of its row above 1200 px and a line of its own below, so the controls keep their place whatever its length; at 680 px or less it names months in short and stays on one line. The page always reserves the space of its scrollbar. A forecast that is already loaded is shown at once.

## Responsive rules

| Width | Behavior |
|---|---|
| Above 1200 px | Calendar and day panel side by side (2.4 : 1, panel at least 320 px), reaching to the lower end of the window from a height of 764 px; lower windows scroll. The agenda starts with the day closed |
| 901–1200 px | Panel below the calendar; 248 px sidebar; details and editing in the dialog |
| 681–900 px | As above with a 210 px sidebar; the settings use one column |
| 680 px or less | Sidebar is a horizontal strip with sign-out; the heading takes its own line and the view switch the full width; month with 48 px days, filled tile for today, and member dots; week with a row of days and the hourly grid of the selected day only; two-column form rows where possible |

The end of every scrolling area under the voice button has 88 px of room; see [voice control](../docs/ARCHITECTURE.md#voice-control).

## Accessibility and motion

- Focus is a 3 px indigo outline with a 2 px offset on every interactive element; it is white on the weather card and lies inside the week's header and all-day row.
- Every control has a visible label or accessible name.
- Text pairs meet 4.5:1 and essential control boundaries 3:1; the pairs above are the verified set.
- Under `prefers-reduced-motion: reduce` all animations and transitions are shortened to 0.01 ms; the close button, dialogs, and period changes still happen.

## Exceptions and change checklist

Divergence from the finanzBuddy anatomy must be recorded in the first table with a rationale. When adding a screen: reuse the shared classes and tokens, check text and control contrast, label every control, handle loading, empty, and error states, test the keyboard path, and check wide, tablet, and narrow layouts.
