# Spec Delta

## ADDED Requirements

### Requirement: Users sign in through authBuddy
The UI SHALL obtain its token as the root capability `homebuddy-single-sign-on` defines, as client `calendarbuddy` with the callback page `/auth/callback`, and SHALL NOT offer forms for signing in or creating an account. `/login` and `/register` SHALL lead into this flow or, for a signed-in user, to the requested page. The callback page SHALL remove the code from the address before it uses it. If signing in fails, it SHALL explain so and offer to try again, and SHALL NOT start again by itself.

#### Scenario: Requested page
- **WHEN** a visitor without a sign-in opens `/family`
- **THEN** authBuddy's sign-in page opens, and after signing in the browser shows `/family`

#### Scenario: Old bookmark
- **WHEN** a signed-in user opens `/login?next=//example.com`
- **THEN** the calendar opens and no other site

#### Scenario: Exchange fails
- **WHEN** the code has expired or the state does not match
- **THEN** the page explains that signing in did not work and offers to try again, and nothing is repeated without the user

#### Scenario: Back button after signing in
- **WHEN** a user presses back right after signing in
- **THEN** the callback page does not appear and no code is used twice

#### Scenario: Back button after creating an account
- **WHEN** the way back through authBuddy's pages answers a sign-in that the tab has completed already
- **THEN** nothing is exchanged and the page of that sign-in opens

### Requirement: The session is renewed without interrupting the user
The UI SHALL keep the token only in memory and SHALL renew it as `homebuddy-single-sign-on` defines, before it expires, when the page becomes visible again, and once when an API answers 401, repeating that request once. Simultaneous requests SHALL share one renewal. While authBuddy cannot be reached, an open page SHALL stay with its input, and a page being opened SHALL say that signing in is temporarily unavailable and try again. When a renewal returns another account, the UI SHALL discard everything of the former account before it uses the new token. Tokens that earlier versions left in browser storage SHALL be deleted at the start.

#### Scenario: Open editor
- **WHEN** a user edits an appointment for 40 minutes and saves it
- **THEN** it is saved without a sign-in page, a reload, or lost input

#### Scenario: authBuddy unavailable at the start
- **WHEN** a user opens the app while authBuddy restarts
- **THEN** the page says that signing in is temporarily unavailable, and opens by itself when authBuddy is back

#### Scenario: Request with an expired token
- **WHEN** several API requests get 401 at the same time and the sign-in is active
- **THEN** one renewal follows, each request is repeated once, and the user notices nothing

#### Scenario: API refuses new tokens
- **WHEN** an API also answers 401 to the repeated request
- **THEN** the UI shows an error and does not redirect in a loop

#### Scenario: Another account signed in
- **WHEN** another account has signed in through a second tab and this tab renews
- **THEN** it loads again for the new account, and no data or input of the former one is stored under the new account

### Requirement: Voice conversations continue across renewals
The UI SHALL give the voice widget the current token on every call as long as authBuddy has not refused a renewal. When the widget reports an unauthorized request, the UI SHALL renew first and SHALL lead to signing in only if the renewal is refused.

#### Scenario: Long conversation
- **WHEN** a conversation lasts longer than a token
- **THEN** it continues with the renewed token

#### Scenario: authBuddy restarts during a conversation
- **WHEN** a renewal gets no answer during a conversation
- **THEN** the widget still receives a token, and the user is not sent to the sign-in page

## MODIFIED Requirements

### Requirement: Protected pages require a session
The UI SHALL attach the access token to API requests and SHALL lead visitors of protected pages without a sign-in to authBuddy, returning them to the requested page afterwards. Without a requested page, or with one that is not a page of calendarBuddy, the calendar SHALL open. When a renewal is refused, the UI SHALL discard the session and lead to signing in.

#### Scenario: Open a protected page without a session
- **WHEN** a visitor opens `/family` without a valid session
- **THEN** nothing of the account is shown, authBuddy's sign-in page opens, and `/family` opens after signing in

#### Scenario: Session expires during use
- **WHEN** a renewal is refused while the user is on the calendar
- **THEN** the session is discarded, and the user signs in at authBuddy and returns to the calendar

### Requirement: Users can sign out
The workspace SHALL offer a sign-out action that ends the sign-in at authBuddy for all products in this browser, discards calendarBuddy's session and data, and opens the sign-in page. When authBuddy cannot be reached, the UI SHALL say that the user is still signed in.

#### Scenario: Sign out
- **WHEN** a signed-in user activates sign-out
- **THEN** the sign-in page opens and protected pages are no longer reachable without signing in again

#### Scenario: Signing out fails
- **WHEN** authBuddy cannot be reached
- **THEN** the page stays, says that the user is still signed in, and offers to try again

#### Scenario: Back after signing out
- **WHEN** a user presses the browser's back button after signing out
- **THEN** no data of the account is shown

## REMOVED Requirements

### Requirement: Users register and sign in with the homeBuddy account
**Reason**: authBuddy is the only place where a homeBuddy password is entered.

**Migration**: Users sign in and create accounts on the pages at the auth host (authBuddy capability `sign-in-ui`); `/login` and `/register` lead there. Accounts stay the same.
