# homeBuddy UI design system

This is the design-system reference for the user interfaces of all homeBuddy products. calendarBuddy maintains it, and its running code implements it. The contract is the root capability [`homebuddy-ui-family`](../../openspec/specs/homebuddy-ui-family/spec.md); the root change `adopt-calendar-ui-style` gives this document its role there, and until that change is archived the capability still names the previous reference.

- [Part 1, Shared foundations](#part-1-shared-foundations), applies to every product. The other products link to it, choose their own values only where the token table allows it, and record every deviation with its reason in their own reference.
- [Part 2, Calendar patterns](#part-2-calendar-patterns), applies to calendarBuddy only.

Every value here is the one in `src/index.css` or in the named component. A change of a shared value or pattern updates this file and calendarBuddy's implementation together and is announced to the other products. Where calendarBuddy itself does not follow a rule yet, [Known differences](#known-differences) says so.

Data tables, numbered pagination, the detail panel at the side, and the file drop zone are not described here: [finanzBuddy's reference](../../finanzBuddy/ui/DESIGN_SYSTEM.md) owns them and builds them from the tokens and controls below.

# Part 1: Shared foundations

## Principles

- Calm and light: a tinted page, white surfaces, navy text, and one accent color per product, used for actions, focus, and the current place.
- Use tokens and the shared classes before page-specific values. Token names are the same in every product.
- Color is never the only carrier of a meaning: text, a symbol, or an accessible name says it too.
- Unambiguous actions are icons; main actions and choices with consequences are words.
- Nothing moves by itself while a user operates it.
- UI copy is concise and in sentence case. English is the default and always complete; a product may offer more languages, and then translates every text its UI writes itself.

## Color tokens

The colors are defined in the `@theme` block of `src/index.css`, so each is also available as a Tailwind color. The column "Owner" says what a product does with a token:

- **Shared**: copy the value unchanged.
- **Per product**: keep the name and choose a value that reaches the same contrast limits. The value shown is calendarBuddy's.
- **Calendar only**: do not copy.

Contrasts use the WCAG 2.2 formula. "Page" is `--color-page` and "soft" is `--color-primary-soft-surface`; both differ per product, so each product computes these pairs with its own values.

| Token | Value | Owner | Use and contrast |
|---|---|---|---|
| `--color-primary` | `#4f46b8` | Per product | Primary action, accent text, checked controls: 7.24:1 on white, 6.72:1 on page, 6.25:1 on soft; white text on it 7.24:1 |
| `--color-primary-dark` | `#3d3594` | Per product | Hover of a primary action, icons of icon buttons, active navigation: 9.83:1 on white, 8.49:1 on soft; white text on it 9.83:1 |
| `--color-focus` | `#4f46b8` | Per product, equal to `--color-primary` | Focus outline: 7.24:1 on white, 6.72:1 on page |
| `--color-primary-soft-surface` | `#eeedfa` | Per product | Active navigation, hover, selected choice. It must be visible beside white and still carry primary text at 4.5:1 |
| `--color-primary-soft-border` | `#c9c6ec` | Per product | Decorative border on a soft surface |
| `--color-page` | `#f6f6fc` | Per product | Page background, hover of a navigation link, and `theme-color` in `index.html` |
| `--color-surface` | `#ffffff` | Shared | Surfaces, sidebar, dialogs, fields |
| `--color-text-strong` | `#1e2a4a` | Shared | Headings, field values, secondary buttons: 14.14:1 on white, 13.13:1 on page |
| `--color-text` | `#344054` | Shared | Body text: 10.46:1 on white, 9.72:1 on page |
| `--color-text-muted` | `#59677a` | Shared | Supporting text: 5.76:1 on white, 5.35:1 on page, 4.97:1 on soft |
| `--color-ink`, `--color-body`, `--color-muted` | `#1e2a4a`, `#344054`, `#59677a` | Shared | Aliases of the three text tokens; new code uses the `--color-text` names |
| `--color-control-border` | `#718096` | Shared | Boundary of fields and buttons: 4.02:1 on white, 3.73:1 on page, 3.47:1 on soft |
| `--color-border` | `#e8edf3` | Shared | Edges of surfaces and dividers; decorative |
| `--color-border-subtle` | `#eef1f5` | Shared | Repeated dividers in dense data; decorative |
| `--color-success`, `--color-success-bg` | `#116653`, `#eaf5f1` | Shared | Something succeeded: 6.18:1 |
| `--color-warning`, `--color-warning-bg` | `#9a620f`, `#fff4e5` | Shared | Needs attention, or still in progress: 4.68:1 |
| `--color-danger`, `--color-danger-bg` | `#a53030`, `#fdecec` | Shared | Error, deletion: 6.00:1; on white 6.85:1 |
| `--color-info`, `--color-info-bg` | `#2f6799`, `#eaf2fb` | Shared | Information: 5.28:1 |
| `--color-neutral`, `--color-neutral-bg` | `#59677a`, `#f1f4f8` | Shared | Waiting or over: 5.22:1 |
| `--color-success-border` | `#c5e5d9` | Shared | Decorative border on a success surface |
| `--color-danger-border` | `#f1caca` | Shared | Decorative border on an error surface |
| `--color-danger-surface` | `#fef6f6` | Shared | Larger area with error details; danger text on it 6.44:1 |
| `--grid-line` | `color-mix(in srgb, var(--color-text-strong) 11%, transparent)` | Calendar only | Lines of the week |
| `--sky-sun`, `--sky-rain`, `--sky-cloud` | `#a86200`, `#2f6799`, `#59677a` | Calendar only | [Weather colors](#weather-colors) |

The [day backgrounds](#day-backgrounds) (`--day-past`, `--day-today`, `--day-coming`, `--today-accent`, `--selected-frame`) and `--member-color` are calendar only as well. Success colors are for success only; the current page, a selected row, and an active tab use the accent tokens.

A product also chooses its brand mark and the two tints of the story side of its [authentication layout](#authentication-layout).

## Size, shape, and motion tokens

All of these are shared values.

| Group | Tokens and values |
|---|---|
| Typeface | `--font-sans`: `Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` |
| Font size | `--font-size-page-title` 30px, `--font-size-section-title` 17px, `--font-size-body` 14px, `--font-size-label` 13px, `--font-size-meta` 12px |
| Line height | `--line-height-heading` 1.2, `--line-height-body` 1.5 |
| Spacing | `--space-1` 4px, `--space-2` 8px, `--space-3` 12px, `--space-4` 16px, `--space-5` 20px, `--space-6` 24px, `--space-8` 32px, `--space-10` 40px, `--space-12` 48px, `--space-16` 64px |
| Control height | `--control-height` 46px, `--control-height-auth` 50px, `--control-height-compact` 38px |
| Icon size | `--icon-size-small` 16px, `--icon-size-medium` 20px, `--icon-size-large` 24px |
| Layout | `--sidebar-width` 248px, `--sidebar-width-compact` 210px, `--layout-gutter-wide` 48px, `--layout-gutter-narrow` 18px, `--layout-content-max` 1440px |
| Radius | `--radius-control` 9px, `--radius-card` 14px, `--radius-panel` 24px |
| Shadow | `--shadow-surface` `0 4px 16px rgb(30 42 74 / 5%)`, `--shadow-raised` `0 12px 44px rgb(30 42 74 / 8%)`, `--shadow-overlay` `-16px 0 48px rgb(30 42 74 / 16%)` |
| Focus | `--focus-outline`: `3px solid var(--color-focus)` |
| Motion | `--motion-fast` 140ms, `--motion-standard` 180ms |

Tokens keep a value in one place, but `src/index.css` does not read all of them yet; many of its rules repeat the value. The sizes in the sections below are the ones that apply. Three groups of tokens differ from what applies:

- `--line-height-heading` is not used: headings have a line height of 1.5.
- `--control-height-auth` is not used: fields and buttons of the authentication layout are 46 px high like all others, in every product.
- `--layout-gutter-wide` and `--layout-gutter-narrow` are not used: the gutters are those under [Spacing and layout](#spacing-and-layout).

`--control-height-compact`, `--shadow-overlay`, `--motion-standard`, `--color-border-subtle`, and the border and surface variants of the semantic colors have no use in calendarBuddy and are kept for the other products.

## Typography

| Role | Size and weight |
|---|---|
| Page title (`h1`) | `clamp(26px, 2.2vw, 30px)`, 700, letter spacing -0.7 px, strong text |
| Dialog title (`h2`) | 20 px, 700, strong text |
| Section title (`h2` on a surface) | 17 px, 700, strong text |
| Buttons and navigation links | 14 px; buttons 600, links 500, the active link 600 |
| Row text | 14 px |
| Field label, checkbox label, notice | 13 px; field label 600 |
| Field value | 13 px, 400, strong text |
| Supporting text | 12 to 13 px, 400, muted |
| Smallest text | 11 px, only for metadata, never for instructions |

Text without a size of its own is 16 px. Line height is 1.5, also in headings.

## Spacing and layout

- Spacing follows the scale of the `--space` tokens. Typical gaps are 8 px within a control or group, 12 px between controls in a row, 16 px between form fields and between surfaces, and 20 px below the page heading.
- The page content is at most 1440 px wide and centered beside the sidebar. Its padding is 22 px at the top, `clamp(18px, 3vw, 40px)` at the sides, and 88 px at the bottom, which keeps the end of the page free of the voice button. At 680 px or less it is 14 px at the top and sides and 88 px at the bottom.
- The page is usable from a width of 320 px and never scrolls sideways. Content that cannot reflow scrolls inside its own region.
- `html` has `scrollbar-gutter: stable`, so a page with a scrollbar and one without have the same horizontal position.

## Breakpoints

| Width | Shared behavior |
|---|---|
| Above 900 px | Sidebar 248 px |
| 681 to 900 px | Sidebar 210 px; surfaces beside each other become one column |
| 680 px or less | Sidebar becomes a horizontal strip, unless the product uses the [menu button](#shell); smaller page padding; the authentication layout shows the form only |

Collapsed, the sidebar is 72 px wide at every width above 680 px. A product may add breakpoints for its own patterns; calendarBuddy has one at 1200 px.

## Focus and motion

- Links, buttons, fields, and everything with a `tabindex` show `--focus-outline` with a 2 px offset on `:focus-visible`. When a hidden native input lies in a visible choice, the choice shows the outline. One exception: the time on the time and weather screen, which takes the focus by itself, shows the outline only after the Tab key has been pressed there.
- Where a container would cut the outline, it lies inside instead (offset -3 px). On an accent background it is white.
- The outline is never removed and never covered by a neighbor.
- Buttons, icon buttons, and navigation links change background and outline color in `--motion-fast` with `ease`, only under `prefers-reduced-motion: no-preference`.
- Under `prefers-reduced-motion: reduce` all animations and transitions are shortened to 0.01 ms and scrolling is not smooth. The change of state still happens.

## Icons

Icons are inline SVGs in `src/components/Icons.tsx`; there is no icon library, and text characters are not used as icons. All share one style: a 24 by 24 view box, no fill, `currentColor`, a stroke of 2 with round caps and joins, 20 px by default (14 or 16 px inside small elements). Every icon is `aria-hidden` and not focusable; the control or text around it carries the name.

## Buttons

`.button` is at least 46 px high (`--control-height`) with 8 by 18 px padding, a 1 px border, a radius of 9 px, 14 px text of weight 600, and a gap of 8 px to an icon.

| Variant | Look | Hover | Use |
|---|---|---|---|
| `.button-primary` | Primary color, white text | `--color-primary-dark` | The one main action of a page, form, or dialog |
| `.button-secondary` | White, control border, strong text | Soft surface | Cancel, Retry, and alternatives |
| `.button-danger` | Danger background, text, and border | No change | Confirming a deletion or a loss of input |

- A disabled button has an opacity of 0.6 and the cursor `not-allowed`. Text says why when the reason is not obvious.
- While a request runs, the button that started it is disabled. In a longer form its text says so ("Saving…", "Signing in…").
- A page's main action, Save, Cancel, Retry, and choices with consequences keep their text. A confirmation names what happens ("Delete appointment", "Remove member"), never "Yes" or "OK".

## Icon buttons

An action with an unambiguous symbol, such as previous, next, add, edit, delete, close, back, download, search, reset, or sign-out, is an `IconButton` (`src/components/IconButton.tsx`). It is 44 by 44 px with a 1 px control border, a radius of 9 px, a white background, and an icon of 20 px in `--color-primary-dark`.

The required `label` is both the tooltip (`title`) and the accessible name. Where several of the same kind exist, it names the item it acts on ("Edit Anna").

| Class | Look | Hover | Use |
|---|---|---|---|
| None | Control border, white | Soft surface | An action that stands alone |
| `quiet` | No border, no background | Soft surface | Close, back, sign-out, actions in a row |
| `primary` | Primary color, white icon | `--color-primary-dark` | Main action whose symbol is enough, such as "+" |
| `danger` | Danger background, icon, and border | No change | Starts a deletion beside other actions |
| `danger-text` | Danger icon, combined with `quiet` | Soft surface | Delete in a row |

Disabled looks as for buttons and has no hover. Deleting always asks for confirmation when data is lost that cannot simply be chosen again.

## Stepping control

Previous and next, with what stands between them, are one segmented control: `Stepper` in `src/components/Stepper.tsx`, a `role="group"` with a label that names it. The two ends are icon buttons with their own names; the optional middle part, for example a button or the current position, is 44 px high like them.

- Every part is a control of its own with a target of at least 44 by 44 px, and keeps its own outline. Only the outer corners are rounded. The border between two parts is one light line in `--color-border`.
- Hover fills the part. A focused part lies above its neighbors, so its outline is never covered.
- A middle part that is only text has the same white background and the control border above and below.
- An end that leads nowhere stays in place and is disabled. In calendarBuddy both ends always lead somewhere, so its `Stepper` has no property for this yet.
- The control does not change its place or size when the content it steps through changes.

There is no other form of previous and next.

## Fields

`.field` is a label that contains its text, the control, and optional small text, 8 px apart. The label stays visible; a placeholder does not replace it.

| Part | Definition |
|---|---|
| Input, select | Full width of its column, at least 46 px high, 1 px control border, radius 9 px, white, 10 by 14 px padding, 13 px strong text of weight 400 |
| Text area | The same, at least 90 px high |
| Hint (`small`) | 12 px, 400, muted, below the control |
| Error (`small.field-error`) | Below the control, in the place of the hint; see [Known differences](#known-differences) for its color |

- **Focus:** the shared outline. **Hover:** no change. **Disabled:** no look of its own, so a field is disabled only briefly, while data loads or is saved.
- **Invalid:** `aria-invalid="true"` gives inputs and selects a danger border. The error text has an `id`, and the control refers to it with `aria-describedby`. Because it lies inside the label, it is `aria-hidden`, so it does not become part of the control's name.
- An error of the whole form stands above its first field as `.error-message` with `role="alert"`: danger background and text, 12 by 14 px padding, radius 9 px. What was entered stays.
- Fields of a form stand below each other with a gap of 16 px. Short related fields may share a row where the width allows it.

**Select.** The native arrow is replaced (`appearance: none`) by a 12 by 8 px chevron in the strong text color with a stroke of 1.8. It lies 14 px from the right edge, as far as the text from the left. The right padding is 40 px and a long value ends in an ellipsis, so it never runs under the arrow. The arrow is an SVG inside the CSS and cannot read a token: it repeats the value of `--color-text-strong`.

**Checkboxes and radio buttons.** `.check-label` holds the native input and its text, 13 px with a line height of 20 px. The input is 16 by 16 px, 8 px from the text, centered on the first line also when the text wraps, and takes `--color-primary` as `accent-color`. The label is part of the target. Several that belong together are a `fieldset` with a `legend` of 13 px and weight 600.

## Shell

`AppShell` (`src/components/AppShell.tsx`) is the frame of every signed-in page: a sidebar and the page content in `main`. There is no top bar, breadcrumb, or footer.

**Sidebar.** Fixed at the left over the full height, 248 px wide, white, with a border at the right and 22 px, 14 px, and 16 px padding (top, sides, bottom). When the window is too low, it scrolls on its own. From top to bottom:

| Part | Definition |
|---|---|
| Brand | Link to the start page with the accessible name "calendarBuddy home" (the product's name). Mark: 38 by 38 px, radius 12 px, primary color with the product's white 20 px glyph. Name, 12 px beside it: 20 px, 700, letter spacing -0.5 px, strong text with "Buddy" in the primary color |
| Caption | "Workspace", 12 px, 600, capitals with 0.06 em spacing, muted; 42 px below the brand and 14 px above the links |
| Navigation | `nav` with the name "Main navigation"; links 46 px high, 6 px apart, radius 10 px, 12 px side padding, a 20 px icon 14 px before the text. Hover: page color. Active: soft surface, `--color-primary-dark`, weight 600, `aria-current="page"` |
| Foot | At the lower end: the email on a line of its own (12 px, muted, cut with an ellipsis, complete in the tooltip), below it sign-out at the left and the collapse control at the right, both quiet icon buttons |

A page below a navigation entry keeps its parent marked.

**Collapsed.** The control "Collapse sidebar" reduces the sidebar to 72 px and is then called "Expand sidebar". Mark and icons are centered, the caption is invisible but keeps its height, so the links do not move, and sign-out stands above the control. Name, email, and link texts are hidden visually only, so every link keeps its accessible name; its `title` is the tooltip. The content takes the freed width. The sidebar is expanded at first, and the browser remembers the choice per product in `localStorage` under `<product>.sidebar-collapsed` (`calendarbuddy.sidebar-collapsed`) as `yes` or `no`. Without storage the choice applies until the page is reloaded.

**Strip.** At 680 px or less the sidebar is a row at the top of the page that scrolls away with it: 10 by 12 px padding, a border below, and 8 px between its parts. It shows the brand at the left (name 17 px, 8 px beside the mark), then the links as icons of 44 by 44 px with 4 px gaps, and sign-out at the end. Caption, email, and collapse control are absent, and a stored collapsed state has no effect. Names and tooltips are the same as in the sidebar.

**Strip without room for the name.** With three or four destinations, or wherever the full brand does not fit from a width of 320 px, the brand is reduced to its 38 px mark; its name is hidden visually only. Links stay 44 px with 4 px gaps, and sign-out stays at the end. With four links this takes 310 px: 24 px padding, 38 px mark, 188 px links, 44 px sign-out, and two gaps of 8 px. It therefore fits from 320 px without scrolling. More than four destinations need a new pattern in this reference first. calendarBuddy has two destinations and shows its full brand, for which it needs about 335 px.

**Menu instead of sidebar and strip (option).** At 1200 px or less a product may show neither sidebar nor strip and open the sidebar over the page from a menu button. The button is a quiet icon button "Open menu" at the left of the page heading or of a bar that holds the page's controls; where a state has no heading, the shell shows it above the content. The menu is the expanded sidebar, 248 px wide, without the collapse control and with a quiet "Close menu" button, over the backdrop of the dialogs. It is closed at every page load; Back, Escape, a press outside, Close, and following a link close it, and after following a link Back leads to the page before. A stored collapsed state is neither used nor changed. Products that do not use the option keep sidebar and strip. calendarBuddy uses it and therefore no longer shows the strip.

**Messages (option).** What the user could still set up does not stand on the pages. Below the links, a row "Messages" with a bell shows their number on a badge: 20 px high, 11 px bold white text on the primary color; without messages there is no badge. The collapsed sidebar and the menu button carry the badge at the icon's upper right, outside its lines, with a 2 px white edge. The row shows the list in place of the navigation, with a quiet back button beside the title "Messages" (16 px). A message has a title, one sentence on what it is good for, a link to the place in the settings, and a quiet dismiss button; "No messages" otherwise. A message goes with its reason. Errors and results of an action are never messages. calendarBuddy uses this option.

**Unknown address.** Inside the shell, a surface with the title "Page not found", one sentence, and a primary link to the start page.

## Page heading

`.page-heading` is one row with the page's only `h1` at the left and, where there is one, the main action at the right, at least 24 px apart and centered on each other, with 20 px below. A description is added only when it says something the page does not show. The title wraps before it is cut. The [calendar header](#calendar-patterns) is the calendar's own form of it.

## Authentication layout

`AuthLayout` frames signing in and registration. authBuddy's UI is its only user and holds the component ([`authBuddy/ui`](../../authBuddy/ui/src/components/AuthLayout.tsx)); the products have no such pages (root capability `homebuddy-single-sign-on`), so calendarBuddy implements nothing of this section.

- **Card:** centered with 40 by 48 px around it, up to 1344 px wide and at least `min(920px, 100vh - 80px)` high, white, radius 24 px, shadow `0 12px 44px rgb(30 42 74 / 8%)`. Two columns: form and story, 1.06 to 0.94, and 1 to 0.8 at 900 px or less.
- **Form side:** 42 px, `clamp(36px, 5vw, 70px)`, and 30 px padding. The brand at the top, the privacy sentence (11 px, muted) at the bottom, and between them, centered in the height, a column of up to 560 px: eyebrow (13 px, 700, capitals, 0.09 em, primary), `h1` (`clamp(28px, 3vw, 36px)`), description (muted, 12 px below the title and 38 px above the form), the form with 22 px between its parts, and 28 px below it the link to the other page (13 px; links in the primary color, weight 600).
- **Fields and submit button:** the shared ones, 46 px high; the button takes the full width.
- **Story side:** a tint of the accent (`#eeedfa`) with a circle in a stronger tint (`#dedcf6`) and a white card on it, a short headline, and one sentence. It is decoration; nothing the user needs stands only there.
- **States:** an error is a notice above the fields with `role="alert"` and keeps the email; the submit button is disabled and says what it is doing; a success replaces the form by a notice with `role="status"` and the next step.
- **680 px or less:** the form side alone fills the screen with 26, 22, and 22 px padding, without radius and shadow; the story is absent.

## Notices

`.notice` is a block with 14 px padding, a radius of 9 px, 13 px text, 8 px between its lines, and 16 px below it. The variants `notice-error`, `notice-success`, `notice-warning`, and `notice-info` use the background and text color of their meaning. Links in it are bold and underlined.

- An error or a warning that needs a decision has `role="alert"`, a success or information `role="status"`.
- The text says what happened and what to do. An error that can be repeated has a secondary button "Retry" below the text.
- A notice stands where its subject is: above the content, or inside the section that failed.

## Status badges

A state of an item in a list or heading is a badge (`.status-badge`): 25 px high, radius 14 px, 10 px side padding, 11 px text of weight 600 on one line, and before it a dot of 7 px in the text color with a gap of 7 px. The word always names the state.

| Meaning | Tokens | Example |
|---|---|---|
| Waiting | neutral | Pending |
| In progress | warning | Processing |
| Done | success | Processed |
| Failed | danger | Failed |

calendarBuddy shows no such states and has no implementation of the badge.

## Surfaces

`.surface` is white with a 1 px `--color-border`, a radius of 14 px, and `--shadow-surface`. Surfaces lie on the page color, 16 px apart, and are not nested. Only what lies above the page has a stronger shadow: the card of the authentication layout, dialogs, and a panel at the side (`--shadow-overlay`).

**Section.** A surface with 18 by 20 px padding that starts with its title and, below it, an optional sentence in muted 13 px; an action of the section is an icon button at the right of this header. Rows in it are at least 61 px high, separated by a line in `--color-border`, with a gap of 12 px between a symbol of 32 px, a text column (bold name, muted 13 px line below), and the row's quiet icon buttons at the right. Long names wrap. Each section loads and fails on its own.

## Dialogs

`Dialog` (`src/components/Dialog.tsx`) is a card in the center of a backdrop of navy at 55 % (`rgb(30 42 74 / 55%)`). The card is up to 520 px wide (620 px for a large form), leaves at least 20 px at each side, is at most `min(90vh, 900px)` high and scrolls inside, and has 24 px padding, a radius of 18 px, and the shadow `0 20px 80px rgb(0 0 0 / 20%)`.

- **Header:** the title and a quiet "Close" icon button at the right. A plain question has the title alone; its buttons close it.
- **Actions:** in a row at the right end, 10 px apart, wrapping when needed. They stand 36 px below the last field of a form (its gap of 16 px and their own margin of 20 px) and 20 px below other content. Order: Cancel or the harmless choice first, the primary or danger button last.
- **Roles:** `role="dialog"`, `aria-modal="true"`, and `aria-labelledby` with the title.
- **Focus:** moves into the dialog when it opens, to the chosen control or the first field, otherwise to the card. Tab stays inside. On closing it returns to the control that opened the dialog, or to the page's or section's heading when that control is gone.
- **Closing:** Escape, Close, or Cancel. A click on the backdrop does not close it, so input is not lost by accident.
- **Press outside (option):** a dialog that only shows something may also close with a press on the backdrop (`onBackdrop`), only when the press starts and ends there. One with input never does.
- **Narrow:** the same card; it takes the width that the 20 px margins leave.

## Empty, loading, and error states

| State | Definition |
|---|---|
| Empty page | `.empty-state` on a surface: centered, at least 360 px high, 36 px padding; a title, one sentence, and the next useful action as a primary button |
| Empty section | Centered with 24 px above and below: title, sentence, action |
| Nothing found | A short text with `role="status"`; what was entered stays |
| First loading | A text with `role="status"` that names what is loading ("Loading family members…"); no spinner and no placeholder shapes |
| Loading over shown data | The previous data stays visible until the new data replaces it. The status text takes no height, so nothing moves |
| Error | A notice with "Retry" in place of the data that could not be loaded, never an empty or zero state; the rest of the page keeps working |
| Error of an action | `.error-message` with `role="alert"` beside the action; input and shown data stay |
| Sign-in in progress or unavailable | Before anything of the user is shown: `.empty-state` on a surface of up to 460 px in the middle of the page, without the shell; title, one sentence with `role="status"`, and a primary button where the user can try again |
| Signing out failed | A dialog that says that the user is still signed in, with "Close" and "Try again" |

## Stability

Loading, changing the page or period, a status text, and a scrollbar do not move the controls that are being operated: status texts lie in existing gaps, controls keep their place when a text beside them becomes longer, and the page reserves the space of its scrollbar.

## Accessibility

- The aim is WCAG 2.2 AA: text at least 4.5:1, boundaries of controls and states at least 3:1. A new pair of colors is computed and recorded.
- Every control has a visible label or an accessible name, and icon-only controls also have a tooltip.
- Targets of buttons and icon buttons are at least 44 by 44 px.
- Everything works by keyboard in a sensible order, and focus is always visible.
- Pages have one `h1`, `main`, and named regions. Status changes use `role="status"`, errors `role="alert"`.
- Color, motion, and hover are never the only way to learn or reach something.

## Known differences

calendarBuddy itself differs from the rules above in these places. Other products follow the rule, not the difference.

| Place | Rule | calendarBuddy today |
|---|---|---|
| Error text of a field | Danger color, 12 px, weight 600 | Inside `.field` the rule for hints wins, so the text is muted with weight 400. Below a group of choices it is red. The danger border and the text itself still show the error |
| View switch of the calendar above 1200 px | Targets of at least 44 by 44 px | Parts of 52 by 42 px in a frame 44 px high |
| Dense calendar entries | Targets of at least 44 by 44 px | The date in the agenda is at least 36 px high, an all-day appointment in the week 32 px, and "+N more" in the month 24 px; a timed appointment in the week is as high as its duration |

## Checklist for a change

1. Reuse the tokens, classes, and components of part 1. Add a pattern here before it is used in a second place.
2. Check the contrast of new pairs, labels, the keyboard path, and reduced motion.
3. Handle loading, empty, and error states.
4. Check wide, tablet, and narrow layouts (1440, 1024, 768, and 360 px), with the sidebar expanded and collapsed.
5. When a shared value or pattern changes, change this file and the code together and announce it to the other products. A product that has not followed yet records the deviation.

# Part 2: Calendar patterns

## Languages

calendarBuddy offers English, the default, and German. The family's choice is stored on the account. The texts are in `src/i18n/en.ts` and `src/i18n/de.ts`; a text missing in one of them fails the build. The browser remembers the last language for the time before the account is loaded, and the page is marked with it (`<html lang>`). The voice control keeps `lang="en"`.

German copy is short, in sentence case, and uses "du" where it addresses somebody.

| English | German |
|---|---|
| Appointment | Termin |
| General | Allgemein |
| Whole family | Ganze Familie |
| All day | Ganztägig |
| Settings | Einstellungen |
| Messages | Hinweise |
| Month, Week, Agenda | Monat, Woche, Agenda |
| Today | Heute |

Wherever this document quotes an English label, the German UI shows its one equivalent. Dates are put together from the catalog, never from the browser: short weekdays have three letters in English and two in German, weeks start on Monday, and times use 24 hours. Date and time fields are drawn by the browser in its own language.

These patterns exist only in calendarBuddy and use the foundations above.

## Calendar controls

This section describes windows wider than 1200 px; smaller ones use the [line and bar](#smaller-windows-line-bar-sheet-and-idle-screen).

The view switch is a group of icon buttons in one outline, 44 px high. Today, Save, Cancel, and choices with consequences (the scope of a change, a delete confirmation, discarding input) keep their text. The [stepping control](#stepping-control) is used for the period in the calendar header (with Today between the arrows) and for the day in the day panel, with the group labels "Period" and "Day". No other stepping buttons exist.

## Weather colors

Weather icons have their own tokens, so they borrow no meaning from member or semantic colors. Shape and text or accessible name always give the condition too.

| Token | Value | On white | Conditions |
|---|---|---|---|
| `--sky-sun` | `#A86200` | 4.76:1 | clear, mostly clear, partly cloudy |
| `--sky-rain` | `#2F6799` | 5.96:1 | drizzle, rain, snow, thunderstorm |
| `--sky-cloud` | `#59677A` | 5.76:1 | overcast, fog |

The card with the time and current weather has a gradient from `--color-primary` to `--color-primary-dark`. Its text and icons are white: 7.24:1 at the lightest and 9.83:1 at the darkest point. A focus outline on the card is white with the same ratios.

## Member colors

Members choose one of eight fixed keys. Each is a CSS custom property `--member-color` set by a `member-<key>` class and is used for a marker with the member's initials in the filter, details, editor, and settings, and for dots. The filter thereby explains the colors of the [appointments](#appointment-colors), which take the same values from `solids` in `src/calendar/dayColors.ts`. White text on the color and the color on white both meet 4.5:1.

| Key | Value | On white | On soft surface |
|---|---|---|---|
| `indigo` | `#4F46B8` | 7.24:1 | 6.25:1 |
| `teal` | `#116653` | 6.89:1 | 5.95:1 |
| `coral` | `#AD3D2D` | 6.03:1 | 5.21:1 |
| `rose` | `#A53059` | 6.63:1 | 5.72:1 |
| `amber` | `#895500` | 6.24:1 | 5.39:1 |
| `sky` | `#216493` | 6.35:1 | 5.48:1 |
| `violet` | `#70449A` | 7.04:1 | 6.08:1 |
| `slate` | `#46556C` | 7.56:1 | 6.53:1 |

A new color must reach 4.5:1 against white and stay distinguishable from the existing eight by more than hue alone (names and initials remain the identifier).

**General appointments.** An appointment without participants is general: it belongs to the family as a whole. All general appointments share one color, which the family chooses in the settings from the eight member colors and `graphite`, the default. Graphite is reserved for them; members and days cannot have it. It has the value of `--color-text-strong`, so it is not mistaken for a member or an action. The word "General" stands where the names of members would.

| Key | Value | On white | On soft surface |
|---|---|---|---|
| `graphite` | `#1E2A4A` | 14.14:1 | 12.21:1 |

## Appointment colors

Every appointment in the month, week, agenda, and day panel has the class `appointment` and is drawn from two custom properties, which `memberFill` in `src/calendar/appearance.ts` sets from the distinct colors of its participants in the family's order, or from the color of general appointments.

| State | Look |
|---|---|
| Coming | `--fill`: the full member color with white text |
| Several members, also the whole family | Equal parts, one per color, with borders slanted at 115° and a white line of 1 px between them. Members with the same color share one part |
| General, without participants | One color without a division, the one the family chose for [general appointments](#member-colors) |
| Participants of whom none is known | Graphite, whatever the color of general appointments, and never called "General" |
| Running, in the day panel and the agenda | A layer of black at 25 % over the fill, from the left up to `--elapsed`, the share of time that has passed |
| Ended, or on a past day | White with muted text of weight 400 and a 1.5 px outline (`--outline`) with the same parts, without lines |
| Hovered | A layer of black at 15 % over a fill; the soft surface in an ended one |
| Focused | The shared outline, set apart from the fill by 2 px of white; in the week it lies inside |

All appointments have the 1.5 px border, transparent over a fill, so nothing moves when one ends. In the week they also have a white edge of 1 px, which separates short appointments that follow each other. The line between parts is no wider, because it crosses the title.

| Pair | Lowest value |
|---|---|
| White text on a member color | 6.03:1 (coral) |
| White text on a hovered color | 7.61:1 (coral) |
| White text on the darker part | 8.92:1 (coral) |
| Fill or outline on a day background | 4.87:1 (coral on slate) |
| Muted text on an ended appointment | 5.76:1, hovered 4.97:1 |

With graphite, the values of fills and outlines are higher. The darker part differs from the fill by only 1.15:1 (graphite) to 1.48:1 (coral), so the row also says when the appointment ends.

A color stands beside the member's name or initials, and that of general appointments beside the word "General", with these exceptions: appointments in the month and week grids and the dots of the narrow month. For these, the rows of the day panel name the members or say "General", and where the panel is omitted, the accessible names do.

## Day backgrounds

Past days, today, and coming days have different backgrounds, chosen in the settings; the selected day has a 2 px frame and keeps the background of its state. The three backgrounds never share a color, and there is no free color input. The page sets `--day-past`, `--day-today`, `--day-coming`, `--today-accent`, and `--selected-frame` (`src/calendar/dayColors.ts`). Defaults: past gray, today indigo, coming white, frame indigo. Today and the frame use the eight member colors; past and coming days offer all ten backgrounds.

"Member text" is the lowest contrast of the eight member colors on the background (coral).

| Background | Value | Body text | Muted text | Member text |
|---|---|---|---|---|
| White | `#ffffff` | 10.46:1 | 5.76:1 | 6.03:1 |
| Gray | `#eef2f6` | 9.30:1 | 5.12:1 | 5.36:1 |
| Indigo | `#e8e5fc` | 8.49:1 | 4.67:1 | 4.89:1 |
| Teal | `#e1eae7` | 8.53:1 | 4.70:1 | 4.92:1 |
| Coral | `#f7e6e2` | 8.65:1 | 4.76:1 | 4.99:1 |
| Rose | `#f6e4e8` | 8.56:1 | 4.71:1 | 4.93:1 |
| Amber | `#f0e8e0` | 8.63:1 | 4.75:1 | 4.97:1 |
| Sky | `#e2eaf1` | 8.60:1 | 4.74:1 | 4.96:1 |
| Violet | `#ebe6f2` | 8.54:1 | 4.70:1 | 4.92:1 |
| Slate | `#e5e7eb` | 8.45:1 | 4.65:1 | 4.87:1 |

The state never depends on color alone: today has its number in a filled circle and the word "Today" (in the narrow month a filled tile and "today" in the accessible name), past days use a lighter weight, muted text, outlined instead of filled appointments, and outlined dots, and appointments that ended earlier today look like past ones. Coming days have a bold number, filled appointments, and solid dots. Days outside the shown month lie on the page color with a light number, and their appointments are paler; the first of them in its week names its month.

## Calendar patterns

All grids expose roles and labels, scroll inside their own region, and never cause page-level horizontal overflow at 680 px or less. The calendar time zone is the account zone (`Europe/Berlin` by default) in every view and in the editor. Dates in labels use the long form of the [chosen language](#languages) ("Tuesday, 3 November 2026", "Dienstag, 3. November 2026") regardless of the browser locale.

| Pattern | Anatomy | States and behavior |
|---|---|---|
| Calendar header (above 1200 px) | One row: period heading, the stepping control (previous, Today, next), view switch (icons), "+" (the only way to start a new appointment); below it the member filter | The view switch is a group with `aria-pressed`. While another period loads, the previous calendar stays with a loading status; an empty period shows the empty grid, which only assistive technology is told; an error shows an alert with Retry |
| Month grid | `role="grid"`, weekdays Monday first, the four to six whole weeks of the month, all of the same height | Selecting a day never opens the editor. Arrow keys move between days; Page Up, Page Down, and (above 1200 px, while the page does not scroll) the wheel move by one month and keep the selection. `aria-current="date"` marks today, `aria-selected` the selected day |
| Entry and multi-day bar | Entry: start time and title on one line. Bar: title, across its days, one per week. Both have the [colors of their members](#appointment-colors) and no initials | As many rows as fit; then "+N more", which selects the day. Rows are 24 px high, or 20 px where fewer than two would fit otherwise. Entries and bars are for reading only: a click on one selects the day under it, and the day panel opens the appointment |
| Week | Day header buttons, all-day row, "Hourly schedule" region (62 px hours) starting at 07:00. One aligned grid: all three reserve the same space for a scrollbar (`scrollbar-gutter: stable`), so their column edges match with classic and overlay scrollbars; column lines run through all three; lines are `--grid-line`, the strong text color at 11 %, visible on every day background; "All day" is aligned and colored like the hour labels | Focus outlines lie inside, so they are not cut. Appointments have the [colors of their members](#appointment-colors). Overlapping appointments share the column side by side; an empty slot only selects the day; the current time is a line on today with a white edge, so it also shows on a fill; the wide all-day row shows titles only |
| Agenda | 30 days in one list, the date in a column beside its appointments (above them at 680 px or less), one line per appointment, days without appointments omitted; an appointment over several days appears on each with its last day | Selecting a date selects the day; the current time is marked between today's appointments |
| Event row | Start and end time or "All day", title, and a second line with the members' names, or "Whole family" when all of a family with more than two take part, or "General" without participants, then location, last day, and waiting time ("Ben · Main Street 4, starts in 50 minutes"); used in the day panel and agenda | It has the [colors of its members](#appointment-colors) and is outlined once it has ended; the next one today says how long until it starts. Accessible name: date, time, title, participants or "general", "repeats" |
| Day panel | Header: the stepping control for the day at the left, the date as heading with relative day and count below, and a quiet close button at the right. The arrows stay in place when the texts change or close appears, and long texts wrap. Then all-day first, then timed by start; on today the current time stands above what is running or still to come, a running timed appointment (never an all-day one) is darker from the left by the share of time passed, and says when it ends if that is today, and the next one when it starts | Free day: "Nothing planned" and no second add button. A press shows the close button, which fades after about 3 s without interaction, ignores pointers while invisible, and stays reachable by keyboard; Escape closes the day. Omitted in the agenda at 1200 px or less and in the week at 680 px or less |
| Appointment flow | Details, editor, scope choice, reset warning, delete confirmation, and conflict replace each other, in the panel above 1200 px (with Back) and in the dialog otherwise (with Close) | Focus moves into each step and back to the appointment or the day heading. The editor shows title, date, times, members, and all-day; while no member is chosen, it says that the appointment will be general, and the details say "General" in place of the members; end date, repeat, location, and notes are added on demand. Moving the start keeps the length. In the panel, unsaved input is only replaced after "Discard changes"; changing period, view, or filter keeps the editor |
| Time and weather | What the panel shows until a day is selected, and again after the chosen pause without a click, touch, key, or scroll on the page (also from an appointment's details; never while the editor, a follow-up step, or another dialog is open). It replaces the day: a card with time and date at the left, current temperature and condition at the right, and below a line the place and today's lowest and highest temperature; then two bordered groups, the coming hours and the next three days (weekday, icon, lowest, bar on a scale common to the three days, highest); credit link | Updates every minute. Without a place, while loading, and without weather the card shows time and date alone, followed by "Choose a place" or status text. A missing value is left out. Bars are hidden from assistive technology; conditions have text or an accessible name as well as an icon; degrees Celsius |
| Member filter (above 1200 px) | Group of buttons: a round "Whole family" icon button, then marker and name per member | Exactly one is pressed |
| Member marker | Initials on the member color beside the name, in the filter, details, editor, and settings; dots of 6 px in the narrow month, and the narrow week's row of days, where a last dot stands for all general appointments of the day | Appointments have no markers. Dots are decorative: the day's accessible name or its list in the day panel names the members and says "general". Dots of past days are outlined |
| Color picker | Radio group "Color" with swatch and visible name; for day colors with a preview of the states; for general appointments with graphite first | Arrow keys move the selection; the selected one has a check mark. A background used by another state is dashed, disabled, and names that state. A member color stays available for general appointments and names the members who use it |
| Settings page | Sections Family, Language (a select with "English" and "Deutsch", saved at once), Day panel (a select for the pause after which an unused day closes), Place and time (place with choose, change, remove; time zone for information), Day colors (rows with a sample, edit, reset all); two columns, one at 900 px or less | Each section loads and fails on its own; member rows have color marker, name, upcoming count, edit, and remove with its impact; a last row "General" has the color of general appointments and only the edit action, also without members |
| Place search | Dialog with a "Town or city" field, search button, and results with region and country | Searches only on submit; "No place was found" keeps the input |

## Smaller windows: line, bar, sheet, and idle screen

At 1200 px or less the calendar page has no page padding: one line at the top, the calendar over the whole width, and one bar at the lower end.

**Line.** 56 px, white with a border below: the period as `h1` (22 px) at the left, and at the right one button with the weather icon, temperature, and time. Without a place or weather it shows the time alone. It opens the idle screen.

**Bar.** Sticky at the lower end, 84 px, white with a 1 px `--color-border` line above. All controls are round icon buttons of 52 px with 26 px icons, without captions or frames, each with an accessible name and a tooltip. Pressed, the selected view, and "New appointment": soft surface with the dark primary color. At 820 px or less the bar has two rows and 140 px.

| Group | Controls | Place in one row | Place in two rows |
|---|---|---|---|
| Menu | menu button with the number of messages | left | second row |
| Family | initials of the members in their colors with a 2 px white ring; "+N" for those that do not fit; the chosen member; without members an icon | left | second row |
| Period | previous, a calendar sheet with today's number, next | left of the middle | first row, left |
| Voice | voiceBuddy's button, 76 px, reaching over the upper edge; the one filled control | middle | second row, middle |
| View | month, week, agenda | right of the middle | first row, right |
| New | plus | right | second row, right |

The room between groups is clearly larger than within them. Every control has a fixed width, so another view, member, or period moves nothing. Family opens a surface above the bar with rows of 56 px and a check mark; it closes after a choice, a press outside, or Escape, and is no history step. A horizontal swipe over the calendar does the same as previous and next, and the new period slides in, at once with reduced motion.

| Pair | Contrast |
|---|---|
| Strong text on white, on the neutral track | 14.14:1, 12.82:1 |
| Dark primary on white, on the soft surface | 9.83:1, 8.49:1 |
| White on the dark primary of the idle screen | 9.83:1 |

**Month.** The weeks of the month share the height between line and bar equally, with at least 48 px each. Days narrower than 110 px show titles without times; below 600 px they show dots. In lower windows the page scrolls behind the bar.

**Sheet.** A press on a day slides a modal sheet in from the right over the full height, `min(440px, 100% - 48px)` wide, with a radius of 18 px at the left, within 240 ms (at once with reduced motion). The day, details, editor, and follow-up steps replace each other in it. Its close button does not fade. A press outside, Close, and Escape close it while it shows the day or details; while editing a press outside does nothing. Back undoes one step and asks before input is lost. While it is read, it lies below the voice button.

**Idle screen.** After the family's pause, or on a press on weather and time, a dark primary layer covers the window below the voice button: the time (`clamp(72px, min(35vw, 45vh), 270px)`), the date, the current weather with today's range, and place and credit small. A press, Escape, Enter, or a day shown by voice hides it; the press reaches nothing beneath.

## Stability of the calendar

Changing the period, view, or day must not shift controls or the calendar. The loading text lies in the gap above the calendar and takes no height. The heading takes the free space of its row above 1200 px and a line of its own below, so the controls keep their place whatever its length; at 680 px or less it names months in short and stays on one line. The page always reserves the space of its scrollbar. A forecast that is already loaded is shown at once.

## Responsive rules of the calendar

| Width | Behavior |
|---|---|
| Above 1200 px | Calendar and day panel side by side (2.4 : 1, panel at least 320 px), reaching to the lower end of the window from a height of 764 px; lower windows scroll. The agenda starts with the day closed |
| 821–1200 px | [Line, bar, sheet, and idle screen](#smaller-windows-line-bar-sheet-and-idle-screen); menu instead of the sidebar; the settings use one column up to 900 px |
| 681–820 px | As above with one view button and a narrower family button |
| 600–680 px | Weeks of equal height; week view with a row of days and the hourly grid of the selected day only |
| Below 600 px | Month with dots and a filled tile for today; the bar has two rows |

The end of every scrolling area under the voice button has 88 px of room; see [voice control](../docs/ARCHITECTURE.md#voice-control).

## Accessibility and motion of the calendar

- Focus is a 3 px indigo outline with a 2 px offset on every interactive element; it is white on the weather card, lies inside in the week, and is set apart from an appointment's fill by 2 px of white.
- Every control has a visible label or accessible name.
- Text pairs meet 4.5:1 and essential control boundaries 3:1; the pairs above are the verified set.
- Under `prefers-reduced-motion: reduce` all animations and transitions are shortened to 0.01 ms; the close button, dialogs, and period changes still happen.
