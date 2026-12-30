# calendarBuddy contributor instructions

This repository is an independent homeBuddy service. Write code, comments, documentation, specifications, and commit messages in English.

Read `docs/ARCHITECTURE.md`, the relevant OpenSpec capability, and the root homeBuddy contract before changing authentication, service boundaries, routing, ports, or shared UI foundations. Cross-service contracts and umbrella rollout plans belong in the root `openspec/`; calendarBuddy behavior belongs here.

Keep `docs/ARCHITECTURE.md` aligned with code and Compose configuration. Keep `docs/README.md` linked to current capabilities, implementation entry points, and archived changes. Validate changes with `openspec validate <name> --strict`. Format `calendar-api` Java sources with `./mvnw spotless:apply`; CI runs `spotless:check`.

The UI follows `ui/DESIGN_SYSTEM.md` and `ui/AGENTS.md`. That document is the shared design-system reference of all homeBuddy products: change a shared value or pattern together with the code, and announce it to the other products.
