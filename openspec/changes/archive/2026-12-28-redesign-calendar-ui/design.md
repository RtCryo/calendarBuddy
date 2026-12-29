# Design

## Context

See [proposal.md](proposal.md) for the motivation. What shapes the approach today:

- `CalendarPage.tsx` holds URL state (`view`, `date`, `member`), loads the range, and unmounts the whole grid while loading. `views.tsx` renders month, week, and agenda from the same `Chip`.
- `AppointmentDialog.tsx` is one component with the steps `details`, `edit`, `scope-save`, `warn-reset`, `scope-delete`, `confirm-delete`, and `conflict`, always inside the modal `Dialog`.
- The voice button is a fixed 56 px dock at the bottom right, and its host reserves 88 px at the end of the page. With a calendar that fills the window, this shows as an empty strip.
- `homebuddy-container-hardening` forbids outbound internet access for calendarBuddy's containers. Traefik sets no `Content-Security-Policy`, and `Permissions-Policy` blocks geolocation.
- The axios instance in `api/client.ts` adds the bearer token to every request.
- Open-Meteo's forecast and geocoding endpoints were checked on 2026-12-28: both answer without a key and allow any origin.

## Goals / Non-Goals

**Goals:**

- One implementation of details and editing for the panel and the dialog.
- Keep the REST contract for appointments, the recurrence logic, and the validation rules untouched.

**Non-Goals:**

- No palette change, dark mode, drag and drop, or family board (one row per member).
- No changing of the account time zone, no free color input, no change to finanzBuddy, and no shared UI package. The voice button's distances are voiceBuddy's change `add-voice-button-offsets`.
- No weather in the agenda view on narrow screens, and no weather through voice.

## Decisions

### 1. Selected day and shown period are two parameters

`date` is the selected day; without it, today is selected. `at` is a date in the shown period and is only set when it differs from `date`: the centered week in the month, the week in the week view, and the first day in the agenda. `day=closed` marks a closed day.

- Selecting a visible day sets `date` and keeps the shown period by setting `at` if needed. A day outside it, Today, and `show_calendar` remove `at`.
- Previous and next shift both by the same step. The wheel and Page Up or Down change only `at`.
- Existing links with `date` alone stay valid and center that day's week.

The month loads 35 days, far below the API's cap of 100. Its heading is the month of the centered week's Thursday, so a week over two months has one clear heading.

*Alternative:* `date` alone, as today. Then every click on another row would move the grid under the pointer.

### 2. Split the dialog's content from its container

The steps of `AppointmentDialog` move into `AppointmentFlow`, which knows nothing about its container. `DayPanel` renders it in place of the day's list, `Dialog` wraps it below the breakpoint. The container is chosen by `matchMedia('(min-width: 1201px)')` when a flow opens and stays until it closes, so resizing the window never drops a draft.

The panel is not modal: no focus trap and no backdrop. `AppointmentFlow` moves focus into each step itself. It reports whether it has unsaved input, and `CalendarPage` asks before replacing it, with a text choice "Keep editing" or "Discard changes".

*Alternative:* two implementations. Rejected, because the series and conflict steps would drift apart.

### 3. Layout and breakpoints

- Above 1200 px: calendar and panel side by side, the panel `minmax(320px, 1fr)` next to `minmax(0, 2.4fr)`. Both fill the window height; the panel's list scrolls inside it. The existing 900 and 680 px breakpoints stay.
- At 1200 px or less: the panel follows the calendar in the document.
- At 680 px or less: month with 48 px days, and a week view with one row of days and one hourly grid. "+" stays in the header row, because the lower right corner belongs to the voice button.

### 4. Month rows

Row heights: 64 px for a compact past week, `minmax(145px, 1.2fr)` for the centered week, and `minmax(118px, 1fr)` for the others. At 1440 by 900 px this gives about 64, 64, 213, 180, and 180 px. A `ResizeObserver` turns the height into the number of appointment rows, three at least; tests without layout get three. If the window is too low, the page scrolls, and then the wheel keeps its normal meaning.

