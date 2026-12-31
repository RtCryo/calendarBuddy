package com.calendarbuddy.api.appointment;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;

/**
 * Applies the changes made to one occurrence to the whole series, with the same results as the UI's
 * {@code series.ts}; {@code shared/series-cases.json} tests both. Unchanged fields keep the series'
 * own values, so editing the title of a later occurrence never moves the series start, and the
 * individual participants of one occurrence do not become those of the series.
 */
public final class SeriesEdit {
    private SeriesEdit() {}

    /** Form values: local {@code YYYY-MM-DDTHH:mm} strings for timed, dates for all-day items. */
    public record Form(
            String title,
            String location,
            String notes,
            boolean allDay,
            String startAt,
            String endAt,
            String startDate,
            String endDate,
            List<Long> participantIds,
            RecurrenceRequest recurrence) {}

    public static Form apply(Form series, Form original, Form draft) {
        boolean allDay = series.allDay();
        String startAt = series.startAt();
        String endAt = series.endAt();
        String startDate = series.startDate();
        String endDate = series.endDate();
        if (original.allDay() != draft.allDay()) {
            String anchor =
                    series.allDay() ? series.startDate() : series.startAt().substring(0, 10);
            allDay = draft.allDay();
            if (draft.allDay()) {
                startAt = null;
                endAt = null;
                startDate = anchor;
                endDate = addDays(anchor, days(draft.startDate(), draft.endDate()));
            } else {
                startDate = null;
                endDate = null;
                startAt = anchor + draft.startAt().substring(10);
                endAt = addMinutes(startAt, minutes(draft.startAt(), draft.endAt()));
            }
        } else if (draft.allDay()) {
            startDate = addDays(series.startDate(), days(original.startDate(), draft.startDate()));
            endDate = addDays(series.endDate(), days(original.endDate(), draft.endDate()));
        } else {
            startAt = addMinutes(series.startAt(), minutes(original.startAt(), draft.startAt()));
            endAt = addMinutes(series.endAt(), minutes(original.endAt(), draft.endAt()));
        }
        return new Form(
                draft.title(),
                draft.location(),
                draft.notes(),
                allDay,
                startAt,
                endAt,
                startDate,
                endDate,
                Set.copyOf(original.participantIds()).equals(Set.copyOf(draft.participantIds()))
                        ? series.participantIds()
                        : draft.participantIds(),
                draft.recurrence());
    }

    private static long minutes(String from, String to) {
        return ChronoUnit.MINUTES.between(LocalDateTime.parse(from), LocalDateTime.parse(to));
    }

    private static String addMinutes(String local, long delta) {
        LocalDateTime moved = LocalDateTime.parse(local).plusMinutes(delta);
        return moved.toLocalDate()
                + "T"
                + String.format("%02d:%02d", moved.getHour(), moved.getMinute());
    }

    private static long days(String from, String to) {
        return ChronoUnit.DAYS.between(LocalDate.parse(from), LocalDate.parse(to));
    }

    private static String addDays(String date, long delta) {
        return LocalDate.parse(date).plusDays(delta).toString();
    }
}
