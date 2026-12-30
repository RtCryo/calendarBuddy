package com.calendarbuddy.api.mcp;

import com.calendarbuddy.api.account.AccountPrincipal;
import com.calendarbuddy.api.appointment.AppointmentRequest;
import com.calendarbuddy.api.appointment.AppointmentResponse;
import com.calendarbuddy.api.appointment.AppointmentService;
import com.calendarbuddy.api.appointment.RecurrenceRequest;
import com.calendarbuddy.api.appointment.SeriesEdit;
import com.calendarbuddy.api.member.FamilyMemberService;
import com.calendarbuddy.api.member.MemberResponse;
import com.calendarbuddy.api.metrics.CalendarMetrics;
import com.calendarbuddy.api.metrics.CalendarMetrics.Operation;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

/** The appointment tools. Rules, errors, and metrics are those of the REST API's services. */
@Component
class AppointmentTools {
    private static final int MAX_FOUND = 100;
    private static final DateTimeFormatter DAY =
            DateTimeFormatter.ofPattern("EEE d MMM yyyy", Locale.ENGLISH);

    private final AppointmentService appointments;
    private final FamilyMemberService members;
    private final CalendarMetrics metrics;
    private final TransactionTemplate transactions;

    AppointmentTools(
            AppointmentService appointments,
            FamilyMemberService members,
            CalendarMetrics metrics,
            TransactionTemplate transactions) {
        this.appointments = appointments;
        this.members = members;
        this.metrics = metrics;
        this.transactions = transactions;
    }

    Map<String, Object> find(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        LocalDate from = LocalTimes.date("from", arguments.text("from"));
        LocalDate to = arguments.has("to") ? LocalTimes.date("to", arguments.text("to")) : from;
        String text = arguments.has("text") ? arguments.text("text").toLowerCase(Locale.ROOT) : "";
        Map<Long, String> names = names(account);
        List<Map<String, Object>> found =
                appointments
                        .range(account.id(), zone, from, to.plusDays(1), arguments.id("memberId"))
                        .stream()
                        .filter(item -> matches(item, text))
                        .map(item -> describe(item, zone, names))
                        .toList();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("appointments", found.stream().limit(MAX_FOUND).toList());
        if (found.size() > MAX_FOUND) result.put("truncated", true);
        return result;
    }

    Map<String, Object> create(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        return metrics.appointment(
                Operation.CREATE,
                () -> {
                    String start = arguments.text("start");
                    boolean allDay =
                            arguments.has("allDay")
                                    ? arguments.flag("allDay")
                                    : start != null && start.length() == 10;
                    OffsetDateTime startAt = null, endAt = null;
                    LocalDate startDate = null, endDate = null;
                    if (allDay) {
                        startDate = LocalTimes.date("start", start);
                        endDate =
                                arguments.filled("end")
                                        ? LocalTimes.date("end", arguments.text("end"))
                                        : startDate;
                    } else {
                        startAt = LocalTimes.parse("start", start, zone);
                        endAt =
                                arguments.filled("end")
                                        ? LocalTimes.parse("end", arguments.text("end"), zone)
                                        : startAt.toInstant()
                                                .plus(Duration.ofHours(1))
                                                .atZone(zone)
                                                .toOffsetDateTime();
                    }
                    AppointmentRequest request =
                            new AppointmentRequest(
                                    arguments.text("title"),
                                    Objects.requireNonNullElse(arguments.text("location"), ""),
                                    Objects.requireNonNullElse(arguments.text("notes"), ""),
                                    allDay,
                                    startAt,
                                    endAt,
                                    startDate,
                                    endDate,
                                    // Nobody named means a general appointment.
                                    arguments.has("participantIds")
                                            ? arguments.ids("participantIds")
                                            : Set.of(),
                                    rule(null, arguments.object("recurrence")),
                                    null);
                    AppointmentResponse saved = appointments.create(account.id(), zone, request);
                    return Map.of("created", describe(saved, zone, names(account)));
                });
    }

