package com.calendarbuddy.api.mcp;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** The model works with local times of the account's zone; only the server computes offsets. */
final class LocalTimes {
    private static final DateTimeFormatter FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");
    private static final Pattern LOCAL = Pattern.compile("\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d");

    private LocalTimes() {}

    static String format(Instant instant, ZoneId zone) {
        return instant == null ? null : FORMAT.format(instant.atZone(zone));
    }

    /**
     * A time skipped when clocks move forward is rejected; a time that occurs twice when they move
     * back means the earlier one.
     */
    static OffsetDateTime parse(String field, String value, ZoneId zone) {
        LocalDateTime local = null;
        if (value != null && LOCAL.matcher(value).matches()) {
            try {
                local = LocalDateTime.parse(value);
            } catch (DateTimeParseException invalid) {
                local = null;
            }
        }
        if (local == null) throw bad(field + ": use the form YYYY-MM-DDTHH:mm");
        var offsets = zone.getRules().getValidOffsets(local);
        if (offsets.isEmpty())
            throw bad(
                    field
                            + ": "
                            + value
                            + " does not exist in "
                            + zone
                            + " because the clocks skip it for daylight saving time");
        return local.atOffset(offsets.getFirst());
    }

    static LocalDate date(String field, String value) {
        try {
            return LocalDate.parse(value == null ? "" : value);
        } catch (DateTimeParseException invalid) {
            throw bad(field + ": use the form YYYY-MM-DD");
        }
    }

    static ResponseStatusException bad(String reason) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, reason);
    }
}
