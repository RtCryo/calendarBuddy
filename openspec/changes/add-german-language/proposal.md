# Proposal

## Why

calendarBuddy speaks only English, while the family also wants to use it in German. All texts are written into the components, so there is no way to offer another language today.

## What Changes

- **A language setting.** The settings get a section "Language" with English and Deutsch. The choice is saved at once and applies to the whole family on every device, like the day colors and the other settings.
- **The whole calendar in German.** Navigation, calendar, editor, settings, messages, weather, error messages, tooltips, and the names read by screen readers appear in the chosen language. Dates follow it too: "Dienstag, 3. November 2026".
- **Switching without a reload.** The page changes its language in place and keeps its position and any input.
- **English stays the default.** Nothing changes for a family that does not choose German.
- **The place search answers in the chosen language.** A place that is already stored keeps its name.
- **The shared copy rule allows more languages.** The design-system reference says "UI copy is concise English". It now says that English is the default and always complete, and that a product may offer more languages.

## Capabilities

### New Capabilities

- `ui-language`: the languages of the UI, what is translated, how dates are written, and which language is used before the account is loaded.

### Modified Capabilities

- `calendar-settings`: a section for the language, and the account stores it.
- `weather-clock`: the place search also sends the chosen language.

## Impact

- **calendar-api:** an optional column on `accounts` with its Liquibase changeset, `language` in `GET /api/account`, and `PUT /api/account/language`.
- **UI:** nearly every component, because its texts move into one catalog per language; date and label functions; the settings page. No new dependency.
- **Documentation:** `ui/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, `docs/README.md`, and the project context in `openspec/config.yaml`.
- **Root workspace:** the sentence in `CLAUDE.md` that all UI copy is English gets this exception, in a pull request of its own.
- **Other products:** nothing to change; the relaxed copy rule is announced to them.

## Non-goals

- **The voice window.** voiceBuddy draws it and its confirmations inside the calendar, and they stay English. The language of conversations has its own setting in voiceBuddy.
- **The sign-in page**, which belongs to authBuddy, and the other products.
- **Texts for machines:** API error messages, the MCP tools, logs, and metrics stay English. The UI shows none of them.
- Translating what the family enters, such as titles, names, and notes.
- A language per person or device, and languages other than English and German.