A pure function in `layout.ts` assigns lanes per week for a given number of rows: bars first (all-day or touching several days, longest first), then timed appointments by start. If anything is hidden, the last row is "+N more". A bar is one button per week spanning its columns, so it is announced once per week. A bar hidden on one of its days is hidden on all days of that week, so it is never broken; the hidden count of each day includes it. A compact week uses the same function with one row and shows markers and the count where more than one appointment falls on a day.

In the `grid` semantics a bar belongs to the cell of its first day in the week; the other cells mention it in the day button's name ("Wednesday, 14 October 2026 (today), 4 appointments").

### 5. Colors come from the existing member keys

Light surfaces use `color-mix(in srgb, var(--member-color) 10%, white)`. Checked for all eight keys: the member color on its surface is at least 5.21:1 (coral), muted text at least 4.92:1 (rose), strong text above 12:1. Bars use the member color with white text. An appointment with several participants takes the first participant's color, in the family's order, and shows all initials. The whole family, when it has more than two members, uses a white surface with a thin border and an "All" marker in the strong text color. Primary is also a member color (indigo) and the color of actions, so it would mislead there.

### 6. Day backgrounds

| State | Default | Further marks |
|---|---|---|
| Past | `#eef2f6` (gray) | lighter weight, muted text, outlined markers |
| Today | `#e8e5fc` (light indigo) | number in a filled circle and "Today"; filled tile in the narrow month |
| Coming | white | bold number, solid markers |
| Selected | 2 px frame in indigo | keeps the background of its state |

The light tone of the other member colors is 13 % of the color mixed with white in OKLab, written down as fixed tokens. Checked for all eight: muted text at least 4.65:1 (slate), every member color as text at least 4.87:1, and a distance to the gray of at least 2.7 (OKLab × 100, sky), so gray and a tone stay distinguishable. On a tone, appointments get a white edge. Days outside the heading's month are not dimmed, because dimming already means "past"; they name their month where it changes.

The page sets the chosen colors as CSS custom properties on the calendar, so the views only know states. `GET /api/account` is loaded before the pages, so no default colors flash up.

### 7. Day colors are part of the account

Changeset `006` adds nullable `day_color_past`, `day_color_today`, `day_color_coming`, and `day_color_selected` to `accounts`, all or none set. Null means the defaults, which live in the API only. Keys are stored instead of color values, so the palette stays in one place. The rule that two states never share a background is checked in the API and prevented in the dialog.

*Alternative:* `localStorage`. Rejected, because a family shares one account on several devices and expects one look.

### 8. Close button

`DayPanel` shows the button on `pointerdown` inside the panel and restarts a three-second timer on every interaction. Hidden means `opacity: 0` and `pointer-events: none`; it stays in the tab order, and `:focus-visible` and `:hover` show it. The fade is an opacity transition, so the global reduced-motion rule already shortens it.

### 9. Weather from the browser

A small module calls `https://api.open-meteo.com/v1/forecast` and `https://geocoding-api.open-meteo.com/v1/search` with `fetch`, `credentials: 'omit'`, and `referrerPolicy: 'no-referrer'`. It must not use the axios instance, which would send the access token. Forecast parameters: rounded coordinates, account time zone, current temperature and weather code, hourly values, and daily maximum and minimum. A table maps WMO weather codes to a short text and one of a few icons; unknown codes show the temperature only. The panel credits "Weather data by Open-Meteo.com", as its license requires.

*Alternatives:* a relay for `calendar-api` like voiceBuddy's. It hides the browsers from the service, but needs a new outbound network, a hardening exception, and a root umbrella change for a decorative panel. The user chose the direct request. Browser geolocation is blocked by the edge and more precise than needed.

### 10. The place is part of the account

The place is chosen in the settings; the closed panel links there when no place is set, or opens the same search dialog.

