# compose-deployment Specification

## Purpose
Defines how calendarBuddy runs as part of the central homeBuddy stack, locally and in production, alongside the other homeBuddy services.

## Requirements

### Requirement: calendarBuddy runs as its own Compose stack
The repository SHALL provide a Docker Compose service file with PostgreSQL, `calendarbuddy-calendar-api`, and `calendarbuddy-ui`, which the root `docker-compose.yml` includes. Configuration SHALL come from an `.env` file documented by `.env.example`. Services SHALL have health checks, start in dependency order, and use `calendarbuddy-` container names as their service keys. Each service SHALL use a dedicated database and dedicated volumes whose keys carry the `calendarbuddy-` prefix. The file SHALL NOT define Traefik, a Compose profile, a host port, or a `default` network. Secrets SHALL NOT be committed.

#### Scenario: Start locally
- **WHEN** a developer runs `scripts/homebuddy.sh up` in the root workspace
- **THEN** `calendarbuddy-postgres`, `calendarbuddy-calendar-api`, and `calendarbuddy-ui` become healthy, and the calendar is reachable at `https://calendar.localhost`

#### Scenario: Run beside finanzBuddy
- **WHEN** finanzBuddy's services run in the same central project
- **THEN** calendarBuddy starts without container-name, volume, or network conflicts

### Requirement: Production runs the released calendarBuddy images
The Compose file SHALL run `calendarbuddy-calendar-api` and `calendarbuddy-ui` from `ghcr.io/rtcryo/calendarbuddy-<component>:${CALENDARBUDDY_VERSION}` without `build:` sections, and SHALL fail with a message naming `CALENDARBUDDY_VERSION` when the variable is unset, as root capability `homebuddy-delivery` requires. The repository SHALL NOT contain `docker-compose.override.yml`. Local builds of both components SHALL come from the root build mode and be tagged `calendarbuddy-<component>:dev`. `.env.example` SHALL define `CALENDARBUDDY_VERSION` with the latest released version. PostgreSQL keeps its pinned upstream image; networks, routing, and aliases are unchanged.

#### Scenario: Deploy a release
- **WHEN** an operator sets `CALENDARBUDDY_VERSION=1.0.0` in `.env` and runs `scripts/homebuddy.sh up` in the root workspace
- **THEN** the calendarBuddy application containers run the `1.0.0` images and keep their networks and aliases

#### Scenario: Version variable missing
- **WHEN** the central stack starts while `CALENDARBUDDY_VERSION` is unset
- **THEN** Compose fails with a message naming `CALENDARBUDDY_VERSION`

#### Scenario: Local development
- **WHEN** a developer runs `scripts/homebuddy.sh up --build` in the root workspace
- **THEN** both components are built from the working tree and tagged `calendarbuddy-<component>:dev`

### Requirement: calendarBuddy network membership
`calendarbuddy-postgres` SHALL join only `calendarbuddy-backend`, with the alias `postgres`. `calendarbuddy-calendar-api` SHALL join `calendarbuddy-backend`, `calendarbuddy-identity`, `calendarbuddy-metrics`, and `calendarbuddy-voice`. `calendarbuddy-ui` SHALL join `homebuddy-edge`, `calendarbuddy-identity`, and `voicebuddy-embed`, and SHALL NOT join `calendarbuddy-backend`, `calendarbuddy-voice`, or any metrics network. `calendarbuddy-backend` SHALL be declared internal in this file. The external networks SHALL be created by the root bootstrap.

#### Scenario: A UI cannot reach the database
- **WHEN** a process in `calendarbuddy-ui` connects to `postgres` or `calendarbuddy-postgres`
- **THEN** the name does not resolve and the connection fails

#### Scenario: The API reaches its database
- **WHEN** `calendarbuddy-calendar-api` connects to `postgres:5432`
- **THEN** the connection succeeds over `calendarbuddy-backend`

