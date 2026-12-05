# Tasks

## 1. Compose stack

- [x] 1.1 Rename the service keys to `calendarbuddy-postgres`, `calendarbuddy-calendar-api`, and `calendarbuddy-ui`, and update `depends_on` to match.
- [x] 1.2 Rename the volume `postgres-data` to `calendarbuddy-postgres-data`.
- [x] 1.3 Set the networks and aliases of design decision 1: `calendarbuddy-backend` (internal, alias `postgres`), `calendarbuddy-identity`, `calendarbuddy-metrics`, and `homebuddy-edge` for the UI. Remove the `default` and `homebuddy` networks.
- [x] 1.4 Remove the `traefik` service, the `traefik-acme` volume, every `traefik.*` label, the `profiles` entry, and every `ports` entry.
- [x] 1.5 Add the `x-hardening` and `x-logging` anchors and apply the fields of root decision 8 to every service, with the users, writable paths, and limits of design decision 2.
- [x] 1.6 Delete `docker-compose.override.yml`.

## 2. Configuration

- [x] 2.1 `.env.example`: mark `POSTGRES_PASSWORD` with `@generate`, remove `CALENDAR_DOMAIN` and `TRAEFIK_ACME_EMAIL`, and keep `CALENDARBUDDY_VERSION` at the latest release.

## 3. UI

- [x] 3.1 Switch the UI image to `nginx-unprivileged` and its port to 8080, and update the healthcheck to `http://127.0.0.1:8080/`.
- [x] 3.2 Change the upstreams to `calendarbuddy-calendar-api:8080` for `/api/` and `auth:8080` for `/api/auth/`, and set `real_ip_header X-Forwarded-For` with `set_real_ip_from` for the private ranges.

## 4. Documentation

- [x] 4.1 `README.md`: replace the production Traefik section with the central workflow (`scripts/homebuddy.sh up`, the CA certificate, `HOMEBUDDY_DOMAIN`), remove the manual `docker network create` instructions, and state that the renamed volume is new.
- [x] 4.2 `docs/ARCHITECTURE.md`: update the topology, the network table, and remove the port list; also remove the production profile.

## 5. Verification

- [x] 5.1 Run `openspec validate adopt-calendar-central-stack --strict` in this repository.
- [x] 5.2 With the root change in place, `docker compose -f docker-compose.yml config` in the root workspace lists the three containers, no `ports` for them, and no volume key that collides with another service.
  - Result: The root configuration lists the three containers, none with `ports`; its only volume key, `calendarbuddy-postgres-data`, is unique.
- [x] 5.3 Run the root hardening check on the calendarBuddy containers and record the result.
  - Result: `scripts/ci/check-hardening.sh` passes all three containers in the default and build modes, with no exception.

## 6. Review findings

- [x] 6.1 Document in `README.md` and `docs/ARCHITECTURE.md` that the central stack is for fresh installations and that releases from before it cannot run in it, and replace the standalone Compose commands of the delivery section.
