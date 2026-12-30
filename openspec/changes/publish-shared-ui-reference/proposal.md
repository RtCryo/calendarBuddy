# Proposal

## Why

The root change [`adopt-calendar-ui-style`](../../../../openspec/changes/adopt-calendar-ui-style/proposal.md) makes calendarBuddy the reference for everything the homeBuddy UIs share. `ui/DESIGN_SYSTEM.md` cannot serve as one yet: it lists only what differs from finanzBuddy and sends the reader there for everything else.

## What Changes

- `ui/DESIGN_SYSTEM.md` defines every shared token, size, state, and pattern itself, and separates them from the patterns that exist only in a calendar.
- It links to finanzBuddy only for the patterns finanzBuddy owns: data tables, numbered pagination, the detail panel at the side, and the file drop zone.
- It defines the narrow strip for up to four destinations, which finanzBuddy and voiceBuddy need.
- Specs, contributor instructions, and the UI README stop naming finanzBuddy as the reference.
- The app looks and behaves as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-design-system`: calendarBuddy owns the shared anatomy instead of adopting finanzBuddy's.
- `workspace-shell-ui`: the shell is the shared one that `homebuddy-ui-family` defines.

## Impact

- `ui/DESIGN_SYSTEM.md`, `ui/AGENTS.md`, `ui/README.md`, `AGENTS.md`, `openspec/config.yaml`, and `docs/README.md`. No change to code, styles, API, or data.
- **Order:** first of the per-service changes. finanzBuddy, voiceBuddy, and later authBuddy link to the result.
- **Overlap:** [`color-appointments-by-member`](../color-appointments-by-member/proposal.md) and [`add-general-appointments`](../add-general-appointments/proposal.md) also edit `ui/DESIGN_SYSTEM.md`, but only its calendar sections, and modify other requirements. This change goes first if possible; otherwise it is rebased.