    /** One appointment, or one occurrence of a series. */
    Map<String, Object> update(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        return metrics.appointment(
                Operation.UPDATE,
                () ->
                        transactions.execute(
                                status -> {
                                    AppointmentResponse current = target(account, arguments);
                                    if (current.recurring() && arguments.has("recurrence"))
                                        throw LocalTimes.bad(
                                                "recurrence: change the repeat rule with update_appointment_series");
                                    RecurrenceRequest rule =
                                            current.recurring()
                                                    ? null
                                                    : rule(
                                                            current.recurrence(),
                                                            arguments.object("recurrence"));
                                    AppointmentResponse saved =
                                            appointments.update(
                                                    account.id(),
                                                    zone,
                                                    current.appointmentId(),
                                                    merged(current, arguments, zone, rule),
                                                    current.recurring() ? "this" : null,
                                                    current.occurrenceDate());
                                    return Map.of("updated", describe(saved, zone, names(account)));
                                }));
    }

    private record SeriesChange(
            AppointmentResponse series, AppointmentRequest request, boolean scheduleChanged) {}

    private SeriesChange seriesChange(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        AppointmentResponse occurrence = target(account, arguments);
        if (!occurrence.recurring())
            throw LocalTimes.bad("This appointment does not repeat; use update_appointment");
        AppointmentResponse series = appointments.get(account.id(), zone, occurrence.seriesId());
        SeriesEdit.Form original = form(occurrence, zone, series.recurrence());
        AppointmentRequest changed =
                merged(
                        occurrence,
                        arguments,
                        zone,
                        rule(series.recurrence(), arguments.object("recurrence")));
        SeriesEdit.Form draft =
                new SeriesEdit.Form(
                        changed.title(),
                        changed.location(),
                        changed.notes(),
                        changed.allDay(),
                        local(changed.startAt(), zone),
                        local(changed.endAt(), zone),
                        text(changed.startDate()),
                        text(changed.endDate()),
                        changed.participantIds().stream().sorted().toList(),
                        changed.recurrence());
        SeriesEdit.Form current = form(series, zone, series.recurrence());
        SeriesEdit.Form result = SeriesEdit.apply(current, original, draft);
        AppointmentRequest request =
                new AppointmentRequest(
                        result.title(),
                        result.location(),
                        result.notes(),
                        result.allDay(),
                        instant(
                                result.startAt(),
                                current.startAt(),
                                series.startAt(),
                                zone,
                                "start"),
                        instant(result.endAt(), current.endAt(), series.endAt(), zone, "end"),
                        result.startDate() == null ? null : LocalDate.parse(result.startDate()),
                        result.endDate() == null ? null : LocalDate.parse(result.endDate()),
                        // Named explicitly, they also apply when this occurrence has them already.
                        arguments.has("participantIds")
                                ? changed.participantIds()
                                : new HashSet<>(result.participantIds()),
                        result.recurrence(),
                        series.version());
        boolean scheduleChanged =
                result.allDay() != current.allDay()
                        || !Objects.equals(result.startAt(), current.startAt())
                        || !Objects.equals(result.endAt(), current.endAt())
                        || !Objects.equals(result.startDate(), current.startDate())
                        || !Objects.equals(result.endDate(), current.endDate())
                        || !Objects.equals(result.recurrence(), current.recurrence());
        return new SeriesChange(series, request, scheduleChanged);
    }

    Map<String, Object> previewSeries(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        SeriesChange change = seriesChange(account, arguments);
        AppointmentResponse series = change.series();
        AppointmentRequest request = change.request();
        List<String> details = new ArrayList<>();
        details.add("Series since " + when(series, zone));
        if (series.participantIds().isEmpty()) details.add("General");
        details.add("Every occurrence changes");
        if (!Objects.equals(series.title(), request.title()))
            details.add("New title: " + request.title());
        if (!Set.copyOf(series.participantIds()).equals(request.participantIds()))
            details.add("New participants: " + who(request.participantIds(), names(account)));
        if (change.scheduleChanged()) {
            details.add(
                    "New start of the series: "
                            + (request.allDay()
                                    ? DAY.format(request.startDate()) + ", all day"
                                    : when(request.startAt(), zone)));
            if (appointments.hasIndividualChanges(account.id(), series.appointmentId()))
                details.add("Individually changed and deleted occurrences will be discarded");
        }
        Map<String, Object> bound = new LinkedHashMap<>(arguments.values());
        bound.put("version", series.version());
        return Map.of(
                "title",
                "Change the whole series",
                "items",
                List.of(Map.of("text", series.title(), "details", String.join(" · ", details))),
                "arguments",
                bound);
    }

