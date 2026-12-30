# Proposal

## Why

Some appointments concern no particular person: the chimney sweep, a delivery, bin collection. Today every appointment needs at least one family member, so the editor refuses them, and voice control asks who takes part, although the user has already said everything there is to say.

## What Changes

- An appointment may have no participants. It is then a **general appointment**, belonging to the family as a whole. This applies in the editor, the API, and by voice, to single and repeating appointments.
- When nobody is named, the appointment is saved as general instead of being rejected or asked about. This also holds for a family with one member, who is no longer added automatically, and for a family without members, which can now plan appointments.
- The family chooses the color of general appointments in the settings: one of the eight member colors or graphite, the default. All general appointments share this color.
- The calendar shows general appointments in this color and calls them "General". They appear when the whole family is shown, not when one member is selected.
- Voice control creates, finds, changes, and deletes general appointments, makes an existing one general or assigns it to members, and changes their color.

A general appointment differs from one in which every member takes part: that one stays "Whole family", has all members' colors, and appears for each member.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `appointments`: participants are optional; member queries leave general appointments out.
- `calendar-settings`: choosing and storing the color of general appointments.
- `calendar-view-ui`: display of general appointments, and creating them in the editor, also without members.
- `calendar-voice-control`: no participants means general; a new tool changes the color.
- `family-members`: an empty family no longer has to add a member before planning.
- `ui-design-system`: graphite as a ninth color, only for general appointments.

## Impact

- `calendar-api`: appointment validation, one nullable column on `accounts`, one account endpoint, MCP tools, and their tests.
- `ui`: appointment appearance, editor, calendar page, settings, reload after voice changes, `DESIGN_SYSTEM.md`, and tests.
- `voiceBuddy`: no change. It reads calendarBuddy's tools when a conversation starts and has no product-specific behavior.
- Root workspace: no change. The contract `homebuddy-voice` stays as it is, and only one service is affected.
- Builds on `show-time-and-weather-by-default` and `color-appointments-by-member`, which change the same requirements and files. Both have to be archived first.
