# calendarBuddy

calendarBuddy is the family calendar service in the [homeBuddy workspace](../README.md). It uses the shared homeBuddy account from authBuddy. One family account can manage up to 20 member profiles, one-off and recurring appointments, and month, week, and agenda views.

See the [documentation map](docs/README.md), [architecture](docs/ARCHITECTURE.md), and [UI design system](ui/DESIGN_SYSTEM.md).

## Local development

Start Docker and run `scripts/homebuddy.sh up --build` in the root workspace: the bootstrap creates the networks `calendarbuddy-identity` and `calendarbuddy-metrics`, starts authBuddy and calendarBuddy, and prints the address of the UI. Open `https://calendar.localhost` after the homeBuddy CA certificate is trusted. `scripts/homebuddy.sh status` shows the health of the containers. The central Prometheus scrapes `calendar-api` over `calendarbuddy-metrics`; see Metrics in `docs/ARCHITECTURE.md`.

Run API tests in `calendar-api/` with `./mvnw verify` and format the sources with `./mvnw spotless:apply` (Spotless with google-java-format, AOSP style). Run UI checks in `ui/` with `npm ci`, `npm run test`, `npm run lint`, and `npm run build`. API integration tests require Docker for PostgreSQL Testcontainers.
