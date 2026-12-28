# Proposal

## Why

The root change [`add-homebuddy-voice`](../../../../../openspec/changes/archive/2026-12-28-add-homebuddy-voice/proposal.md) gives homeBuddy voice control, and calendarBuddy is the first product to use it. Under the root capability `homebuddy-voice`, a product publishes its actions as MCP tools and embeds the voice button.

## What Changes

- `calendar-api` serves an MCP endpoint at `/mcp` with tools and previews covering every function of the UI.
- The server takes over two things only the UI does today: converting local times and applying a change to a whole series.
- The UI embeds `<homebuddy-voice>`, proxies `/voice/`, offers the page action `show_calendar`, and reloads after a voice change.
- `calendarbuddy-calendar-api` joins `calendarbuddy-voice`; `calendarbuddy-ui` joins `voicebuddy-embed`.

## Capabilities

### New Capabilities

- `calendar-voice-control`: the MCP tools, previews, and the embedded voice button.

### Modified Capabilities

- `compose-deployment`: the two new network memberships.

## Impact

- `calendar-api` (MCP server, tools, series logic), `ui` (button, proxy, refresh), `docker-compose.yml`, CI paths, documentation.
- The REST API and database schema are unchanged.
- Release order: after voiceBuddy and authBuddy; merged together with the root change, whose bootstrap creates the networks.
