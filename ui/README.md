# calendarBuddy UI

React application for the family calendar, with the pages `/calendar` and `/settings` (family members, color of general appointments, weather place, day colors; `/family` redirects there). See the [service architecture](../docs/ARCHITECTURE.md) and the [design system](DESIGN_SYSTEM.md), which is the shared reference of all homeBuddy UIs.

## Signing in

The UI has no sign-in form: authBuddy's pages at `auth.<domain>` do that, and the UI obtains its token through its own host (see [sign-in and session](../docs/ARCHITECTURE.md#sign-in-and-session)). A page starts in one of these states:

| State | Shown |
|---|---|
| Renewal running | "Signing you in…" |
| Signed out | The browser goes to authBuddy and comes back to the requested page |
| authBuddy unavailable | "Sign-in is temporarily unavailable", with new attempts and "Try now" |
| Unexpected answer, or a failed sign-in | "Signing in did not work", with "Try again" |

## Local development

`npm run dev` serves the UI, but signing in does not work on the Vite server: authBuddy knows the product hosts only. Use the stack of the root workspace (`scripts/homebuddy.sh up --build`) and open `https://calendar.localhost`. Tests replace authBuddy with a stand-in (`fakeAuth` in `src/test-utils.ts`).
