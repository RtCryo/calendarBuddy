# Design

## Context

See `proposal.md` for the motivation. Relevant current state:

- All texts are literals in about 30 files under `ui/src`. Besides JSX, pure functions build sentences: `dates.ts`, `dayName.ts`, `appearance.ts` (`eventName`), `validation.ts`, `dayColors.ts` (`colorName`), `weather/openMeteo.ts` (`condition`), `weather/parts.ts`, and `repeatLabel` and `waitLabel` in components.
- Dates are English on purpose, independent of the browser: `fullDate` has its own lists of names, `display` uses `en-GB`. Several callers cut English strings (`fullDate(day).slice(0, 3)`, `.split(' ')[2]`, `day[0] + day.slice(1, 3)` of the API's weekday keys), which gives wrong German.
- Components keep finished error texts in their state.
- The UI never shows a message of the API. It looks only at the status (404, 409).
- `AccountProvider` loads the account and repeats this on every refresh and voice change. `SessionGate`, with the texts shown while signing in, lies outside it.
- The settings of the family are nullable columns of `accounts`, where null means the default. `DayPanelSection` is a select that saves at once.

## Goals / Non-Goals

**Goals:**
- A missing German text is a build error, and a text that bypasses the catalog fails a test.
- Existing tests stay valid, because English stays the default.

**Non-Goals:**
- Loading languages on demand, translation files for external tools, or languages with more plural forms.
- Sharing the mechanism with the other products. If a second one needs it, that is a change of its own.

## Decisions

- **The language belongs to the account**, like every other setting of the family. The alternative, one per browser, would let the tablet and a phone differ, but the family shares one sign-in, and each device would have to be set. `localStorage` (`calendarbuddy.language`) only remembers the last one for the time before the account is loaded.
- **The browser's language is not used to guess.** An existing family with a German browser would otherwise find another language after an update without having chosen it.
- **Own typed catalogs, no library.** `i18n/en.ts` holds one nested object, `Texts` is its type, and `i18n/de.ts` has to satisfy it, so the compiler reports a missing or extra text. Sentences with values are functions, as in `appointments: (count: number) => …`; two languages with one and many need no plural rules. i18next or FormatJS would add a dependency, an own message syntax, and keys that are checked only at run time. Both catalogs are part of the bundle, which is a few kilobytes.
- **A small store instead of a React provider.** `i18n/language.ts` holds the language, changes it, sets `<html lang>`, and remembers it; `useTexts()` reads it with `useSyncExternalStore`, as `useSession` does for the session. It works above `AccountProvider`, and tests without a wrapper get English. `AccountProvider` sets the language with the time zone, before it stores the account, so the pages never appear in the wrong language. It does so for loaded and for saved accounts.
- **Pure functions get the texts as an argument.** Reading the store inside them, as `setAccountZone` does for the zone, would hide from React that the result has changed and make tests depend on order.
- **Dates come from the catalog.** It contains the names of weekdays and months, long and short, and functions that put a date together. Nothing cuts a formatted string any more, and the API's weekday keys are only looked up. This keeps the result independent of the browser's `Intl` data, which matters for the Android 8 tablet.
- **State holds which error, not its text.** Components store the key of a message, `validate` returns keys, and the text is looked up while rendering. Otherwise an open error would stay in the old language after a change from another device.
- **An unknown language counts as English** in the UI, as does a missing one from an older API.
- **API: a nullable column `language`** with the values `en` and `de`, and `PUT /api/account/language`, built like `day-panel`. Messages and MCP tools stay English; `CalendarTools` already pins the JVM to English for voiceBuddy.
- **The voice control is marked `lang="en"`.** It inherits the page's language otherwise, and a screen reader would read its English labels as German.
- **The section "Language" stands after Family** and has the anatomy of the Day panel section: one select, saved at once, with the options "English" and "Deutsch".
- **German copy** is short, in sentence case, and uses the informal "du" where it has to address somebody. Fixed terms: appointment "Termin", General "Allgemein", Whole family "Ganze Familie", all day "Ganztägig", Settings "Einstellungen", Messages "Hinweise", Month, Week, Agenda "Monat", "Woche", "Agenda", Today "Heute". The owner reviews the German texts before the release.
- **A test with a marked catalog finds forgotten literals.** It wraps every text of the catalog in markers, renders the pages and dialogs, and reports each visible text, `aria-label`, `title`, and `placeholder` that is neither marked nor test data. A list of forbidden English words would need upkeep, and a lint rule does not see texts built in functions.

## Risks / Trade-offs

- [German words are longer, above all in the week's narrow first column ("Ganztägig"), the bar, dialogs with three buttons, and the heading on small screens] → The layouts are checked at all five widths. A shorter word is tried before the stylesheet is changed.
- [Nearly every component changes, which collides with parallel work] → `add-google-calendar-sync` has not been started in code. Whichever change comes second adds its texts to both catalogs, takes the next free changeset number, and merges the requirement "One page holds the family's settings", which both modify.
- [The browser draws date and time fields in its own language] → Accepted and written into the specification. Own fields would be worse to use on the tablet.
- [A German calendar contains an English voice window] → Accepted here. Translating it belongs to voiceBuddy, and since it is embedded in every product, needs a contract in the root first.
- [`<html lang="de">` lets a browser offer to translate the page] → Correct marking makes this less likely than today.

## Migration Plan

`calendar-api` and `ui` are released together. The column is added empty, so every account stays English. A new UI with an older API shows English and an error when the language is saved; an older UI ignores the new field. The rollback of the changeset drops the column and with it the choice.
