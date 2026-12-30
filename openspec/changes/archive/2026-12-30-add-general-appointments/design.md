# Design

## Context

See `proposal.md` for the motivation. Relevant current state:

- An appointment without rows in `appointment_participants` is already valid for the database. Only `AppointmentService` ("at least one required"), the editor's validation, and `AppointmentTools.participants()` prevent it.
- A member removal deletes appointments whose only participant is that member. Its queries start from the member's own rows, so they never touch appointments without participants.
- `color-appointments-by-member` gives appointments without a known participant the strong text color (`NEUTRAL` in `appearance.ts`). Appointments without any participant could not occur until now.
- After a voice change, pages reload their appointments and members, but not the account, where the settings are.

## Goals / Non-Goals

**Goals:**
- One meaning of "no participants" in the database, API, UI, and voice tools.

**Non-Goals:**
- A color per appointment, several named groups, or another name for "General".
- A filter that shows only general appointments.
- Turning appointments into general ones when their last member is removed. Removal keeps deleting them, as its confirmation says.

## Decisions

- **No participants means general; there is no flag and no hidden member.** A flag could contradict the participants. A built-in "General" member would need exceptions in names, the limit of 20, removal, metrics, "Whole family", and voice control.
- **The word is "General".** "Shared" is already used for appointments of several members, and "Whole family" for those of all members and for the filter.
- **The API distinguishes an empty from a missing list.** `[]` is general and `null` is answered with 400, because `PUT` replaces the whole appointment and a client that forgets the field would silently remove everybody. The voice tools translate a missing value: general on create, unchanged on update.
- **No automatic participant in a family with one member.** The rule "nobody named means general" is then the same for every family, in the editor and by voice. The member filter still preselects its member, because the user chose it. For voice control, the filter does not count as naming somebody.
- **A change of all occurrences keeps the series' participants unless they were changed.** The edit starts from one occurrence, which can be general on its own. Taking over its list would remove everybody from the series when only the title changes. `series.ts` and `SeriesEdit.java` therefore compare the participants before and after the edit; by voice, an explicitly given list always applies.
- **General appointments are hidden while one member is selected.** The filter answers "what does Anna have to do"; `memberId` in the API keeps its meaning. The alternative, showing them for everybody, would fill each member's view with appointments that do not concern them.
- **The color is an account setting like the day colors**: a nullable column `general_color` (changeset `008`), where null means the default. `PUT /api/account/general-color` stores it. There is no `DELETE`, because the default can be chosen like any other color.
- **Graphite is the default and only for general appointments.** It has the strong text color `#1E2A4A` (14.14:1 on white), which such appointments would have after `color-appointments-by-member`, and cannot be mistaken for a member. Member colors stay available, because eight members may use all eight; the names in rows keep them apart. Its value stands beside the member colors in `solids`, which replaces the special value `NEUTRAL`, and the class `member-graphite` gives dots and the settings row the same color.
- **`appearance()` receives the general color** and returns it as the only color when `participantIds` is empty. If an appointment has participants but none is known, for example because a member was added between two requests, it keeps graphite and is not called general.
- **The setting is a row in the Family section**, not a section of its own: the row stands beside the member colors it has to differ from. It uses the same color choice as the member dialog, extended by graphite and the names of members using a color.
- **`set_general_color` is a separate tool** without confirmation, like `update_family_member`. Tool results get `general: true` or `false`, so the model does not have to interpret an empty list.
- **`AccountProvider` reloads the account on the data-changed event**, so a color changed by voice appears at once. This fixes the same gap for all account settings.

## Risks / Trade-offs

- [The assistant sends an empty list in an update without being asked to, which used to be an error and now removes the participants] → The description of `participantIds` says that an empty list makes the appointment general and that the field is left out otherwise. The result names the participants, so the assistant's answer shows the change.
- [The assistant still asks who takes part, or treats an unknown name as nobody] → Both cases are in the tool descriptions. They depend on the model, so they are checked in a real conversation, not only in tests.
- [A user forgets to choose a member and now gets no error] → The editor says that the appointment will be general before it is saved, and participants can be added later.
- [Families with one member see new appointments as general, unlike before] → Intended. Existing appointments keep their member.
- [Earlier changes altered the same requirements] → Both are archived, and the deltas were compared with the merged specs before starting.

## Migration Plan

`calendar-api` and `ui` are released together. The column is added without touching existing rows. An older version still displays general appointments but cannot save changes to them. The rollback of the changeset drops the column; general appointments stay stored.
