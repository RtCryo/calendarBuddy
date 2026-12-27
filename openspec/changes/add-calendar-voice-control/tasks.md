# Tasks

## 1. MCP endpoint

- [x] 1.1 Add the stateless MCP server with `get_context`, after the voiceBuddy spike has confirmed the versions. Verify with tests for tool listing and 401.
- [x] 1.2 Add local-time conversion, `find_appointments`, `create_appointment`, `update_appointment`, and the two member tools with defaults and partial updates. Verify with tests for strict schemas, account isolation, daylight saving, defaults, and errors equal to the REST API.

## 2. Critical actions

- [x] 2.1 Port `applyToSeries` to Java with the shared cases. Verify that the Java and Vitest tests pass on the same file and that CI runs both when `shared/` changes.
- [x] 2.2 Add `update_appointment_series`, `delete_appointments`, `remove_family_member`, and their previews. Verify with tests for one occurrence, whole series, version conflicts, and changed removal impact, and that the REST tests pass unchanged.

## 3. UI

- [x] 3.1 Add the `/voice/` proxy in `nginx.conf` and the Vite dev server. Verify that the UI starts without voiceBuddy.
- [x] 3.2 Embed the element with `show_calendar`, `onChanged`, and the sign-in flow. Verify with UI tests for visibility, refresh, and an open dialog.

## 4. Deployment and documentation

- [x] 4.1 Join the two networks in `docker-compose.yml`. Verify with `docker compose config` in the root workspace once the root change includes them.
- [x] 4.2 Update `README.md`, `docs/ARCHITECTURE.md`, and `docs/README.md`. Verify that the links resolve.