    Map<String, Object> updateSeries(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        return metrics.appointment(
                Operation.UPDATE,
                () ->
                        transactions.execute(
                                status -> {
                                    long version = arguments.number("version");
                                    SeriesChange change = seriesChange(account, arguments);
                                    if (change.series().version() != version) throw changed();
                                    AppointmentResponse saved =
                                            appointments.update(
                                                    account.id(),
                                                    zone,
                                                    change.series().appointmentId(),
                                                    change.request(),
                                                    "all",
                                                    null);
                                    return Map.of("updated", describe(saved, zone, names(account)));
                                }));
    }

    Map<String, Object> previewDelete(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        List<Map<String, Object>> items = new ArrayList<>();
        List<Map<String, Object>> bound = new ArrayList<>();
        for (ToolArguments entry : arguments.list("appointments")) {
            AppointmentResponse found = target(account, entry);
            String scope = entry.has("scope") ? entry.text("scope") : null;
            if (found.recurring() && !"this".equals(scope) && !"all".equals(scope))
                throw LocalTimes.bad(
                        "scope: '" + found.title() + "' repeats; choose this occurrence or all");
            String details = when(found, zone);
            if (general(account, found, scope)) details += " · General";
            if (found.recurring())
                details +=
                        "all".equals(scope)
                                ? " · the whole series with every occurrence"
                                : " · only this occurrence";
            items.add(Map.of("text", found.title(), "details", details));
            Map<String, Object> target = new LinkedHashMap<>(entry.values());
            if (found.occurrenceDate() != null && found.recurring())
                target.put("occurrenceDate", found.occurrenceDate().toString());
            target.put("version", found.version());
            bound.add(target);
        }
        return Map.of(
                "title",
                items.size() == 1
                        ? "Delete appointment"
                        : "Delete " + items.size() + " appointments",
                "items",
                items,
                "arguments",
                Map.of("appointments", bound));
    }

    /** Deletes each entry on its own, so one that changed meanwhile does not stop the others. */
    Map<String, Object> delete(AccountPrincipal account, ToolArguments arguments) {
        ZoneId zone = zone(account);
        List<Map<String, Object>> deleted = new ArrayList<>();
        List<Map<String, Object>> failed = new ArrayList<>();
        ResponseStatusException first = null;
        // Deleting one occurrence raises the series version; the other entries of it stay valid.
        Map<Long, Long> raised = new HashMap<>();
        for (ToolArguments entry : arguments.list("appointments")) {
            long id = entry.number("appointmentId");
            // Named in a failure too, so the assistant can say which appointment it was.
            Map<String, Object> failure = new LinkedHashMap<>(Map.of("appointmentId", id));
            try {
                metrics.appointment(
                        Operation.DELETE,
                        () ->
                                transactions.execute(
                                        status -> {
                                            AppointmentResponse found = target(account, entry);
                                            failure.put("title", found.title());
                                            Long series = found.seriesId();
                                            long version =
                                                    entry.number("version")
                                                            + (series == null
                                                                    ? 0
                                                                    : raised.getOrDefault(
                                                                            series, 0L));
                                            String scope =
                                                    entry.has("scope") ? entry.text("scope") : null;
                                            boolean general = general(account, found, scope);
                                            appointments.delete(
                                                    account.id(),
                                                    zone,
                                                    found.appointmentId(),
                                                    version,
                                                    scope,
                                                    found.recurring()
                                                            ? found.occurrenceDate()
                                                            : null);
                                            if (series != null && "this".equals(scope))
                                                raised.merge(series, 1L, Long::sum);
                                            deleted.add(
                                                    Map.of(
                                                            "title",
                                                            found.title(),
                                                            "when",
                                                            when(found, zone),
                                                            "general",
                                                            general));
                                            return null;
                                        }));
            } catch (ResponseStatusException error) {
                if (first == null) first = error;
                failure.put("error", CalendarTools.reason(error));
                failed.add(failure);
            }
        }
        if (deleted.isEmpty() && first != null) throw first;
        return Map.of("deleted", deleted, "failed", failed);
    }

    private AppointmentResponse target(AccountPrincipal account, ToolArguments arguments) {
        LocalDate date =
                arguments.filled("occurrenceDate")
                        ? LocalTimes.date("occurrenceDate", arguments.text("occurrenceDate"))
                        : null;
        return appointments.occurrence(
                account.id(), zone(account), arguments.number("appointmentId"), date);
    }

