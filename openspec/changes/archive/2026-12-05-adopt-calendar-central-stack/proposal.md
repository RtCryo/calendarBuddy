# Proposal

## Why

homeBuddy moves to one central Compose project (root change [`add-homebuddy-central-stack`](https://github.com/RtCryo/homeBuddy/blob/main/openspec/changes/archive/2026-12-05-add-homebuddy-central-stack/proposal.md)). calendarBuddy's stack still defines its own Traefik with Let's Encrypt, joins the shared `homebuddy` network, publishes host ports through its override, and names its services by short keys. Its volume `postgres-data` would also collide with finanzBuddy's volume of the same key inside the single project. The central stack needs calendarBuddy on the central edge and its own internal networks only, with container-name service keys, prefixed volumes, and the shared hardening baseline.

## What Changes

- calendarBuddy's `docker-compose.yml` becomes a service file that the root Compose file includes. Service keys become the container names `calendarbuddy-postgres`, `calendarbuddy-calendar-api`, and `calendarbuddy-ui`.
- The service-local Traefik, its labels, the `production` profile, and the Let's Encrypt settings are removed. The central edge serves `calendar.<HOMEBUDDY_DOMAIN>` (**BREAKING**).
- The UI leaves the `homebuddy` network and joins `calendarbuddy-identity`, where it reaches `calendar-api` by container name and authBuddy as `auth`. `calendar-api` joins `calendarbuddy-backend` with PostgreSQL, `calendarbuddy-identity`, and `calendarbuddy-metrics`.
- The data volume is renamed `calendarbuddy-postgres-data`, so that it does not collide with finanzBuddy's volume inside the project `homebuddy`.
- Every container meets the hardening baseline of `homebuddy-container-hardening`, and the UI runs as unprivileged nginx on port 8080 with upstreams by container name.
- `docker-compose.override.yml` is removed. Its host ports are dropped, and local builds move to the root build mode.
- `.env.example` marks `POSTGRES_PASSWORD` as `@generate`, drops `CALENDAR_DOMAIN` and `TRAEFIK_ACME_EMAIL`, and takes the host name from `HOMEBUDDY_DOMAIN`.
- **BREAKING**: calendarBuddy no longer starts from its own folder, and its UI is no longer published on a host port.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `compose-deployment`: the stack becomes a service of the central stack, the identity network replaces the shared `homebuddy` network, the production Traefik requirement is removed, and the image requirement changes with the root build and release flow.

## Impact

- `docker-compose.yml`, `docker-compose.override.yml` (removed), `.env.example`, `ui/` (nginx configuration and port), `README.md` (deployment and network instructions), `docs/ARCHITECTURE.md`.
- No change to the API, the calendar behavior, the token contract, or the database schema.
- Depends on the root bootstrap, shared networks, and build file of `add-homebuddy-central-stack`, and on `adopt-auth-central-stack` for the identity service.
- The root capabilities `homebuddy-stack`, `homebuddy-edge`, `homebuddy-container-hardening`, `homebuddy-monitoring`, and `homebuddy-deployment` are referenced, not restated.
