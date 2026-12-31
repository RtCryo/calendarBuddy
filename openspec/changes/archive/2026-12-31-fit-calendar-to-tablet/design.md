# Design

## Context

See [proposal.md](proposal.md) for the motivation.

- The tablet (800 × 1280 px at 213 dpi) has a page of about 961 × 601 px across and 601 × 961 px upright. The first gets the layout for 681 to 1200 px, the second the one for 680 px or less. Both are below `WIDE` in `useMediaQuery.ts`.
- Below that boundary the month has fixed row heights (`auto 64px 64px 145px 118px 118px`, or five rows of 48 px), the day panel follows below it, and `main` reserves 88 px for the voice button. Across, header, filter, and grid need about 730 px of 601 px.
- `CalendarPage` keeps the day in the URL (`day=open`) and the appointment flow in component state. Selecting, stepping, and closing each push a history entry, and the flow has none.
- `AppointmentFlow` already runs in two containers: `panel` (with Back, inside the day panel) and `dialog` (with Close).
- The voice button is a fixed 56 px circle with `z-index` 9, placed with `--homebuddy-voice-right` and `--homebuddy-voice-bottom`. Its confirmation windows are in the browser's top layer. Dialogs have `z-index` 10.
- The Android app maps Back to `WebView.goBack()` and puts itself in the background when there is nothing to go back to.

## Goals / Non-Goals

**Goals:** one layout rule for every small window, no change above 1200 px, no change to the app, the API, or voiceBuddy.

**Non-Goals:** detecting the app or a touch screen; a second set of calendar components for small windows.

## Decisions

### 1. The boundary is the existing 1200 px, not the device

Everything here applies when `WIDE` does not match. Both orientations of the tablet are below it, and a browser on the tablet behaves like the app. *Alternatives:* a marker from the app (user agent or query) would need an app release and make the page differ between app and browser; `pointer: coarse` would split laptops with touch screens. The price is that a narrow desktop window gets the sheet and the idle screen too.

### 2. One line, the calendar, one bar

At 1200 px or less `.calendar-page` is a flex column of `100dvh` without page padding: line (56 px), notices, calendar (`flex: 1`, edge to edge), bar. The bar is sticky at the lower end, so the fixed voice button always stands on it, also in low windows whose page scrolls.

| | Across (961 × 601) | Upright (601 × 961) | Below 600 px |
|---|---|---|---|
| Bar | 72 px | 72 px | two rows, 128 px |
| Month rows, least | `64 64 88 88 88` px, the centered week tallest | five of 88 px | five of 48 px |
| A day shows | time and title | title | dots |

Across, line, weekdays (26 px), and bar leave 447 px for the weeks at 601 px; the least heights need 392 px, so 560 px is enough. Upright 807 px are left. 88 px hold the day's number and two rows of 27 px, so `useRows` gets a minimum of two below the boundary. A day needs 110 px for time and title.

`NARROW` (680 px) stays for the week view and forms. The month gets its own query at 600 px, which decides between titles and dots, and equal rows stay up to 680 px. The week's hour region takes the remaining height in place of `min(600px, 70vh)`. The agenda scrolls inside its own region. The heading names months in short in ranges.

