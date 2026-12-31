# Proposal

## Why

calendarBuddy has its own sign-in form, keeps a 24-hour token in the browser's storage, and asks again in every new tab. The root change [`add-single-sign-on`](../../../../../openspec/changes/add-single-sign-on/proposal.md) moves signing in to authBuddy and keeps users signed in. This change is calendarBuddy's part.

## What Changes

- A user without a sign-in is sent to authBuddy and returns to the requested page.
- The token lives in memory only and is renewed without interrupting the user. An open editor keeps its input.
- Signing out ends the sign-in of all products in this browser. If that fails, the user is told.
- The pages for signing in and creating an account are removed. `/login` and `/register` lead into the new flow.
- **BREAKING:** the UI's proxy forwards only the exchange, renewal, and sign-out to authBuddy. `/api/auth/login` and `/api/auth/register` on the calendar host answer 404.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-auth-ui`: signing in through authBuddy, renewal, and signing out everywhere replace the own forms.
- `compose-deployment`: the proxy forwards three paths only.

## Impact

- `ui/src/auth/`, `ui/src/api/client.ts`, `ui/src/voice/`, `AccountProvider`, `App.tsx`, the removed `LoginPage`, `RegisterPage`, and `AuthLayout` with their styles and tests, `ui/nginx.conf`, and documentation.
- `calendar-api` does not change; it accepts the same tokens as before.
- **Order:** after authBuddy's [`add-sign-in-service`](../../../../../authBuddy/openspec/changes/archive/2026-12-30-add-sign-in-service/proposal.md) and the root part run in the installation. [`publish-shared-ui-reference`](../2026-12-30-publish-shared-ui-reference/proposal.md) should be merged before, because its document describes the shell and authentication layout that this change touches.
- **Overlap:** the changes for general appointments, member colors, and voice appointments touch other files, except `App.tsx` and the API client at most.
- **Local development:** the Vite server cannot sign in on its own host; signing in works in the stack started with `homebuddy up --build`.
