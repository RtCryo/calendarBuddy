# Proposal

## Why

On the family's tablet (about 961 × 601 CSS px across, 601 × 961 upright) the month does not fit into the window, a selected day opens below it, and the time and weather can only be seen after scrolling. The page's frame, headings, and the voice button's reserve take the room that the calendar needs. The tablet is the family board, so the calendar has to be readable without touching it.

## What Changes

All changes apply to windows of 1200 px or less, in the app and in browsers. Wider windows stay as they are.

- **The calendar gets the window.** One slim line at the top shows the period, the weather, and the time. The month or week fills everything below it without page scrolling. Upright, the month shows titles instead of dots.
- **One bar at the lower end holds all controls**, in three groups with room for the voice button: menu and family, period, view and "New". Views and Today are words, the family is shown by its initials, and nothing has a caption below an icon.
- **A press on a day slides a sheet in from the right** over the calendar instead of opening the day below it. A press outside it, Back, Escape, or Close hides it. An appointment's details and the editor open in the same sheet. Unsaved input is still protected: a press outside does nothing while editing, and Back asks first.
- **Time and weather become an idle screen.** After the pause the family chose, they fill the window with a very large clock and the current weather; a press shows the calendar again. A press on the weather and time in the top line opens them at any moment. They no longer stand below the calendar.
- **No sidebar on the page.** The sidebar, and the strip at the top of narrow windows, give their room to the content on every page. A menu button, in the calendar's bar and beside the heading of other pages, opens the sidebar over the page; it is always closed after loading.
- **"Today" only shows the current week** in these windows; it does not open the sheet.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-view-ui`: the calendar fits the window; the bar with its controls and the member filter; month rows and titles, and the "Today" action.
- `calendar-day-panel`: the day opens in a sheet, how it closes, and what happens after the pause.
- `weather-clock`: weather and time above the calendar and as an idle screen.
- `workspace-shell-ui`: the menu button in place of sidebar and strip.
- `calendar-settings`: what the pause controls.

## Non-goals

- A widget on Android's own home or lock screen, or changes to the Android app.
- Appointments, coming hours, or the next days on the idle screen; wider windows still show the outlook.
- Opening or closing the day by swiping.
- Changes to the settings page's layout, apart from the menu button.

## Impact

- **`ui`:** calendar page, shell, dialog, day panel, time and weather, styles, and their tests. API and database are unchanged.
- **`ui/DESIGN_SYSTEM.md`:** the shared shell and dialog patterns get an option that the other products may use; they do not have to change.
- **Root contract:** the menu button needs the root change [`improve-calendar-on-tablet`](../../../../openspec/changes/improve-calendar-on-tablet/proposal.md).
- **Order:** after [`refresh-open-calendar`](../refresh-open-calendar/proposal.md), which changes the same files and is not merged yet.
- Narrow desktop windows and phones get the same behavior, including the bar, the menu button, and the idle screen.
- The weather service is asked while the calendar is open in these windows, still at most every 30 minutes per page.
