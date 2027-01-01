# German texts

For approval (task 5.3). Rows with code show how a text is put together from its values.

| Key | English | German |
|---|---|---|
| common.retry | Retry | Erneut versuchen |
| common.close | Close | Schließen |
| common.cancel | Cancel | Abbrechen |
| common.save | Save | Speichern |
| common.delete | Delete | Löschen |
| common.edit | Edit | Bearbeiten |
| common.back | Back | Zurück |
| common.today | Today | Heute |
| common.allDay | All day | Ganztägig |
| common.general | General | Allgemein |
| common.wholeFamily | Whole family | Ganze Familie |
| common.color | Color | Farbe |
| dates.weekdays.0 | Monday | Montag |
| dates.weekdays.1 | Tuesday | Dienstag |
| dates.weekdays.2 | Wednesday | Mittwoch |
| dates.weekdays.3 | Thursday | Donnerstag |
| dates.weekdays.4 | Friday | Freitag |
| dates.weekdays.5 | Saturday | Samstag |
| dates.weekdays.6 | Sunday | Sonntag |
| dates.weekdaysShort.0 | Mon | Mo |
| dates.weekdaysShort.1 | Tue | Di |
| dates.weekdaysShort.2 | Wed | Mi |
| dates.weekdaysShort.3 | Thu | Do |
| dates.weekdaysShort.4 | Fri | Fr |
| dates.weekdaysShort.5 | Sat | Sa |
| dates.weekdaysShort.6 | Sun | So |
| dates.weekdaysNarrow.0 | M | Mo |
| dates.weekdaysNarrow.1 | T | Di |
| dates.weekdaysNarrow.2 | W | Mi |
| dates.weekdaysNarrow.3 | T | Do |
| dates.weekdaysNarrow.4 | F | Fr |
| dates.weekdaysNarrow.5 | S | Sa |
| dates.weekdaysNarrow.6 | S | So |
| dates.monthsShort.0 | Jan | Jan |
| dates.monthsShort.1 | Feb | Feb |
| dates.monthsShort.2 | Mar | Mär |
| dates.monthsShort.3 | Apr | Apr |
| dates.monthsShort.4 | May | Mai |
| dates.monthsShort.5 | Jun | Jun |
| dates.monthsShort.6 | Jul | Jul |
| dates.monthsShort.7 | Aug | Aug |
| dates.monthsShort.8 | Sep | Sep |
| dates.monthsShort.9 | Oct | Okt |
| dates.monthsShort.10 | Nov | Nov |
| dates.monthsShort.11 | Dec | Dez |
| dates.full | ({ weekday, day, month, year }) => `${weekdays[weekday]}, ${day} ${months[month]} ${year}` | ({ weekday, day, month, year }) => `${weekdays[weekday]}, ${day}. ${months[month]} ${year}` |
| dates.withoutYear | ({ weekday, day, month }) => `${weekdays[weekday]}, ${day} ${months[month]}` | ({ weekday, day, month }) => `${weekdays[weekday]}, ${day}. ${months[month]}` |
| dates.short | ({ weekday, day, month }) => `${weekdaysShort[weekday]}, ${day} ${months[month]}` | ({ weekday, day, month }) => `${weekdaysShort[weekday]}, ${day}. ${months[month]}` |
| dates.dayMonth | ({ day, month }) => `${day} ${months[month]}` | ({ day, month }) => `${day}. ${months[month]}` |
| dates.dayMonthYear | ({ day, month, year }) => `${day} ${months[month]} ${year}` | ({ day, month, year }) => `${day}. ${months[month]} ${year}` |
| dates.monthYear | ({ month, year }) => `${months[month]} ${year}` | ({ month, year }) => `${months[month]} ${year}` |
| dates.period | (from, to, narrow) => { const names = narrow ? periodMonths : months; const last = `${to.day} ${names[to.month]} ${to.year}`; if (from.year !== to.year) return `${from.day} ${names[from.month]} ${from.year} – ${last}`; return from.month === to.month ? `${from.day}–${last}` : `${from.day} ${names[from.month]} – ${last}`; } | (from, to, narrow) => { const names = narrow ? monthsShort : months; const last = `${to.day}. ${names[to.month]} ${to.year}`; if (from.year !== to.year) return `${from.day}. ${names[from.month]} ${from.year} – ${last}`; return from.month === to.month ? `${from.day}.–${last}` : `${from.day}. ${names[from.month]} – ${last}`; } |
| dates.allDayOn | (day) => `${day}, all day` | (day) => `${day}, ganztägig` |
| dates.allDayFromTo | (from, to) => `${from} to ${to}, all day` | (from, to) => `${from} bis ${to}, ganztägig` |
| dates.timesFromTo | (fromDay, fromTime, toDay, toTime) => `${fromDay} ${fromTime} to ${toDay} ${toTime}` | (fromDay, fromTime, toDay, toTime) => `${fromDay}, ${fromTime} bis ${toDay}, ${toTime}` |
| dates.tomorrow | Tomorrow | Morgen |
| dates.yesterday | Yesterday | Gestern |
| dates.inDays | (count) => `In ${count} days` | (count) => `In ${count} Tagen` |
| dates.daysAgo | (count) => `${count} days ago` | (count) => `Vor ${count} Tagen` |
| session.failedTitle | Signing in did not work | Anmeldung fehlgeschlagen |
| session.failed | The sign-in could not be completed. Nothing was changed. | Die Anmeldung konnte nicht abgeschlossen werden. Es wurde nichts geändert. |
| session.tryAgain | Try again | Erneut versuchen |
| session.opening | Opening sign-in… | Anmeldung wird geöffnet… |
| session.unavailableTitle | Sign-in is temporarily unavailable | Anmeldung zurzeit nicht verfügbar |
| session.unavailable | calendarBuddy keeps trying and opens as soon as it can. | calendarBuddy versucht es weiter und öffnet sich, sobald es geht. |
| session.tryNow | Try now | Jetzt versuchen |
| session.unexpected | The sign-in service gave an unexpected answer. | Der Anmeldedienst hat unerwartet geantwortet. |
| session.signingIn | Signing you in… | Du wirst angemeldet… |
| session.signOut | Sign out | Abmelden |
| session.stillSignedInTitle | You are still signed in | Du bist noch angemeldet |
| session.stillSignedIn | Signing out did not work, because the sign-in service did not confirm it. | Die Abmeldung hat nicht geklappt, weil der Anmeldedienst sie nicht bestätigt hat. |
| shell.loading | Loading your workspace… | Dein Bereich wird geladen… |
| shell.home | calendarBuddy home | calendarBuddy, Startseite |
| shell.workspace | Workspace | Bereich |
| shell.navigation | Main navigation | Hauptnavigation |
| shell.calendar | Calendar | Kalender |
| shell.settings | Settings | Einstellungen |
| shell.messages | Messages | Hinweise |
| shell.expandSidebar | Expand sidebar | Seitenleiste ausklappen |
| shell.collapseSidebar | Collapse sidebar | Seitenleiste einklappen |
| shell.menu | Menu | Menü |
| shell.openMenu | Open menu | Menü öffnen |
| shell.closeMenu | Close menu | Menü schließen |
| shell.messageWord | (count) => count === 1 ? "message" : "messages" | (count) => count === 1 ? "Hinweis" : "Hinweise" |
| shell.notFoundTitle | Page not found | Seite nicht gefunden |
| shell.notFound | This page does not exist. | Diese Seite gibt es nicht. |
| shell.goToCalendar | Go to Calendar | Zum Kalender |
| messages.back | Back to navigation | Zurück zur Navigation |
| messages.none | No messages | Keine Hinweise |
| messages.dismiss | (title) => `Dismiss: ${title}` | (title) => `Ausblenden: ${title}` |
| messages.family.title | Add family members | Familienmitglieder hinzufügen |
| messages.family.text | Then appointments can be assigned to them. | Dann kannst du ihnen Termine zuordnen. |
| messages.family.action | Add member | Mitglied hinzufügen |
| messages.place.title | Choose your town | Wähle deinen Ort |
| messages.place.text | Its weather appears next to the time. | Sein Wetter steht dann neben der Uhrzeit. |
| messages.place.action | Choose town | Ort wählen |
| calendar.view | View | Ansicht |
| calendar.views.month | Month | Monat |
| calendar.views.week | Week | Woche |
| calendar.views.agenda | Agenda | Agenda |
| calendar.period | Period | Zeitraum |
| calendar.previousPeriod | Previous period | Voriger Zeitraum |
| calendar.nextPeriod | Next period | Nächster Zeitraum |
| calendar.newAppointment | New appointment | Neuer Termin |
| calendar.show | Show | Anzeigen |
| calendar.showing | (who) => `Show: ${who}` | (who) => `Anzeigen: ${who}` |
| calendar.oneMember | One member | Ein Mitglied |
| calendar.loadFailed | The calendar could not be loaded. Try again. | Der Kalender konnte nicht geladen werden. Versuche es erneut. |
| calendar.loading | Loading appointments… | Termine werden geladen… |
| calendar.emptyPeriod | No appointments in this period. | Keine Termine in diesem Zeitraum. |
| calendar.empty | No appointments | Keine Termine |
| calendar.selectedDay | Selected day | Ausgewählter Tag |
| calendar.discardTitle | Discard changes? | Änderungen verwerfen? |
| calendar.discardText | The appointment has input that is not saved. | Der Termin enthält Eingaben, die nicht gespeichert sind. |
| calendar.keepEditing | Keep editing | Weiter bearbeiten |
| calendar.discard | Discard changes | Änderungen verwerfen |
| calendar.monthGrid | Month calendar | Monatskalender |
| calendar.weekGrid | Week calendar | Wochenkalender |
| calendar.weekDays | Days of the week | Tage der Woche |
| calendar.time | Time | Uhrzeit |
| calendar.hours | Hourly schedule, scrolls vertically | Stundenplan, senkrecht scrollbar |
| calendar.selectHour | (day, hour) => `Select ${day} at ${hour}` | (day, hour) => `${day}, ${hour} auswählen` |
| calendar.more | (count) => `+${count} more` | (count) => `+${count} weitere` |
| calendar.moreOn | (count, day) => `${count} more ${count === 1 ? "appointment" : "appointments"} on ${day}` | (count, day) => `${count} ${count === 1 ? "weiterer Termin" : "weitere Termine"} am ${day}` |
| calendar.now | (time) => `Now ${time}` | (time) => `Jetzt ${time}` |
| day.label | Day | Tag |
| day.previous | Previous day | Voriger Tag |
| day.next | Next day | Nächster Tag |
| day.close | Close day | Tag schließen |
| day.appointments | (count) => count ? some(count, "appointment") : "no appointments" | (count) => count ? some(count, "Termin", "Termine") : "keine Termine" |
| day.summary | (relative, count) => `${relative}, ${count === null ? "loading" : appointments(count)}` | (relative, count) => `${relative}, ${count === null ? "wird geladen" : appointments(count)}` |
| day.freeTitle | Nothing planned | Nichts geplant |
| day.freeFamily | The whole family is free. | Die ganze Familie hat frei. |
| day.free | This day is free. | Dieser Tag ist frei. |
| day.name | (day, { today, count, people, general }) => `${day}${today ? " (today)" : ""}, ${appointments(count)}${people.length ? ` for ${people.join(", ")}` : ""}${general ? ", general" : ""}` | (day, { today, count, people, general }) => `${day}${today ? " (heute)" : ""}, ${appointments(count)}${people.length ? ` für ${people.join(", ")}` : ""}${general ? ", allgemein" : ""}` |
| event.until | (day) => `until ${day}` | (day) => `bis ${day}` |
| event.untilToday | until today | bis heute |
| event.with | (names) => `with ${names.join(" and ")}` | (names) => `mit ${names.join(" und ")}` |
| event.general | general | allgemein |
| event.repeats | repeats | wiederholt sich |
| event.at | (location) => `at ${location}` | (location) => `Ort: ${location}` |
| event.startsInMinutes | (count) => `starts in ${some(count, "minute")}` | (count) => `beginnt in ${some(count, "Minute", "Minuten")}` |
| event.startsInHours | (count) => `starts in ${some(count, "hour")}` | (count) => `beginnt in ${some(count, "Stunde", "Stunden")}` |
| event.endsInMinutes | (count) => `ends in ${some(count, "minute")}` | (count) => `endet in ${some(count, "Minute", "Minuten")}` |
| event.endsInHours | (count) => `ends in ${some(count, "hour")}` | (count) => `endet in ${some(count, "Stunde", "Stunden")}` |
| appointment.new | New appointment | Neuer Termin |
| appointment.editTitle | Edit appointment | Termin bearbeiten |
| appointment.changedTitle | Appointment changed | Termin geändert |
| appointment.deleteTitle | Delete appointment | Termin löschen |
| appointment.time | Time | Zeit |
| appointment.participants | Participants | Teilnehmer |
| appointment.unknownParticipants | Unknown participants | Unbekannte Teilnehmer |
| appointment.title | Title | Titel |
| appointment.date | Date | Datum |
| appointment.start | Start | Beginn |
| appointment.end | End | Ende |
| appointment.endDate | End date | Enddatum |
| appointment.who | Who | Wer |
| appointment.nobody | Nobody chosen: the appointment will be general. | Niemand ausgewählt: Der Termin wird allgemein. |
| appointment.location | Location | Ort |
| appointment.notes | Notes | Notizen |
| appointment.addEndDate | Add end date | Enddatum hinzufügen |
| appointment.addRepeat | Add repeat | Wiederholung hinzufügen |
| appointment.addLocation | Add location | Ort hinzufügen |
| appointment.addNotes | Add notes | Notizen hinzufügen |
| appointment.saving | Saving… | Speichert… |
| appointment.repeat | Repeat | Wiederholung |
| appointment.repeats | Repeats | Wiederholt sich |
| appointment.frequencies.never | Does not repeat | Keine Wiederholung |
| appointment.frequencies.DAILY | Daily | Täglich |
| appointment.frequencies.WEEKLY | Weekly | Wöchentlich |
| appointment.frequencies.MONTHLY | Monthly | Monatlich |
| appointment.frequencies.YEARLY | Yearly | Jährlich |
| appointment.interval.DAILY | Every (number of days) | Abstand in Tagen |
| appointment.interval.WEEKLY | Every (number of weeks) | Abstand in Wochen |
| appointment.interval.MONTHLY | Every (number of months) | Abstand in Monaten |
| appointment.interval.YEARLY | Every (number of years) | Abstand in Jahren |
| appointment.rule | (frequency, interval, until, count) => `Repeats every ${interval === 1 ? units[frequency] : `${interval} ${units[frequency]}s`}${until ? `, until ${until}` : count ? `, ${some(count, "time")}` : ""}` | (frequency, interval, until, count) => `Wiederholt sich ${interval === 1 ? every[frequency] : `alle ${interval} ${units[frequency]}`}${until ? `, bis ${until}` : count ? `, ${count}-mal` : ""}` |
| appointment.ruleUntil | (iso, _parts) => iso | (_iso, { day, month, year }) => `${day}. ${months[month]} ${year}` |
| appointment.onDays | On days | An den Tagen |
| appointment.ends | Ends | Endet |
| appointment.endsNever | Never | Nie |
| appointment.endsUntil | On date | An einem Datum |
| appointment.endsCount | After a number of occurrences | Nach einer Anzahl von Terminen |
| appointment.lastDate | Last date | Letztes Datum |
| appointment.occurrences | Number of occurrences | Anzahl der Termine |
| appointment.saveScope | This appointment repeats. Which appointments should the change apply to? | Dieser Termin wiederholt sich. Für welche Termine soll die Änderung gelten? |
| appointment.ruleScope | Repeat settings apply to all occurrences only. | Die Wiederholung lässt sich nur für alle Termine ändern. |
| appointment.thisOccurrence | This occurrence | Nur dieser Termin |
| appointment.allOccurrences | All occurrences | Alle Termine |
| appointment.resetWarning | Changing the schedule of all occurrences resets individually changed or deleted occurrences of this series. Save anyway? | Wenn du Zeit oder Wiederholung aller Termine änderst, gehen einzeln geänderte oder gelöschte Termine dieser Serie verloren. Trotzdem speichern? |
| appointment.backToEditing | Back to editing | Weiter bearbeiten |
| appointment.saveAndReset | Save and reset | Speichern und zurücksetzen |
| appointment.deleteScope.0 | Delete only this occurrence of  | Soll nur dieser Termin von  |
| appointment.deleteScope.1 | , or every occurrence? |  gelöscht werden oder die ganze Serie? |
| appointment.deleteThis | Delete this occurrence | Diesen Termin löschen |
| appointment.deleteAll | Delete all occurrences | Alle Termine löschen |
| appointment.deleteQuestion.0 | Delete  | Soll  |
| appointment.deleteQuestion.1 | ? This cannot be undone. |  gelöscht werden? Das lässt sich nicht rückgängig machen. |
| appointment.conflict | This appointment was changed on another device after you opened it. Reload it to see the latest version. | Dieser Termin wurde auf einem anderen Gerät geändert, nachdem du ihn geöffnet hast. Lade ihn neu, um den aktuellen Stand zu sehen. |
| appointment.reload | Reload appointment | Termin neu laden |
| appointment.failures.save | The appointment could not be saved. Check the dates and try again. | Der Termin konnte nicht gespeichert werden. Prüfe die Daten und versuche es erneut. |
| appointment.failures.delete | The appointment could not be deleted. Try again. | Der Termin konnte nicht gelöscht werden. Versuche es erneut. |
| appointment.failures.reload | The calendar could not be reloaded. Try again. | Der Kalender konnte nicht neu geladen werden. Versuche es erneut. |
| appointment.failures.series | The repeat settings could not be loaded. Close the dialog and try again. | Die Wiederholung konnte nicht geladen werden. Schließe den Termin und versuche es erneut. |
| validation.title | Enter a title. | Gib einen Titel ein. |
| validation.startDate | Enter a start date. | Gib ein Startdatum ein. |
| validation.endDate | Enter an end date. | Gib ein Enddatum ein. |
| validation.endDateBeforeStart | The end date cannot be before the start date. | Das Enddatum darf nicht vor dem Startdatum liegen. |
| validation.tooLong | An appointment can last at most 31 days. | Ein Termin kann höchstens 31 Tage dauern. |
| validation.start | Enter a start date and time. | Gib Datum und Uhrzeit des Beginns ein. |
| validation.end | Enter an end date and time. | Gib Datum und Uhrzeit des Endes ein. |
| validation.endBeforeStart | The end cannot be before the start. | Das Ende darf nicht vor dem Beginn liegen. |
| validation.interval | Repeat every 1 to 99 times. | Gib einen Abstand von 1 bis 99 ein. |
| validation.weekdays | Choose at least one weekday. | Wähle mindestens einen Wochentag. |
| validation.until | Enter the last date. | Gib das letzte Datum ein. |
| validation.untilBeforeStart | The last date cannot be before the start. | Das letzte Datum darf nicht vor dem Beginn liegen. |
| validation.count | Enter 1 to 730 occurrences. | Gib 1 bis 730 Termine ein. |
| colors.white | White | Weiß |
| colors.gray | Gray | Grau |
| colors.indigo | Indigo | Indigo |
| colors.teal | Teal | Petrol |
| colors.coral | Coral | Koralle |
| colors.rose | Rose | Rosé |
| colors.amber | Amber | Bernstein |
| colors.sky | Sky | Himmelblau |
| colors.violet | Violet | Violett |
| colors.slate | Slate | Schiefer |
| colors.graphite | Graphite | Graphit |
| settings.title | Settings | Einstellungen |
| settings.colorFailed | The color could not be saved. Try again. | Die Farbe konnte nicht gespeichert werden. Versuche es erneut. |
| settings.usedByMembers | (names) => `Used by ${names.join(", ")}` | (names) => `Verwendet von ${names.join(", ")}` |
| settings.family.title | Family | Familie |
| settings.family.hint | Everyone gets a color in the calendar. | Alle bekommen eine Farbe im Kalender. |
| settings.family.addMember | Add member | Mitglied hinzufügen |
| settings.family.loadFailed | Family members could not be loaded. | Die Familienmitglieder konnten nicht geladen werden. |
| settings.family.loading | Loading family members… | Familienmitglieder werden geladen… |
| settings.family.emptyTitle | Your family starts here | Hier beginnt deine Familie |
| settings.family.empty | Members let you assign appointments to a person. | Mit Mitgliedern kannst du Termine einer Person zuordnen. |
| settings.family.addFirst | Add your first member | Erstes Mitglied hinzufügen |
| settings.family.upcoming | (count) => `${count} upcoming` | (count) => some(count, "anstehender Termin", "anstehende Termine") |
| settings.family.edit | (name) => `Edit ${name}` | (name) => `${name} bearbeiten` |
| settings.family.remove | (name) => `Remove ${name}` | (name) => `${name} entfernen` |
| settings.family.generalNote | (color) => `Without participants, ${color.toLowerCase()}` | (color) => `Ohne Teilnehmer, ${color}` |
| settings.family.changeGeneral | Change color for general appointments | Farbe für allgemeine Termine ändern |
| settings.family.generalTitle | Color for general appointments | Farbe für allgemeine Termine |
| settings.family.generalFailed | The color of general appointments could not be loaded. | Die Farbe allgemeiner Termine konnte nicht geladen werden. |
| settings.family.addTitle | Add family member | Familienmitglied hinzufügen |
| settings.family.name | Name | Name |
| settings.family.removeTitle | (name) => `Remove ${name}?` | (name) => `${name} entfernen?` |
| settings.family.impact | (deleted, unlinked) => `${some(deleted, "appointment")} will be deleted and ${some(unlinked, "shared appointment")} will be unlinked.` | (deleted, unlinked) => `${some(deleted, "Termin wird", "Termine werden")} gelöscht, und bei ${some(unlinked, "gemeinsamen Termin", "gemeinsamen Terminen")} wird die Person entfernt.` |
| settings.family.checking | Checking appointments… | Termine werden geprüft… |
| settings.family.removeMember | Remove member | Mitglied entfernen |
| settings.family.errors.name | Enter a name. | Gib einen Namen ein. |
| settings.family.errors.save | Member could not be saved. Check the name and try again. | Das Mitglied konnte nicht gespeichert werden. Prüfe den Namen und versuche es erneut. |
| settings.family.errors.impact | Removal impact could not be loaded. | Die Folgen des Entfernens konnten nicht geladen werden. |
| settings.family.errors.remove | Member could not be removed. | Das Mitglied konnte nicht entfernt werden. |
| settings.language.title | Language | Sprache |
| settings.language.hint | The same on every device of the family. | Auf allen Geräten der Familie gleich. |
| settings.language.label | Language of the calendar | Sprache des Kalenders |
| settings.language.loadFailed | The language setting could not be loaded. | Die Sprache konnte nicht geladen werden. |
| settings.language.saveFailed | The language could not be saved. Try again. | Die Sprache konnte nicht gespeichert werden. Versuche es erneut. |
| settings.place.title | Place and time | Ort und Zeit |
| settings.place.hint | Used for the weather and all times. | Gilt für das Wetter und alle Uhrzeiten. |
| settings.place.loadFailed | The place and time zone could not be loaded. | Ort und Zeitzone konnten nicht geladen werden. |
| settings.place.removeFailed | The place could not be removed. Try again. | Der Ort konnte nicht entfernt werden. Versuche es erneut. |
| settings.place.none | No weather place | Kein Wetterort |
| settings.place.label | Weather place | Wetterort |
| settings.place.change | Change weather place | Wetterort ändern |
| settings.place.remove | Remove weather place | Wetterort entfernen |
| settings.place.timeZone | Time zone | Zeitzone |
| settings.dayPanel.title | Day panel | Tagesansicht |
| settings.dayPanel.hint | An unused day, or on small screens the unused calendar, gives way to the time and weather. | Ein unbenutzter Tag, auf kleinen Bildschirmen der unbenutzte Kalender, macht Platz für Uhrzeit und Wetter. |
| settings.dayPanel.label | Show time and weather after | Uhrzeit und Wetter zeigen nach |
| settings.dayPanel.loadFailed | The day panel setting could not be loaded. | Die Einstellung der Tagesansicht konnte nicht geladen werden. |
| settings.dayPanel.saveFailed | The pause could not be saved. Try again. | Die Pause konnte nicht gespeichert werden. Versuche es erneut. |
| settings.dayPanel.never | Never | Nie |
| settings.dayPanel.seconds | (count) => some(count, "second") | (count) => some(count, "Sekunde", "Sekunden") |
| settings.dayPanel.minutes | (count) => some(count, "minute") | (count) => some(count, "Minute", "Minuten") |
| settings.dayColors.title | Day colors | Tagesfarben |
| settings.dayColors.hint | The same on every device of the family. | Auf allen Geräten der Familie gleich. |
| settings.dayColors.loadFailed | The day colors could not be loaded. | Die Tagesfarben konnten nicht geladen werden. |
| settings.dayColors.resetFailed | The colors could not be reset. Try again. | Die Farben konnten nicht zurückgesetzt werden. Versuche es erneut. |
| settings.dayColors.resetAll | Reset all colors | Alle Farben zurücksetzen |
| settings.dayColors.resetOne | Reset to default | Auf Standard zurücksetzen |
| settings.dayColors.states.past.label | Past days | Vergangene Tage |
| settings.dayColors.states.past.title | Color for past days | Farbe für vergangene Tage |
| settings.dayColors.states.past.change | Change color for past days | Farbe für vergangene Tage ändern |
| settings.dayColors.states.past.used | Used by past days | Verwendet für vergangene Tage |
| settings.dayColors.states.today.label | Today | Heute |
| settings.dayColors.states.today.title | Color for today | Farbe für heute |
| settings.dayColors.states.today.change | Change color for today | Farbe für heute ändern |
| settings.dayColors.states.today.used | Used by today | Verwendet für heute |
| settings.dayColors.states.coming.label | Coming days | Kommende Tage |
| settings.dayColors.states.coming.title | Color for coming days | Farbe für kommende Tage |
| settings.dayColors.states.coming.change | Change color for coming days | Farbe für kommende Tage ändern |
| settings.dayColors.states.coming.used | Used by coming days | Verwendet für kommende Tage |
| settings.dayColors.states.selected.label | Selected day | Ausgewählter Tag |
| settings.dayColors.states.selected.title | Color for the selected day | Farbe für den ausgewählten Tag |
| settings.dayColors.states.selected.change | Change color for the selected day | Farbe für den ausgewählten Tag ändern |
| settings.dayColors.states.selected.used | Used by selected day | Verwendet für den ausgewählten Tag |
| settings.dayColors.value | (color, frame, isDefault) => `${color}${frame ? " frame" : ""}${isDefault ? ", default" : ""}` | (color, frame, isDefault) => `${frame ? `Rahmen in ${color}` : color}${isDefault ? ", Standard" : ""}` |
| weather.conditions.clear | Clear | Klar |
| weather.conditions.mostlyClear | Mostly clear | Überwiegend klar |
| weather.conditions.partlyCloudy | Partly cloudy | Teils bewölkt |
| weather.conditions.overcast | Overcast | Bedeckt |
| weather.conditions.fog | Fog | Nebel |
| weather.conditions.drizzle | Drizzle | Nieselregen |
| weather.conditions.freezingDrizzle | Freezing drizzle | Gefrierender Nieselregen |
| weather.conditions.rain | Rain | Regen |
| weather.conditions.freezingRain | Freezing rain | Gefrierender Regen |
| weather.conditions.snow | Snow | Schnee |
| weather.conditions.rainShowers | Rain showers | Regenschauer |
| weather.conditions.snowShowers | Snow showers | Schneeschauer |
| weather.conditions.thunderstorm | Thunderstorm | Gewitter |
| weather.celsius | Celsius | Celsius |
| weather.rangeToday | (lowest, highest) => `${lowest} to ${highest} today` | (lowest, highest) => `Heute ${lowest} bis ${highest}` |
| weather.lowestToday | (lowest) => `Lowest ${lowest} today` | (lowest) => `Heute mindestens ${lowest}` |
| weather.highestToday | (highest) => `Highest ${highest} today` | (highest) => `Heute höchstens ${highest}` |
| weather.lowest | lowest | mindestens |
| weather.highest | highest | höchstens |
| weather.comingHours | Coming hours | Nächste Stunden |
| weather.nextDays | Next three days | Nächste drei Tage |
| weather.timeAndWeather | Time and weather | Uhrzeit und Wetter |
| weather.showCalendar | show the calendar | Kalender zeigen |
| weather.showTimeAndWeather | show time and weather | Uhrzeit und Wetter zeigen |
| weather.noPlace | Choose a place to see its weather. | Wähle einen Ort, um sein Wetter zu sehen. |
| weather.choosePlace | Choose a place | Ort wählen |
| weather.unavailable | The weather is not available. | Das Wetter ist nicht verfügbar. |
| weather.loading | Loading the weather… | Das Wetter wird geladen… |
| weather.credit | Weather data by Open-Meteo.com | Wetterdaten von Open-Meteo.com |
| weather.placeTitle | Weather place | Wetterort |
| weather.town | Town or city | Ort oder Stadt |
| weather.search | Search | Suchen |
| weather.nothingFound | No place was found. | Es wurde kein Ort gefunden. |
| weather.searchFailed | The place search is not available. Try again. | Die Ortssuche ist nicht verfügbar. Versuche es erneut. |
| weather.placeFailed | The place could not be saved. Try again. | Der Ort konnte nicht gespeichert werden. Versuche es erneut. |
| android.unreachable | homeBuddy cannot be reached. Check that the homeBuddy computer is on and that this device is in the home network. The app keeps trying. | homeBuddy ist nicht erreichbar. Prüfe, ob der homeBuddy-Computer eingeschaltet ist und dieses Gerät im Heimnetz ist. Die App versucht es weiter. |
| android.certificate | The app cannot verify that this is your homeBuddy. If homeBuddy has a new certificate authority, install the app again from the homeBuddy computer. | Die App kann nicht prüfen, ob das dein homeBuddy ist. Wenn homeBuddy eine neue Zertifizierungsstelle hat, installiere die App noch einmal vom homeBuddy-Computer aus. |
| android.old_engine | This device's web engine is too old for the app. Update Android System WebView. | Die Web-Engine dieses Geräts ist für die App zu alt. Aktualisiere Android System WebView. |
| android.address_in_use | Address of the homeBuddy computer: %1$s | Adresse des homeBuddy-Computers: %1$s |
| android.try_again | Try again | Erneut versuchen |
| android.change_address | Change address | Adresse ändern |
| android.address_label | Address of the homeBuddy computer | Adresse des homeBuddy-Computers |
| android.address_invalid | Enter the computer's address in the home network as four numbers, for example 192.168.1.20. | Gib die Adresse des Computers im Heimnetz als vier Zahlen ein, zum Beispiel 192.168.1.20. |
| android.save | Save | Speichern |
| android.cancel | Cancel | Abbrechen |
