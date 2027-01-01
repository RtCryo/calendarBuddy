# Tasks

## 1. Account

- [x] 1.1 Add the nullable column `language` to `accounts` with the next free Liquibase changeset and its rollback. Verify both in an integration test.
- [x] 1.2 Return `language` from `GET /api/account` and add `PUT /api/account/language`. Verify in `AccountSettingsApiTest` the default, storing `de` and `en`, 400 with a field error for a missing and an unknown value, and that another account is not affected.
- [x] 1.3 Describe the column and the request in `docs/ARCHITECTURE.md`. Verify the description against the controller.

## 2. Catalogs and language

- [x] 2.1 Add the store, `useTexts()`, and the English and German catalogs with the names and formats of dates. Verify in tests the default, an unknown value, `<html lang>`, remembering, and blocked storage, and that the build fails when a German text is removed.
- [x] 2.2 Let the date functions use the catalog, and replace every place that cuts a formatted date or a weekday key. Verify in tests long, short, and relative dates, ranges, and period headings in both languages, in a browser set to the other one.
- [x] 2.3 Set the language from the account in `AccountProvider`, for loaded and saved accounts. Verify in tests that the account wins over the remembered language, that a failed load keeps it, and that no English text appears while a remembered German page loads.

## 3. Texts

- [x] 3.1 Move the texts of the shell, the menu, signing in and out, messages, and shared components to the catalogs, and mark the voice control as English. Verify that the existing tests pass unchanged in their expectations.
- [x] 3.2 Move the texts of the calendar page, its views, the bar, the day panel, and the accessible names of days and appointments. Verify with the existing tests and, in German, one and several appointments, general ones, and a running one.
- [x] 3.3 Move the texts of the appointment flow, and let `validate` and the components store keys of messages. Verify in tests every validation message and repeat rule in both languages, and that an open error and unsaved input survive a change of the language.
- [x] 3.4 Move the texts of the settings, colors, and weather, and send the language with the place search. Verify in tests the conditions, color names, the `language` parameter, and that a stored place keeps its name.
- [x] 3.5 Add the test with the marked catalog for all pages, steps, and dialogs. Verify that it fails for a literal put into a component and passes without it.

## 4. Setting

- [x] 4.1 Add the section "Language" to the settings. Verify in tests, also by keyboard, that a choice is saved and changes the page at once without losing the focus, that a failure keeps the previous language and shows an error, and that a change from another device arrives with the next refresh.
- [x] 4.2 Update `ui/DESIGN_SYSTEM.md`: the copy rule of part 1 (English is the default and always complete, a product may offer more languages), the German terms and the form of address, dates, and the settings page. Update the copy rule in `openspec/config.yaml` and link the capability in `docs/README.md`. Verify that every link works and that the document names the values of the code.

## 5. Check

- [x] 5.1 Run `npm run test`, `npm run lint`, and `npm run build` in `ui`, and `./mvnw verify` in `calendar-api`. Verify that all pass.
- [x] 5.2 With the owner's consent, run the local stack and go through the German calendar, editor, settings, menu, and time and weather at 360, 601, 961, 1200, and 1440 px. Verify the requirement "German texts fit", and compare the English pages with their state before the change.
- [x] 5.3 Give the owner the list of German texts beside the English ones. Verify that the owner has approved it or that the corrections are in.
- [x] 5.4 In the root repository, on a branch of its own, change the sentence about UI copy in `CLAUDE.md`, so that it allows the languages a service's design system names besides English. Verify that it agrees with `ui/DESIGN_SYSTEM.md`, and name the relaxed copy rule to the other products in the pull request.
