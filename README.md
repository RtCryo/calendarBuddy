# calendarBuddy

calendarBuddy is the family calendar service in the [homeBuddy workspace](../README.md). It uses the shared homeBuddy account: signing in happens at authBuddy, one sign-in opens every homeBuddy product in a browser, and signing out ends it for all of them. One family account can manage up to 20 member profiles, one-off and recurring appointments of members or of the family in general, and month, week, and agenda views with the selected day beside them. A closed day shows the time and the local weather, and the settings hold the family members, the weather place, and the day colors. With [voiceBuddy](https://github.com/RtCryo/voiceBuddy), signed-in family members can also manage the calendar by voice; see [voice control](docs/ARCHITECTURE.md#voice-control).

See the [documentation map](docs/README.md), [architecture](docs/ARCHITECTURE.md), and [UI design system](ui/DESIGN_SYSTEM.md).

## Local development

Start Docker and run `scripts/homebuddy.sh up --build` in the root workspace: the bootstrap creates the networks `calendarbuddy-identity` and `calendarbuddy-metrics`, starts authBuddy and calendarBuddy, and prints the address of the UI. Open `https://calendar.localhost` after the homeBuddy CA certificate is trusted. `scripts/homebuddy.sh status` shows the health of the containers. The central Prometheus scrapes `calendar-api` over `calendarbuddy-metrics`; see Metrics in `docs/ARCHITECTURE.md`.

## Deployment

calendarBuddy is deployed with the central stack of the root workspace; see its README. The central stack is for fresh installations: it creates a new, empty database and migrates nothing from the earlier calendarBuddy stack, so earlier appointments do not appear. The earlier volume stays on disk. Set `CALENDARBUDDY_VERSION` in `.env` to a released version and run `scripts/homebuddy.sh up` in the root workspace.

A release made before the move to the central stack cannot run in it: its UI listens on port 80, and the central stack expects 8080. To go back across that boundary, run `scripts/homebuddy.sh down`, check out the previous commits of the four repositories, and start the earlier stacks; their volumes are unchanged, and data entered in the central stack stays in its own volumes.

## Tests

Run API tests in `calendar-api/` with `./mvnw verify` and format the sources with `./mvnw spotless:apply` (Spotless with google-java-format, AOSP style). Run UI checks in `ui/` with `npm ci`, `npm run test`, `npm run lint`, and `npm run build`. API integration tests require Docker for PostgreSQL Testcontainers. `shared/series-cases.json` is tested by both components.
