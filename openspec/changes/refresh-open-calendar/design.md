# Design

## Context

The calendar, the account, and the family list already read their data again without a loading state when voice control changed something (`announceDataChanged`). That keeps dialogs and input. They load at no other time unless the user acts.

## Goals / Non-Goals

**Goals:** open pages show changes from other devices; a failed read changes nothing on screen.

**Non-Goals:** showing changes at once; updating the details of an appointment that is already open.

## Decisions

### 1. Repeat the reload used after voice changes

One hook in the signed-in shell announces the same event every 60 seconds while the document is visible, and once when it becomes visible. Every part that reloads after voice changes is covered without its own timer. Hidden pages have no timer.

- *Pushing changes from the server:* needs a permanent connection through Traefik and the app's proxy. A minute is enough for a family calendar.

### 2. Answers are ordered by what was applied

Until now only the answer of the newest request counted. With a request every minute, a newer one that fails or never answers would throw away an older successful one and leave the page loading. An answer now applies when it is newer than the last applied one and still belongs to the shown range.

### 3. Failures stay silent once something is shown

A failed reload keeps the data. Errors and "Retry" remain for loading that the user started: opening the page, changing the period, and retrying. In Settings, the removal question closes only when the member is gone.

## Risks / Trade-offs

- [A page shows old data for long while homeBuddy is down, without saying so] → Accepted: the next successful read updates it, and the user's own actions still report errors.
- [About three requests per minute and visible page] → Small for one family.
