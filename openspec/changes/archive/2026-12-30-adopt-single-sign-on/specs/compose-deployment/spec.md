# Spec Delta

## MODIFIED Requirements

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

### Requirement: The UI serves unprivileged on port 8080 behind the edge
The UI SHALL run `nginx-unprivileged` and listen on port 8080. Its upstreams SHALL be `calendarbuddy-calendar-api:8080` for `/api/` and `auth:8080` for the forwarded paths under `/api/auth/`, both over `calendarbuddy-identity`. It SHALL set the client address from `X-Forwarded-For` for requests from private-range proxies (root capability `homebuddy-edge`). It SHALL NOT publish a host port in any mode.

#### Scenario: Client address reaches the API
- **WHEN** a device behind the edge sends a request to `/api/`
- **THEN** the API receives, in `X-Forwarded-For`, the address that the edge received for the client (root capability `homebuddy-edge`), not the edge's own address