#### Scenario: voiceBuddy reaches the tools
- **WHEN** `voicebuddy-app` connects to `calendarbuddy-calendar-api:8080`
- **THEN** the connection succeeds over `calendarbuddy-voice`

### Requirement: calendarBuddy reaches the identity service over its identity network
The UI and `calendar-api` SHALL join the external, internal-only network `calendarbuddy-identity` defined by the root capability `homebuddy-deployment`, on which authBuddy is reachable as `auth`. Under `/api/auth/`, the UI SHALL forward only the paths `/api/auth/token`, `/api/auth/refresh`, and `/api/auth/logout` to authBuddy and answer everything else with 404. It SHALL proxy all other `/api/` requests to `calendarbuddy-calendar-api` over that network, so the browser uses one origin. `calendar-api` SHALL be configured with authBuddy's JWKS URI, issuer, and the `calendarbuddy` audience through environment variables.

#### Scenario: Sign in through the UI proxy
- **WHEN** the browser exchanges a code at `/api/auth/token` on the calendarBuddy origin
- **THEN** the request reaches authBuddy and the issued token is accepted by `calendar-api`

#### Scenario: API fetches the signing keys
- **WHEN** `calendar-api` validates a token with an unknown key id
- **THEN** it fetches `http://auth:8080/.well-known/jwks.json` over `calendarbuddy-identity`

#### Scenario: API is not reachable from another stack
- **WHEN** a container of another stack resolves `calendarbuddy-calendar-api`
- **THEN** the name does not resolve

#### Scenario: Password through the product's host
- **WHEN** a client requests `/api/auth/login`, `/api/auth/register`, `/api/auth/authorize`, or a path that normalizes to one of them on this origin
- **THEN** the response is 404 and the request does not reach authBuddy

#### Scenario: Address disguised as a voice path
- **WHEN** a client requests an address under `/voice/` that another server could read as a path under `/api/auth/`
- **THEN** voiceBuddy receives it as a path under `/voice/`

#### Scenario: Cookies and origin
- **WHEN** a browser renews its token through this origin
- **THEN** authBuddy receives the cookie, the `Origin` header, and the client's address, and a cookie it sets reaches the browser unchanged

### Requirement: Hardening baseline for calendarBuddy containers
Every container of this file SHALL meet the baseline of root capability `homebuddy-container-hardening`. `calendarbuddy-postgres` SHALL run as `70:70` with writable paths limited to its volume `calendarbuddy-postgres-data` and the tmpfs mounts `/var/run/postgresql` and `/tmp`. `calendarbuddy-calendar-api` SHALL run as the non-root user `app` with a writable tmpfs at `/tmp` only. `calendarbuddy-ui` SHALL run as user `101` with writable tmpfs mounts at `/tmp` and `/var/cache/nginx` only. Memory and process limits SHALL be those in design decision 2. No container SHALL hold a Linux capability.

#### Scenario: Write outside the writable paths
- **WHEN** a process in `calendarbuddy-calendar-api` tries to create a file in `/app`
- **THEN** the write fails with a read-only file system error and the API keeps working

#### Scenario: Inspect the running containers
- **WHEN** an operator inspects the calendarBuddy containers
- **THEN** each shows `no-new-privileges`, no added capabilities, a read-only root file system, its user above, and its memory and process limits

### Requirement: The UI serves unprivileged on port 8080 behind the edge
The UI SHALL run `nginx-unprivileged` and listen on port 8080. Its upstreams SHALL be `calendarbuddy-calendar-api:8080` for `/api/` and `auth:8080` for the forwarded paths under `/api/auth/`, both over `calendarbuddy-identity`. It SHALL set the client address from `X-Forwarded-For` for requests from private-range proxies (root capability `homebuddy-edge`). It SHALL NOT publish a host port in any mode.

#### Scenario: Client address reaches the API
- **WHEN** a device behind the edge sends a request to `/api/`
- **THEN** the API receives, in `X-Forwarded-For`, the address that the edge received for the client (root capability `homebuddy-edge`), not the edge's own address