Changeset `005` adds nullable `weather_place_name`, `weather_latitude`, and `weather_longitude` to `accounts`, with a check that all or none are set. `AccountController` reads the entity instead of extending `AccountPrincipal`, which every request resolves. Coordinates are rounded to two decimals (about 1 km) on the server, so neither the database nor Open-Meteo gets an exact location. The last write wins; a version is not worth it for one value.

### 11. Shell without a top bar

The breadcrumb repeats the active navigation entry, and the product name is in the brand. Without them the top bar only held the email and sign-out, which move to the foot of the sidebar; this gives the calendar 82 px. The footer goes too. The collapsed state (72 px) is kept in `localStorage`, and reading or writing it may fail without effect. The shell differs from finanzBuddy, so `DESIGN_SYSTEM.md` records it as a deviation, as `homebuddy-ui-family` requires. The same applies to select insets and checkboxes.

### 12. Settings page

`/settings` contains the former `FamilyPage` as its first section; `/family` redirects, and both stay allowed return paths after sign-in. Each section loads and fails on its own. The time zone is shown but cannot be changed: existing series and all-day appointments depend on it, so that is a separate task.

### 13. Room for the voice button

calendarBuddy sets the CSS custom properties that the root contract [`homebuddy-voice`](../../../../../openspec/changes/archive/2026-12-29-refine-voice-button-placement/specs/homebuddy-voice/spec.md) offers for the button's distances and its reserve: 56 px from the right and 38 px from the bottom above 1200 px, so the button lies in the panel's corner, 18 and 28 px on narrow screens, and a reserve of 0. In return, the scrolling part of the day panel and, at 1200 px or less, the page get 88 px of padding at their end. With an older voiceBuddy the properties have no effect and the strip stays.

### 14. Today moves at midnight

One hook gives the current date in the account time zone and changes it at midnight and when the page becomes visible again. Without `date` and `at` in the URL the calendar follows it, also into the next week; an open editor stays as it is.

### 15. Icons

Inline SVGs in one `Icons.tsx`, in the stroke style the shell already uses, and one `IconButton` that requires a label and uses it as tooltip and accessible name. No icon library.

## Risks / Trade-offs

- [Open-Meteo sees the household's public IP address, the rounded place, and, through the `Origin` header of cross-origin requests, the calendar's local host name] → Requests are sent only while the panel is shown; nothing about members or appointments is sent; the architecture documentation says so.
- [Open-Meteo's free service is for non-commercial use and may change] → Failure affects the weather only; the module is the single place to replace.
- [The close button is hidden at first and may not be found] → Any press on the panel reveals it, and Escape and keyboard focus work too. This is the behavior the user asked for.
- [Clicking a day no longer adds an appointment, which users may expect] → "+" is always visible and uses the selected day.
- [The month view no longer shows a whole calendar month at once] → The wheel and Page Up or Down move by week, and the arrows by month. This is what the user asked for.
- [Compact past weeks hide titles when a day has several appointments] → Markers and the count stay, and selecting the day lists everything.
- [Two light tones chosen for neighboring states can look alike, such as sky and indigo] → The dialog previews the states side by side, and circle, text, weight, and markers do not depend on color.
- [Long titles are cut in the month grid beside the panel] → The panel shows them in full, and the collapsed sidebar widens the grid by 176 px.
- [Most calendar UI tests rely on the old controls] → Each task group updates the tests of what it changes; no test is dropped without a replacement for its scenario.

## Migration Plan

1. API and UI ship in one release. The changesets are additive. An older UI ignores the new fields; the new UI treats a missing `weatherPlace` as null and missing `dayColors` as the defaults. voiceBuddy's part is released before.
2. To roll back, follow the documented procedure: roll back changesets `006` and `005`, then set the previous version. Only the chosen place and colors are lost.
3. The root change `refine-voice-button-placement` adds the browser's connection to Open-Meteo to the topology in the root `docs/ARCHITECTURE.md`, next to the existing one to OpenAI.
