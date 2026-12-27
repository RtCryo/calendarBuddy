package com.calendarbuddy.api.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.OffsetDateTime;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class LocalTimesTest {
    private static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");

    @Test
    void convertsInTheAccountZone() {
        assertThat(LocalTimes.parse("start", "2026-11-03T17:00", BERLIN))
                .isEqualTo(OffsetDateTime.parse("2026-11-03T17:00:00+01:00"));
        assertThat(LocalTimes.parse("start", "2027-07-03T17:00", BERLIN))
                .isEqualTo(OffsetDateTime.parse("2027-07-03T17:00:00+02:00"));
    }

    @Test
    void rejectsATimeTheClocksSkip() {
        assertThatThrownBy(() -> LocalTimes.parse("start", "2027-03-28T02:30", BERLIN))
                .hasMessageContaining("does not exist in Europe/Berlin");
    }

    @Test
    void takesTheEarlierOfARepeatedTime() {
        assertThat(LocalTimes.parse("start", "2026-10-25T02:30", BERLIN))
                .isEqualTo(OffsetDateTime.parse("2026-10-25T02:30:00+02:00"));
    }

    @Test
    void rejectsOtherForms() {
        assertThatThrownBy(() -> LocalTimes.parse("start", "2026-11-03T17:00:00Z", BERLIN))
                .hasMessageContaining("YYYY-MM-DDTHH:mm");
    }
}
