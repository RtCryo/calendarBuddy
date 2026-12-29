# Design

## Context

The URL says `day=closed` today; without it the day is open.

## Decisions

- The URL says `day=open` instead; everything else is closed, so old `day=closed` links still work.
- The pause is a family setting on the account, like the day colors, so a wall tablet and a phone behave alike.
- The page watches input on the window, not only on the panel: someone working in the calendar is not idle. Mouse movement is left out: it kept the day open although nobody was using it.
- The pause closes the day with a history replacement, so Back does not walk through automatic steps.
- The narrow week shows the day named by the URL whether or not the panel's day is open.

## Risks / Trade-offs

- [Reading without touching counts as idle] → The default of 1 minute can be raised or turned off.