    /** Whether what the scope covers is general: the whole series, or the found occurrence. */
    private boolean general(AccountPrincipal account, AppointmentResponse found, String scope) {
        AppointmentResponse affected =
                found.recurring() && "all".equals(scope)
                        ? appointments.get(account.id(), zone(account), found.seriesId())
                        : found;
        return affected.participantIds().isEmpty();
    }

    /** An omitted field keeps its value and an empty one clears it. */
    private AppointmentRequest merged(
            AppointmentResponse current,
            ToolArguments arguments,
            ZoneId zone,
            RecurrenceRequest rule) {
        boolean allDay = arguments.has("allDay") ? arguments.flag("allDay") : current.allDay();
        OffsetDateTime startAt = null, endAt = null;
        LocalDate startDate = null, endDate = null;
        if (allDay) {
            LocalDate from =
                    current.allDay()
                            ? current.startDate()
                            : current.startAt().atZone(zone).toLocalDate();
            LocalDate to =
                    current.allDay()
                            ? current.endDate()
                            : current.endAt().atZone(zone).toLocalDate();
            startDate =
                    arguments.filled("start")
                            ? LocalTimes.date("start", arguments.text("start"))
                            : from;
            // A new start without an end moves the appointment and keeps its length.
            endDate =
                    arguments.filled("end")
                            ? LocalTimes.date("end", arguments.text("end"))
                            : startDate.plusDays(ChronoUnit.DAYS.between(from, to));
        } else {
            // Unchanged times keep their exact instant, also in an hour that occurs twice.
            if (arguments.filled("start"))
                startAt = LocalTimes.parse("start", arguments.text("start"), zone);
            else if (!current.allDay()) startAt = current.startAt().atZone(zone).toOffsetDateTime();
            else startAt = LocalTimes.parse("start", current.startDate() + "T09:00", zone);
            if (arguments.filled("end"))
                endAt = LocalTimes.parse("end", arguments.text("end"), zone);
            else if (arguments.has("end"))
                endAt =
                        startAt.toInstant()
                                .plus(Duration.ofHours(1))
                                .atZone(zone)
                                .toOffsetDateTime();
            else if (!current.allDay() && arguments.filled("start"))
                endAt =
                        startAt.toInstant()
                                .plus(Duration.between(current.startAt(), current.endAt()))
                                .atZone(zone)
                                .toOffsetDateTime();
            else if (!current.allDay()) endAt = current.endAt().atZone(zone).toOffsetDateTime();
            else endAt = LocalTimes.parse("end", current.endDate() + "T10:00", zone);
        }
        return new AppointmentRequest(
                arguments.has("title") ? arguments.text("title") : current.title(),
                arguments.has("location") ? arguments.text("location") : current.location(),
                arguments.has("notes") ? arguments.text("notes") : current.notes(),
                allDay,
                startAt,
                endAt,
                startDate,
                endDate,
                arguments.has("participantIds")
                        ? arguments.ids("participantIds")
                        : new HashSet<>(current.participantIds()),
                rule,
                current.version());
    }

    /** Merges a partial repeat rule; an empty object or frequency removes it. */
    private static RecurrenceRequest rule(RecurrenceRequest current, ToolArguments change) {
        if (change == null) return current;
        if (change.values().isEmpty()) return null;
        String frequency =
                change.has("frequency")
                        ? change.text("frequency")
                        : current == null ? null : current.frequency();
        if (frequency != null && frequency.isBlank()) return null;
        boolean sameFrequency = current != null && Objects.equals(frequency, current.frequency());
        Integer interval =
                change.has("interval")
                        ? Integer.valueOf((int) change.number("interval"))
                        : current == null ? null : current.interval();
        Set<DayOfWeek> weekdays =
                change.has("weekdays")
                        ? change.strings("weekdays").stream()
                                .map(AppointmentTools::weekday)
                                .collect(Collectors.toSet())
                        : sameFrequency ? current.weekdays() : Set.of();
        LocalDate until = current == null ? null : current.until();
        Integer count = current == null ? null : current.count();
        if (change.has("until")) {
            until =
                    change.filled("until")
                            ? LocalTimes.date("recurrence.until", change.text("until"))
                            : null;
            if (until != null) count = null;
        }
        if (change.has("count")) {
            count = change.number("count") == 0 ? null : (int) change.number("count");
            if (count != null) until = null;
        }
        return new RecurrenceRequest(frequency, interval, weekdays, until, count);
    }

