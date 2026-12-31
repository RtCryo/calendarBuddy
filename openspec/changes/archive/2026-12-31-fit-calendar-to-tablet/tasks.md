# Tasks

Start after `refresh-open-calendar` is merged, on a new branch `fit-calendar-to-tablet` from the updated `main`. Each group adds its tests and updates part 2 of `ui/DESIGN_SYSTEM.md` where it changes a pattern.

## 1. Menu

- [x] 1.1 Replace sidebar and strip with the menu at 1200 px or less, with its history entry (design decision 6), and add the option to part 1 of `ui/DESIGN_SYSTEM.md`. Build the history helper of decision 4 here; the sheet uses it too. Verify with tests in `AppShell.test.tsx`: no sidebar at 961 and 601 px, closing by a press outside, Escape, Back, and Close, a link followed by Back, a reload with an open menu, focus, sign-out, an untouched stored choice, and unchanged behavior at 1400 px.
- [x] 1.2 Add the menu button to the settings, the not-found page, and states without a heading; the calendar gets it with the bar (task 2.2). Verify with tests that each has exactly one, and in a browser that it has 44 px and moves nothing.

## 2. Layout

- [x] 2.1 Let calendar page, month, week, and agenda use the window's height at 1200 px or less, edge to edge between line and bar, with the least row heights, two appointment rows, and titles from 600 px (decision 2). Verify in a browser at 961 × 601, 601 × 961, 961 × 560, and 360 × 640 px that the month and week pages do not scroll, and at 800 × 360 px that everything can be reached; verify the row minimum and the change between time and title, title, and dots with tests.
- [x] 2.2 Build the bar with its three widths, the family button, and the short view switch (decision 2), and describe it in part 2 of `ui/DESIGN_SYSTEM.md` with the contrast of its color pairs. Verify with tests: names, the selected state, choosing and closing both choices, six members, no members. Verify in a browser at 961, 821, 820, 601, 600, 599, 360, and 320 px that nothing overflows and that no control moves when period, view, or filter changes.
- [x] 2.3 Build the line at the top with period, weather, and time, with the shared weather hook (decision 5). Verify with tests: with and without a place, without weather, the change of the minute, one request per 30 minutes, and unchanged behavior at 1400 px.
- [x] 2.4 Place the voice button at the end of the bar on the calendar page only, and update "Button placement" in `docs/ARCHITECTURE.md`. Verify with the running widget, or a 56 px stand-in with the same properties, that it covers no day or control in both orientations and that Settings is unchanged.

## 3. Sheet

- [x] 3.1 Give `Dialog` the optional press on the backdrop and add it to part 1 of `ui/DESIGN_SYSTEM.md`. Verify with tests: it closes when a press starts and ends outside, not when a selection is dragged out of the card, and existing dialogs ignore it.
- [x] 3.2 Show day and appointment flow in one sheet from the right at 1200 px or less (decision 3). Verify with tests: day, details, back to the day, editor, press outside while reading and while editing, the visible close button, Today without a sheet, reduced motion, and the panel unchanged at 1400 px.
- [x] 3.3 Add the history entries for day and flow with the helper of task 1.1 (decision 4). Verify with tests for every way of closing followed by Back, stepping through days, Back with unsaved input accepted and declined, saving in another period, a reload with an open day, and a copied link.

## 4. Idle screen

- [x] 4.1 Add the idle screen with the pause and the press on weather and time (decision 5), and remove the time and weather below the calendar. Verify with a simulated clock: it appears in all three views, closes a day, details, and the menu, never appears over the editor or a dialog or with "never", opens from the top line, and does not appear above 1200 px.
- [x] 4.2 Hide it with a press, Escape, Enter, or a change of the address, and handle focus and names. Verify with tests that the press reaches nothing beneath, and that the weather link and the choice of a place work.
- [x] 4.3 Lay it out for both orientations. Verify in a browser at 961 × 601 and 601 × 961 px, with a place, without one, and without weather, that nothing scrolls or is cut.
- [x] 4.4 Change the wording of the Day panel setting so that it covers both uses. Verify with the test of the settings page.

## 5. Completion

- [x] 5.1 Link the change in `docs/README.md` and run `npm run test`, `npm run lint`, and `npm run build` in `ui/`, and `openspec validate fit-calendar-to-tablet --strict`. Verify that all pass and all links resolve.
- [x] 5.2 Check the build on the tablet with the owner, in the app and in both orientations: line, bar, menu, sheet, Back (also for a day opened by voice), idle screen, voice button in every state, and the editor above the keyboard. Record deviations in design.md. The parts that need speech moved to task 1.3 of the umbrella change, by the owner's decision.
- [x] 5.3 Archive the change, then open the pull request.
