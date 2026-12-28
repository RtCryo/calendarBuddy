# Design

## Context

The tool set and MCP contract are decided in the [root design](../../../../../openspec/changes/archive/2026-12-28-add-homebuddy-voice/design.md), decisions 6 (endpoint, confirmation, previews) and 7 (calendar tools). `AppointmentService` and `FamilyMemberService` hold validation, recurrence, and version checks. Local-time conversion (`ui/src/calendar/dates.ts`) and whole-series edits (`ui/src/calendar/series.ts`) exist only in the UI.

## Goals / Non-Goals

**Goals:** every UI function is available as a tool, with the same rules and results.

**Non-Goals:** changes to the REST API or database schema, voice-specific domain rules, other AI clients.

## Decisions

### A. MCP server

Spring AI's MCP server starter with stateless Streamable HTTP, in a package `mcp`. It sits behind the existing security filter chain, so `/mcp` needs a token with the audience `calendarbuddy`; nginx proxies only `/api/`. Input schemas are written and checked by hand so that each has `additionalProperties: false`. The first task confirms the version against the spike of the voiceBuddy change.

### B. Tools call the services

Tools use `AppointmentService`, `FamilyMemberService`, and `CalendarMetrics` directly, with the account and time zone of the token. A `ResponseStatusException` becomes a tool error with the same message as the REST API.

### C. Partial updates are merged in one transaction

An omitted field keeps its value and an empty string clears it. A new service method reads, merges, and writes in one transaction, using the version the tool call or preview supplies.

### D. Series changes in Java

A Java port of `applyToSeries`. Shared cases live in `shared/series-cases.json` at the repository root and are read from disk by a JUnit test and a Vitest test, so that the UI build context does not need the file. CI runs both components when `shared/` changes.

### E. Previews bind what was shown

`preview_delete_appointments` and `preview_update_appointment_series` return bound arguments with the versions just read. Family members have no version, so `preview_remove_family_member` binds the two counts of the removal impact, and `remove_family_member` rejects the call when they no longer match.

### F. UI

A small hook loads `/voice/widget.js`, creates the element inside the protected shell, and registers it. `onChanged` is delivered to the current page, which reloads without showing a loading state, so open dialogs stay mounted. `show_calendar` sets the `date`, `view`, and `member` search parameters. nginx resolves `voicebuddy-app` lazily, like `auth`, so the UI starts without it.

## Risks / Trade-offs

- [Series logic in two languages could drift] → Shared cases.
- [Spring AI's generated schemas are not strict] → Hand-written schemas and a test over every published tool.
- [Times that occur twice at the end of daylight saving] → The earlier offset is used; skipped times are rejected.
