# Proposal

## Why

An appointment added on a phone does not appear on another open calendar until somebody uses that page. The tablet hangs on the wall as the family board, so nobody uses it for hours. The root change [`add-homebuddy-android`](../../../../../openspec/changes/add-homebuddy-android/proposal.md) requires every product on the board to keep its visible page current by itself.

## What Changes

- While a signed-in page is visible, it reads its data again about once a minute, and once when it becomes visible again. This applies to every browser, not only the tablet.
- Dialogs, the editor, and typed input stay as they are.
- When such a read fails, the page keeps what it shows and tries again. This also applies to the read after a change by voice, which today replaces the calendar with an error.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar-view-ui`: the open pages keep themselves current.

## Impact

- `ui`: data loading of the calendar, the account, and the family list, and their tests.
- API and database: no change. Each visible page sends a few more small requests per minute; hidden pages send none.
- **Order:** independent of androidBuddy's [`add-android-app`](../../../../../androidBuddy/openspec/changes/add-android-app/proposal.md).
