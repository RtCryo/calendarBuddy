# Design

## Context

The flow, cookies, and lifetimes are in the root [design](../../../../../openspec/changes/add-single-sign-on/design.md); the endpoints and answers are in authBuddy's [design](../../../../../authBuddy/openspec/changes/archive/2026-12-30-add-sign-in-service/design.md).

Today `auth/storage.ts` keeps the token in `sessionStorage`, `api/client.ts` adds it to requests and calls `expireSession` on 401, and `VoiceAssistant` passes both functions to the voice widget. The widget asks for the token synchronously every second and ends the conversation when it gets `null`.

## Goals / Non-Goals

**Goals:** no lost input, no loops of redirects, and an unchanged contract with the voice widget.

**Non-Goals:** saving drafts of an open editor beyond the end of a sign-in, a shared package for the products, and signing in from the Vite server.

## Decisions

### 1. One session module owns the token

`auth/session.ts` replaces `auth/storage.ts`. The module holds token, email, account id, and expiry in memory, and it alone calls `/api/auth/`. At start, the app calls `POST /api/auth/refresh` before it shows anything of the user:

| Answer | Result |
|---|---|
| 200 | The app opens |
| 401 | The browser goes to authBuddy |
| No answer, 429, 5xx | "Sign-in is temporarily unavailable", with new attempts at growing intervals up to 30 seconds and a button |
| Anything else, such as 403 | An error with a button; no redirect, because authBuddy has not said that the user is signed out |

Afterwards it renews when less than one minute is left, when the page becomes visible again, and once after a 401 from an API, whose request it then repeats once. A second 401 is shown as an error, so that a wrongly configured API causes no loop. Callers at the same time wait for the same renewal. The remaining time follows from `expiresInSeconds` and the monotonic clock (`performance.now()`) and is checked again when the page becomes visible, because timers stop while a device sleeps.

### 2. The way to authBuddy and back

The auth host is `auth.` plus the own host name without its first label; the address therefore needs no setting. State, verifier, and return path are stored in `sessionStorage` under `calendarbuddy.sign-in` and deleted when the callback page reads them. `/auth/callback` first removes the fragment from the address with `history.replaceState`, compares the state, exchanges the code, and opens the return path in place of itself. Every failure ends on this page with an explanation and "Try again"; nothing starts again by itself.

The state that was used and its page are kept in `sessionStorage` under `calendarbuddy.signed-in`: the back button after creating an account leads through authBuddy to a second callback with the same state, which exchanges nothing and opens that page.

An exchange that gets no answer is not repeated, because a code is valid once. "Try again" starts a new authorization, which needs no password while the user is signed in.

### 3. Another account

If a renewal returns another `accountId` than before, the page reloads before the new token is used. So no request with the new token fills a page of the former account. The voice assistant's conversation ends with the reload.

### 4. The voice widget keeps its contract

`getToken` returns the token in memory as long as authBuddy has not refused a renewal, even if the token has just expired while authBuddy is unavailable; the voice API then answers 401. `onUnauthorized` starts a renewal and goes to authBuddy only when it is refused. So a restart of authBuddy does not end a conversation while the last token is still valid, which is at least the last minute before a renewal is due. If the outage lasts longer, the voice API's 401 ends the conversation, but the user stays on the page.

### 5. Signing out

The button calls `POST /api/auth/logout`. After 204 the page discards the session and opens `https://auth.<base>/`, where authBuddy's sign-in page is. A renewal that is refused while the sign-out runs starts no sign-in of its own. Otherwise it stays and says that the user is still signed in, with "Try again".

A browser may restore a left page from its back/forward cache with the data still in it. When `pageshow` reports such a page, the content is hidden until a renewal has succeeded.

### 6. The proxy lists the allowed paths

One nginx location for exactly `/api/auth/token`, `/api/auth/refresh`, and `/api/auth/logout`, and one for the rest of `/api/auth/` with 404. nginx normalizes the path before it chooses a location, so `/api/auth/x/../login` is refused too. `/api/auth` itself is refused as well. The `/voice/` location passes the normalized path, because voiceBuddy also forwards `/api/auth/` and may read an address differently than nginx does. `Cookie`, `Origin`, and `Set-Cookie` pass by default; the test makes sure that this stays so.

## Risks / Trade-offs

- [A request is repeated after 401 and runs twice] → A 401 is answered before anything is stored, so the first attempt had no effect.
- [Blocked cookies: every start leads to authBuddy and back] → After a successful exchange the app opens with the token in memory. Each reload then takes the detour, but no loop arises.
- [Two tabs sign in at the same time] → State and verifier are separate per tab.
- [`localhost` and domain in one browser] → The auth host follows from the page's own host.

## Migration Plan

Released after authBuddy's new version runs. Users sign in once at the auth host. Old tokens are deleted from the browser's storage at the first start. **Rollback:** set the previous `CALENDARBUDDY_VERSION`; its form works until authBuddy's `remove-direct-sign-in`.