    private static DayOfWeek weekday(String name) {
        try {
            return DayOfWeek.valueOf(name.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException invalid) {
            throw LocalTimes.bad("recurrence.weekdays: unknown day " + name);
        }
    }

    private Map<Long, String> names(AccountPrincipal account) {
        return members.list(account.id()).stream()
                .collect(Collectors.toMap(MemberResponse::id, MemberResponse::name));
    }

    /** Names in alphabetical order, or "General" when nobody takes part. */
    private static String who(Set<Long> participantIds, Map<Long, String> names) {
        if (participantIds.isEmpty()) return "General";
        return participantIds.stream()
                .map(id -> names.getOrDefault(id, "unknown"))
                .sorted()
                .collect(Collectors.joining(", "));
    }

    private static boolean matches(AppointmentResponse item, String text) {
        return text.isEmpty()
                || (item.title() + "\n" + item.location() + "\n" + item.notes())
                        .toLowerCase(Locale.ROOT)
                        .contains(text);
    }

    private static Map<String, Object> describe(
            AppointmentResponse item, ZoneId zone, Map<Long, String> names) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("appointmentId", item.appointmentId());
        result.put("title", item.title());
        result.put("allDay", item.allDay());
        result.put(
                "start",
                item.allDay() ? text(item.startDate()) : LocalTimes.format(item.startAt(), zone));
        result.put(
                "end",
                item.allDay() ? text(item.endDate()) : LocalTimes.format(item.endAt(), zone));
        LocalDate day =
                item.allDay() ? item.startDate() : item.startAt().atZone(zone).toLocalDate();
        result.put("weekday", day.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH));
        result.put(
                "participants",
                item.participantIds().stream()
                        .map(id -> Map.of("id", id, "name", names.getOrDefault(id, "")))
                        .toList());
        result.put("general", item.participantIds().isEmpty());
        if (item.location() != null && !item.location().isEmpty())
            result.put("location", item.location());
        if (item.notes() != null && !item.notes().isEmpty()) result.put("notes", item.notes());
        result.put("recurring", item.recurring());
        if (item.recurring()) result.put("occurrenceDate", text(item.occurrenceDate()));
        return result;
    }

    private static SeriesEdit.Form form(
            AppointmentResponse item, ZoneId zone, RecurrenceRequest rule) {
        return new SeriesEdit.Form(
                item.title(),
                item.location(),
                item.notes(),
                item.allDay(),
                LocalTimes.format(item.startAt(), zone),
                LocalTimes.format(item.endAt(), zone),
                text(item.startDate()),
                text(item.endDate()),
                item.participantIds(),
                rule);
    }

    private static OffsetDateTime instant(
            String result, String before, java.time.Instant original, ZoneId zone, String field) {
        if (result == null) return null;
        if (result.equals(before)) return original.atZone(zone).toOffsetDateTime();
        return LocalTimes.parse(field, result, zone);
    }

    private static String local(OffsetDateTime value, ZoneId zone) {
        return value == null ? null : LocalTimes.format(value.toInstant(), zone);
    }

    private static String text(LocalDate date) {
        return date == null ? null : date.toString();
    }

    private static String when(AppointmentResponse item, ZoneId zone) {
        if (item.allDay())
            return item.startDate().equals(item.endDate())
                    ? DAY.format(item.startDate()) + ", all day"
                    : DAY.format(item.startDate())
                            + " to "
                            + DAY.format(item.endDate())
                            + ", all day";
        return when(item.startAt().atZone(zone).toOffsetDateTime(), zone);
    }

    private static String when(OffsetDateTime value, ZoneId zone) {
        var local = value.atZoneSameInstant(zone);
        return DAY.format(local) + ", " + DateTimeFormatter.ofPattern("HH:mm").format(local);
    }

    private static ResponseStatusException changed() {
        return new ResponseStatusException(
                org.springframework.http.HttpStatus.CONFLICT,
                "Appointment changed; reload and retry");
    }

    private static ZoneId zone(AccountPrincipal account) {
        return ZoneId.of(account.timeZone());
    }
}
