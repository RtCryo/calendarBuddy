# Design

## Context

See [proposal.md](proposal.md) for the motivation and the root [design](../../../../../openspec/changes/adopt-calendar-ui-style/design.md) for the ownership of patterns. The values already exist: tokens and shared classes are in `ui/src/index.css`, and components in `ui/src/components/`. Only their description is missing.

## Goals / Non-Goals

**Goals:** a contributor to any product can build a shared element from this one document; every number in it matches the code.

**Non-Goals:** changing a value, extracting a package, and describing finanzBuddy's patterns a second time.

## Decisions

### 1. Two parts in one document

Part 1, "Shared foundations", contains principles, tokens, typography, spacing and sizes, icons and icon buttons, stepping control, focus and motion, shell, page heading, authentication layout, buttons, fields, checkboxes, notices, status badges, surfaces, dialogs, states, responsive rules, and accessibility. Part 2, "Calendar patterns", keeps the present sections on members, days, weather, and views. The products link to part 1.

*Alternative:* two files. Rejected, because the present links and instructions point to one file, and the calendar's own patterns show how the foundations are applied.

### 2. Shared and own tokens are told apart

The token table marks each token as *shared value* (semantic colors, text, borders, sizes, radii, motion), *own value per product* (primary, soft accent surface and border, page), or *calendar only* (`--sky-*`, `--grid-line`, day backgrounds). A product knows from this what it copies and what it chooses. The present table of differences from finanzBuddy is dropped; finanzBuddy records its own differences.

### 3. The strip is specified for four destinations

calendarBuddy has two and needs no change. For more than two, the reference reduces the brand to its 38 px mark, uses links of 44 px with 4 px gaps, and keeps sign-out at the end, about 310 px in total. The rule stands here because this document owns the shell; finanzBuddy is the first to implement it.

### 4. Known differences are recorded, not hidden

All fields are 46 px high, also on the sign-in pages: `--control-height-auth` (50 px) is declared, but no rule uses it. The document says so, lists the places where calendarBuddy does not follow its own rules, and says that the authentication layout is used only until authBuddy serves these pages (`add-single-sign-on`).

## Risks / Trade-offs

- [The document and the code drift apart] → The verification compares every token of the table with `index.css`, and the contributor instructions demand both in one change.
- [Links to finanzBuddy's document break while it is reorganized] → Links point to the file, not to a heading, until finanzBuddy's part is merged.
