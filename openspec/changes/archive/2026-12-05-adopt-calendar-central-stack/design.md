# Design

## Context

The root change `add-homebuddy-central-stack` defines the central project, the shared networks, the edge, the hardening baseline, and the host-port rule. This change applies them to calendarBuddy. Decisions that the root change makes are referenced by number and are not repeated.

## Decisions

### 1. Service keys, volumes, and networks

Service keys are the container names (root decision 1). Volume keys are prefixed with the service name, because Compose volume keys are scoped to the project `homebuddy`, where finanzBuddy also defines `postgres-data`. The PostgreSQL volume becomes `calendarbuddy-postgres-data`. Inside the stack, PostgreSQL keeps the DNS name `postgres` as an alias on `calendarbuddy-backend`, so `SPRING_DATASOURCE_URL` stays `jdbc:postgresql://postgres:5432/...`.

| Container | Networks | Alias |
|---|---|---|
| `calendarbuddy-postgres` | `calendarbuddy-backend` | `postgres` |
| `calendarbuddy-calendar-api` | `calendarbuddy-backend`, `calendarbuddy-identity`, `calendarbuddy-metrics` | none |
| `calendarbuddy-ui` | `homebuddy-edge`, `calendarbuddy-identity` | none |

`calendarbuddy-backend` is declared in this file with `internal: true`. `calendarbuddy-identity` and `calendarbuddy-metrics` are external and created by the root bootstrap. The file does not define a `default` network and does not join `homebuddy`. The UI does not join the backend network (root `homebuddy-deployment`).

### 2. Hardening baseline per container

Every container carries the common fields of root decision 8. The values that differ are these:

| Container | User | Writable paths | Memory / PIDs | Capabilities |
|---|---|---|---|---|
| `calendarbuddy-postgres` | `70:70` | the `calendarbuddy-postgres-data` volume at `/var/lib/postgresql`; tmpfs at `/var/run/postgresql` and `/tmp` | 512m / 256 | none |
| `calendarbuddy-calendar-api` | `app` | tmpfs at `/tmp` | 768m / 512 | none |
| `calendarbuddy-ui` (`nginx-unprivileged`, port 8080) | `101` | tmpfs at `/tmp` and `/var/cache/nginx` | 64m / 64 | none |

The starting limits follow root decision 8 and are tuned during root task 6.2.

### 3. Edge and UI

The root Traefik serves `calendar.<HOMEBUDDY_DOMAIN>` and `calendar.localhost` (root `homebuddy-edge`). The UI's Traefik labels, the service-local Traefik, and the `traefik-acme` volume are removed. The UI listens on port 8080. Its upstreams are `calendarbuddy-calendar-api:8080` for `/api/` and `auth:8080` for `/api/auth/`, both over `calendarbuddy-identity`. It sets the client address from `X-Forwarded-For` for private-range proxies (root decision 9).

### 4. Secrets and configuration

`POSTGRES_PASSWORD` is marked `@generate` in `.env.example`. The bootstrap warns about the placeholder `change-me` in an existing `.env` without changing it. `CALENDAR_DOMAIN` and `TRAEFIK_ACME_EMAIL` are removed; the host name comes from `HOMEBUDDY_DOMAIN` in the root `.env`.

### 5. Local development

No host port is published in any mode; the old development ports 3010, 8081, and 5433 disappear. The UI is opened through `https://calendar.localhost`, and PostgreSQL is reached with `docker exec`. Local builds come from the root build file, so this repository has no build section for production images.

## Risks / Trade-offs

- [Renaming the volume leaves the existing `postgres-data` volume of a developer machine unused] → This is the documented consequence of the central project (no data migration is part of this change). The README says so, and the old volume can be deleted by hand.
- [The UI's upstream names change, so a cached nginx configuration breaks the proxy] → The change is part of the UI image; no runtime cache exists outside the container.
