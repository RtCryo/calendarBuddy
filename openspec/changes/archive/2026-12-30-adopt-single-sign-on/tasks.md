# Tasks

## 1. Preparation

- [ ] 1.1 Confirm that authBuddy's `add-sign-in-service` and the root part run in the installation. Create the branch `adopt-single-sign-on` from the updated `main`. Verify that the auth host opens and that the requirements modified here still match `openspec/specs/` apart from this change's edits.

  Open: the branch was created and the requirements were compared, but the running installation still had authBuddy 2.1.0 when this change was implemented.

## 2. Session

- [x] 2.1 Implement the session module by design decision 1. Verify with tests and simulated time: start with 200, 401, 403, 429, 503, and no answer; renewal before expiry, on visibility, and after sleep; ten callers with one request; and a 401 that a second attempt does not cure.
- [x] 2.2 Implement the way to authBuddy and the callback page by design decision 2. Verify with tests: PKCE against the published example of RFC 7636, both groups of hosts, every return path, foreign and malformed return paths, a missing or wrong state, a failed exchange, no answer, and that the code is gone from address and history.
- [x] 2.3 Reload when the account changes, by design decision 3. Verify with a test that no request with the new token was sent before.
- [x] 2.4 Delete the tokens of earlier versions at the start. Verify with a test that neither `localStorage` nor `sessionStorage` holds a token before, during, and after signing in.

## 3. User interface

- [x] 3.1 Use the module in the API client, `AccountProvider`, and `ProtectedRoute`; lead `/login` and `/register` into the flow. Verify with tests every scenario of `user-auth-ui`, including an appointment editor with input across a renewal and an outage.
- [x] 3.2 Pass token and unauthorized calls to the voice widget by design decision 4. Verify with tests: the token after a renewal, during an outage, and after a refusal, and that the configured contract version is unchanged.
- [x] 3.3 Implement signing out by design decision 5, in the expanded and collapsed sidebar and in the strip. Verify with tests: 204, 503, no answer, two clicks, and a page restored by the back button.
- [x] 3.4 Remove `LoginPage`, `RegisterPage`, `AuthLayout`, and their styles and tests. Verify with a search that no unused class or text remains.

## 4. Proxy

- [x] 4.1 Forward only the three paths in `ui/nginx.conf` by design decision 6. Verify with a running container and a stand-in for authBuddy: `Cookie`, `Origin`, and `Set-Cookie` arrive unchanged, the client address too, and `login`, `register`, `authorize`, `session`, and paths with `..` get 404 without reaching it.

## 5. Documentation

- [x] 5.1 Update `ui/README.md` (local development, start states), `ui/DESIGN_SYSTEM.md` (the authentication layout is used only by authBuddy's UI), `docs/ARCHITECTURE.md`, and `docs/README.md`, and adapt the Purpose of `user-auth-ui` when archiving. Verify that no text describes an own sign-in form or a stored token.

## 6. Completion

- [x] 6.1 Run `npm run lint`, `npm test`, and `npm run build` in `ui/` and `openspec validate adopt-single-sign-on --strict`. Verify that all pass.
- [ ] 6.2 With the owner's consent, build and start the local stack. Verify in the browser under both groups of hosts: requested page, new tab, reload, two accounts in two tabs, signing out, and a restart of authBuddy while the editor is open.

  Open: needs the owner's stack. Checked instead with isolated containers of authBuddy 2.2.0 (service and UI), calendar-api 2.5.0, this UI, and a TLS edge, under `*.sso.test` and `*.localhost`, in headless Chromium: requested page, creating an account and going back, reload, new tab, renewal with a simulated browser clock, an authBuddy stop with the editor open, a second account in a second tab, and signing out.
- [ ] 6.3 With the owner's consent, because it costs money, hold a voice conversation across a renewal. Verify that it continues and can still read the calendar.

  Open: needs the owner's consent and a real voice conversation. A stand-in widget received the renewed token in the browser.
- [x] 6.4 Archive the change, then open the pull request.