**The bar.** Chosen by the owner after two rejected drafts and a study of guidelines and other calendars ([Material toolbars](https://m3.material.io/components/toolbars/guidelines), [Apple toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars), [icon labels](https://www.nngroup.com/articles/icon-usability/)): few groups, one strong accent, and one kind of control instead of a mix of captioned and bare icons.

White, a 1 px `--color-border` line above, controls 48 px high without borders, radius 9 px. Text 16/20 px, 600, strong text color. Icons 24 px with a 2 px stroke in the strong text color, never muted. Pressed: `--color-primary-soft-surface`.

| Control | Form | Above 820 px | 600 to 820 px | Below 600 px |
|---|---|---|---|---|
| Menu | icon | 48 | 48 | 48, second row |
| Family | round initials of 32 px (28 px in the smaller bars), overlapping by 8 px with a 2 px white ring; a selected member's name beside it above 820 px | 140 | 80 | 80, second row |
| Period | arrow, "Today", arrow on one `--color-neutral-bg` track | 48 + 80 + 48 | 44 + 72 + 44 | 44 + 56 + 44, first row |
| View | words on the same kind of track; selected: white with a 1.5 px primary border and dark primary text | 76 + 68 + 84, gaps 2 × 4 | one button "Month" with an arrow down, 96 | the same, first row |
| New | 20 px plus and "New" on `--color-primary-soft-surface`, dark primary text | 96 | 96 | 96, second row |
| Voice | its own button, primary | 56 | 56 | 56, second row |

- Above 820 px: 816 px with padding of 12 and 16 px and gaps of 8, 8, and 20 px. The rest goes to equal parts at both sides of the period, so the groups fill the width.
- From 600 px: 552 px of controls, 16 px padding, and five gaps of at least 6 px, which is 598 px.
- Below 600 px: the first row needs 264 px and the second 312 px, so both fit in 320 px.

Every control has a fixed width, so another view, member, or period moves nothing. More members than fit are counted ("+3"). Family and the short view switch open a small surface above the bar with rows of 56 px and a check mark; they are no history step.

**Voice button.** For `.app-shell:has(.calendar-page)` the two properties place it at the right end of the bar, 16 px from the right (8 px below 820 px) and 8 px from the bottom. Its white glyph is fixed inside voiceBuddy, so it stays the one filled control, and "New" is soft. That fits the tablet, where voice is the main way to add an appointment. Settings keep the present placement and padding.

*Alternatives:* captions below every icon, which take 80 px and look like navigation; controls in the header with only the filter below, which gives the month less room.

### 3. One sheet holds the day and the flow

Below the boundary the content of the `aside` (`DayPanel` or `AppointmentFlow`) is rendered in one `Dialog`, placed at the right edge over the full height, `min(440px, 100% - 48px)` wide, with rounded corners at the left. It slides in within 240 ms, and appears at once with reduced motion. A press on the day opens it; there is no swipe, which would compete with scrolling and with Android's own gestures. `Dialog` gets an optional `onBackdrop`, called when a click starts and ends on the backdrop itself. The page passes it only while the day or details are shown (`reading` already says so). The click is consumed by the backdrop, so nothing beneath reacts.

- The flow uses its `panel` form when it was opened from a day and its `dialog` form otherwise.
- The day's close button does not fade in the sheet.
- While reading, the sheet's layer is below the voice button (`z-index` 8), so a conversation that opened the day can be stopped. While editing it is at 10 as today. The button then stands over the sheet's lower right corner, as over the panel in wide windows, and the scrolling content ends with the same 88 px of room.
- The sheet is not rendered where the panel is omitted (agenda; week at 680 px or less); there an appointment opens the sheet with the flow directly.

### 4. History: one entry for the day, one for the flow

`BrowserRouter` has no blocker, so Back is handled by entries of our own:

- **Open a day:** push `day=open` with `state.layer = 'day'`. **Previous or next day:** replace, keeping the state.
- **Open the flow:** push the same address with `state.layer = 'flow'`.
- **Close by any other way** (outside, Close, Escape, idle): `navigate(-1)` when the current entry carries the layer's marker, otherwise replace without `day`. So a closed layer is never behind the user. Closing day and flow together goes back two entries.
- **Back:** when the flow is open and the entry no longer has its marker, the flow closes. With unsaved input the entry is pushed again and the existing "Discard changes?" is shown; accepting goes back.
- **Menu:** the same markers with `state.layer = 'menu'` (decision 6).
- **Save on another period:** the address below is replaced with the new period first, then the day is opened.

The markers live in the history state, which survives a reload. After a reload the flow is gone, so an entry marked `flow` is treated as the day's, and one marked `menu` as a page without the menu. A copied link with `day=open` has no marker, and closing replaces it. Above 1200 px the present behavior stays. *Alternative:* a data router with `useBlocker` would replace the app's routing for one question.

Whether the web engine skips entries that a script pushed without a touch (a day opened by voice) is checked on the tablet. If it does, Back leaves the page's previous entry instead, and the sheet's other ways to close still work.

### 5. The idle screen is state of the page, not an address

`IdleScreen` is a fixed layer with `z-index` 8: above the page, below the voice button. It is component state of `CalendarPage`, so loading shows the calendar and history gets no entry. Any change of the address hides it, which covers `show_calendar` of the voice assistant.

- `useIdle` runs with the same setting. Below the boundary it also runs while no day is open.
- It hides on `click`, not `pointerdown`, so the same press cannot reach the calendar. Links, buttons, and the place dialog inside keep their function.
- It shows what the owner chose: a clock of about 270 px across and 210 px upright (`clamp`), the date, and one line with the current weather and today's range, on the dark primary color, with place and credit small below.
- The loading of the forecast moves from `ClosedDay` into a hook that `ClosedDay`, the idle screen, and the top line share. The module's cache keeps the limit of one request per 30 minutes and page.
- `ClosedDay` with its outlook stays for the panel of wide windows only.

A conversation started from the idle screen without `show_calendar` keeps the screen; the voice button, its status, and its windows are above it. The page needs no signal from the widget.

### 6. The sidebar becomes a menu over the page

At 1200 px or less `AppShell` renders no fixed sidebar. The same sidebar content, expanded and 248 px wide, opens at the left in a modal layer with the dialog's backdrop, focus rules, and press outside. It lies below the voice button (`z-index` 8), which is at the other side of the window.

- **Button:** `AppShell` provides the open action in a context, and a shared `MenuButton` (44 px, "Open menu") stands first in the calendar's bar and in the heading row of the settings and the not-found page. A floating button would cover content, and a bar of its own would take a row and contradict the contract. Where a page shows a loading or error state without its heading, the shell puts the button above it, so the menu can always be reached.
- **History:** opening pushes an entry with the marker of decision 4, so Back closes it. A link in the menu replaces that entry, so Back then leads to the page before.
- **State:** the menu is closed after loading. Nothing is stored, and the choice that wider windows remember is not touched.
- **One boundary:** it applies below 681 px too. Keeping the strip there would give the tablet a different navigation when it is turned and cost 65 px.

*Alternative:* collapsing the sidebar to 72 px of icons, which the owner declined because it still takes room from the calendar.

### 7. Shared design-system reference

`ui/DESIGN_SYSTEM.md` records in part 1: a product may replace sidebar and strip with a menu button at 1200 px or less, and a dialog that only shows something may close with a press on the backdrop, never one with input. Both are options, so other products need no change and no deviation. The strip stays described for the products that use it, with a note that calendarBuddy no longer does. The calendar's line, bar, sheet, and idle screen go to part 2.

## Risks / Trade-offs

- **A narrow desktop window becomes idle while somebody reads it** → one press returns to the same state, the pause can be longer or never.
- **Navigation needs one press more** → there are two destinations, and the calendar is the one used daily.
- **History markers and React state can disagree** → one helper owns opening and closing; tests cover each way of closing followed by Back.
- **Two rows per day instead of three across** → "+N more" opens the day with all of them, now without scrolling.
- **The on-screen keyboard makes the window low** → the editor is in the sheet, which scrolls inside; the calendar behind keeps its least heights.
- **At 2 m the words in the bar can hardly be read on 7 inches** → the bar is made for arm's length; clock and idle screen are for the distance.
- **Upright, titles are cut after about ten letters** → the color and the sheet tell the rest; this replaces dots without any title.
- **The idle screen covers a failed load** → it reads as before; after a press the error and Retry are there.

## Migration Plan

Release calendarBuddy after `refresh-open-calendar`. No data changes. Going back to the previous version restores the old layout; a stored sidebar choice stays valid in both directions.

## Checked on the tablet

A test build was checked on 31 December 2026 on an SM-T230NZ (Android 8, WebView 138, 961 x 601 CSS px) in the homeBuddy app, in both orientations: line, bar, menu, day sheet, Back, editor with the on-screen keyboard, discard question, saving and deleting an appointment, and the idle screen after the pause and on the top line.

- With the view choice or the family choice open, Back does not close it: it is no history step (decision 2), so Back leaves the page, or the app when there is no page before. A press outside and the choice itself close it.
- While the keyboard is open, the system shows its status bar and the sheet scrolls, so Save is reached after closing the keyboard.
- The checks that need speech (the voice button in every state, Back for a day opened by voice, a conversation from the idle screen) are done by the owner under task 1.3 of the umbrella change `improve-calendar-on-tablet`, after the release.

