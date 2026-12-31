# Design

## Context

`appearance()` gives every appointment one tone: the first participant's color, or `whole-family`. `Markers` adds the initials. Month entries have no fill, rows and week blocks have a 10 % tint, and only multi-day bars use the full color. A running row is filled with a 22 % tint, which would not be visible on a full color.

The look was chosen from three mockups: slanted division and outlined ended appointments ("variant B").

## Goals / Non-Goals

**Goals:**
- One definition of fill and outline for entries, bars, week blocks, and rows.

**Non-Goals:**
- New member colors, or preventing two members from having the same color.
- Changing initials outside of appointments (filter, details, editor, settings).

## Decisions

- **One helper builds the colors.** `appearance()` returns the distinct colors of the participants in the family's order instead of one tone. A helper turns them into two custom properties set on the element: `--fill`, a `linear-gradient` at 115° with hard stops and a 1 px white line between parts, and `--outline`, the same parts at 90° without lines. Classes cannot express the up to 255 combinations of eight colors. The values come from `solids` in `dayColors.ts`, which already holds the member colors.
- **Ended appointments use two background layers.** A white layer in the padding box lies over `--outline` in the border box, with a transparent 1.5 px border. This keeps rounded corners, which `border-image` does not. All appointments have this border, so nothing moves when one ends.
- **The passed share is a black layer at 25 % from the left up to `--elapsed`, above the fill.** White text keeps at least 8.92:1 on it. A lighter part was rejected because white text would lose contrast. The difference to the fill is only about 1.4:1 (1.15:1 for the neutral fill), but the row also says when the appointment ends.
- **The whole family is not a special color.** It shows all members' parts like every shared appointment. `everyone` stays only for the text "Whole family" in rows. The neutral fill (`--color-text-strong`) remains for appointments without a known participant.
- **Names move into the row's second line**, before location and waiting time. Until now they appeared only when that line was empty, because the initials stood beside it. The all-day row of the wide week keeps hiding this line for lack of space; its accessible name lists the members.
- **Compact weeks show the narrow month's dots** beside "N events". Filling the summary with the colors was rejected: it would look like one shared appointment.
- **Hover and focus.** Hover darkens the fill, or tints an outlined appointment, because a border in the member color no longer shows. Focus gets a white gap between outline and fill, also where the outline lies inside. That is the whole week view: its scrolling region would cut the outline of a block at the right edge.

Contrast, computed from the existing values:

| Pair | Lowest value |
|---|---|
| White text on a member color | 6.03:1 (coral) |
| White text on the darker part | 8.92:1 (coral) |
| Fill or outline on a day background | 4.87:1 (coral on slate) |
| Muted text on an ended appointment (white) | 5.76:1 |

## Risks / Trade-offs

- [A white separating line crosses white letters of a title] → The line is slanted, so it touches only part of a letter. With 2 px the time and title of short entries suffered from four members on, so it is 1 px.
- [With many members the parts of a narrow entry become small] → The day panel names everyone; check eight members in the narrowest month cell.
- [Two members with the same color cannot be told apart in the grids] → Names in the panel; a new member gets a free color where possible.
- [Without color perception the month and week grids show no visible member] → Accepted with this change; selecting the day shows the names.
- [`show-time-and-weather-by-default` is unfinished in the same files, and the working copy has uncommitted work] → Land and archive it first. The delta for "Past, today, coming, and selected days look different" is written against its version of the requirement.
