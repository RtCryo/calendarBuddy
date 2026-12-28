package com.calendarbuddy.api.appointment;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.File;
import java.util.List;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/** Runs the cases the UI's series.test.ts runs, so both implementations give the same results. */
class SeriesEditTest {
    record Case(
            String name,
            SeriesEdit.Form series,
            SeriesEdit.Form original,
            SeriesEdit.Form draft,
            SeriesEdit.Form expected) {}

    @TestFactory
    List<DynamicTest> sharedCases() {
        List<Case> cases =
                JsonMapper.shared()
                        .readValue(
                                new File("../shared/series-cases.json"), new TypeReference<>() {});
        assertThat(cases).isNotEmpty();
        return cases.stream()
                .map(
                        item ->
                                DynamicTest.dynamicTest(
                                        item.name(),
                                        () ->
                                                assertThat(
                                                                SeriesEdit.apply(
                                                                        item.series(),
                                                                        item.original(),
                                                                        item.draft()))
                                                        .isEqualTo(item.expected())))
                .toList();
    }
}
