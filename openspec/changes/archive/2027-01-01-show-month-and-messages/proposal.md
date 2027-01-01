# Proposal

## Why

On the tablet the calendar showed past weeks small and coming ones large, so the cells changed their size while paging, and the heading named a month of which only a part was visible. Texts told the family what it could see itself ("No appointments in this period") or what it could set up later. The bar mixed words and icons and had no clear groups.

## What Changes

- The month view shows one whole month: the four to six weeks it touches, all of the same height, fitted to the window. Days of the neighboring months are pale. Previous, next, Page Up and Down, and the wheel move by one month.
- At 1200 px or less, a swipe over the calendar moves to the next or previous period.
- The bar of smaller windows holds icons only, in clear groups, with a larger voice button in its middle.
- Hints about what could still be set up are messages behind a bell in the sidebar or menu, with their number on it, and no longer stand on the calendar. An empty period has no visible notice.
- The time and weather no longer replace the calendar or a day during a conversation with the voice assistant. Only touches counted as use, so they appeared while the family was speaking.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-view-ui`: month view, navigation, bar, and empty states.
- `workspace-shell-ui`: messages behind a bell.
- `calendar-day-panel`, `weather-clock`: a conversation counts as use.

## Impact

- UI only; API and data stay the same. The month loads four to six weeks instead of five.
- The bar places the voice button with new properties of voiceBuddy, which also says when a conversation begins and ends (`enliven-voice-button`), so voiceBuddy is released first. With an older voiceBuddy the button stands off the middle of the bar.
- Part of the root change [`improve-calendar-on-tablet`](https://github.com/RtCryo/homeBuddy/blob/main/openspec/changes/improve-calendar-on-tablet/proposal.md).
