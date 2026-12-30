package com.calendarbuddy.api.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** The MCP endpoint as voiceBuddy calls it: JSON-RPC over HTTP with the user's token. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(McpToolsTest.TokenConfig.class)
@Testcontainers
class McpToolsTest {
    @Container static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18-alpine");

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @TestConfiguration
    static class TokenConfig {
        @Bean
        @Primary
        JwtDecoder testDecoder() {
            return token -> {
                try {
                    UUID id = UUID.fromString(token);
                    return new Jwt(
                            token,
                            Instant.now(),
                            Instant.now().plusSeconds(3600),
                            Map.of("alg", "RS256"),
                            Map.of("sub", id.toString(), "email", id + "@example.com"));
                } catch (IllegalArgumentException invalid) {
                    throw new BadJwtException("invalid token");
                }
            };
        }
    }

    @Value("${local.server.port}")
    int port;

    private final HttpClient http = HttpClient.newHttpClient();
    private final JsonMapper json = JsonMapper.shared();

    private HttpResponse<String> send(UUID account, String method, String path, String body)
            throws Exception {
        var request =
                HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                        .header("Content-Type", "application/json")
                        .header("Accept", "application/json, text/event-stream")
                        .method(method, HttpRequest.BodyPublishers.ofString(body));
        if (account != null) request.header("Authorization", "Bearer " + account);
        return http.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    private JsonNode rpc(UUID account, String method, Object params) throws Exception {
        var response =
                send(
                        account,
                        "POST",
                        "/mcp",
                        json.writeValueAsString(
                                Map.of(
                                        "jsonrpc", "2.0", "id", 1, "method", method, "params",
                                        params)));
        assertThat(response.statusCode()).isEqualTo(200);
        return json.readTree(response.body());
    }

    /** A successful call returns the structured content; a failed one the error text. */
    private JsonNode call(UUID account, String name, Map<String, ?> arguments) throws Exception {
        JsonNode result =
                rpc(account, "tools/call", Map.of("name", name, "arguments", arguments))
                        .get("result");
        assertThat(result.path("isError").asBoolean()).as(result.toString()).isFalse();
        return result.get("structuredContent");
    }

    private String fail(UUID account, String name, Map<String, ?> arguments) throws Exception {
        JsonNode reply = rpc(account, "tools/call", Map.of("name", name, "arguments", arguments));
        if (reply.has("error")) return reply.get("error").toString();
        assertThat(reply.get("result").path("isError").asBoolean()).as(reply.toString()).isTrue();
        return reply.get("result").get("content").get(0).get("text").asString();
    }

    private long member(UUID account, String name) throws Exception {
        return call(account, "create_family_member", Map.of("name", name))
                .get("created")
                .get("memberId")
                .asLong();
    }

    private JsonNode create(UUID account, Map<String, ?> arguments) throws Exception {
        return call(account, "create_appointment", arguments).get("created");
    }

    private List<JsonNode> find(UUID account, String from, String to) throws Exception {
        List<JsonNode> found = new ArrayList<>();
        call(account, "find_appointments", Map.of("from", from, "to", to))
                .get("appointments")
                .forEach(found::add);
        return found;
    }

    private static final Map<String, Object> WEEKLY = Map.of("frequency", "WEEKLY", "count", 4);

    private JsonNode weekly(UUID account) throws Exception {
        return create(
                account,
                Map.of("title", "Swim", "start", "2026-11-03T17:00", "recurrence", WEEKLY));
    }

    private Map<String, Object> preview(UUID account, String tool, Map<String, ?> arguments)
            throws Exception {
        JsonNode preview = call(account, tool, arguments);
        assertThat(preview.get("title").asString()).isNotBlank();
        return json.convertValue(
                preview.get("arguments"),
                json.getTypeFactory().constructMapType(Map.class, String.class, Object.class));
    }

    @Test
    void requiresATokenAndListsStrictToolsWithDeclaredConfirmation() throws Exception {
        assertThat(send(null, "POST", "/mcp", "{}").statusCode()).isEqualTo(401);
        assertThat(send(null, "GET", "/mcp", "").statusCode()).isEqualTo(401);

        JsonNode tools = rpc(UUID.randomUUID(), "tools/list", Map.of()).get("result").get("tools");
        List<String> names = new ArrayList<>();
        tools.forEach(tool -> names.add(tool.get("name").asString()));
        assertThat(names)
                .containsExactlyInAnyOrder(
                        "get_context",
                        "find_appointments",
                        "create_appointment",
                        "update_appointment",
                        "update_appointment_series",
                        "preview_update_appointment_series",
                        "delete_appointments",
                        "preview_delete_appointments",
                        "create_family_member",
                        "update_family_member",
                        "remove_family_member",
                        "preview_remove_family_member",
                        "set_general_color");
        for (JsonNode tool : tools) {
            assertThat(tool.get("inputSchema").get("additionalProperties").asBoolean()).isFalse();
            boolean readOnly = tool.get("annotations").get("readOnlyHint").asBoolean();
            String confirmation = tool.path("_meta").path("homebuddy/confirmation").asString("");
            if (readOnly) assertThat(confirmation).isEmpty();
            else
                assertThat(confirmation)
                        .satisfiesAnyOf(
                                value -> assertThat(value).isEqualTo("none"),
                                value -> assertThat(names).contains(value));
        }
    }

    @Test
    void rejectsUnknownArgumentsInEnglish() throws Exception {
        UUID account = UUID.randomUUID();
        assertThat(fail(account, "create_family_member", Map.of("name", "Ada", "age", 9)))
                .contains("age")
                .containsIgnoringCase("not");
    }

    @Test
    void appliesTheDefaultsAndReturnsLocalTimes() throws Exception {
        UUID account = UUID.randomUUID();
        Map<String, Object> wish = Map.of("title", "Dentist", "start", "2026-11-03T17:00");
        // Nobody named means general, whatever the size of the family.
        for (String next : List.of("Ada", "Ben", "Cleo")) {
            JsonNode created = create(account, wish);
            assertThat(created.get("end").asString()).isEqualTo("2026-11-03T18:00");
            assertThat(created.get("weekday").asString()).isEqualTo("Tuesday");
            assertThat(created.get("participants")).isEmpty();
            assertThat(created.get("general").asBoolean()).isTrue();
            if (!next.equals("Cleo")) member(account, next);
        }

        JsonNode context = call(account, "get_context", Map.of());
        assertThat(context.get("timeZone").asString()).isEqualTo("Europe/Berlin");
        assertThat(context.get("familyMembers")).hasSize(2);
        assertThat(context.get("familyMembers").get(0).get("color").asString())
                .isNotEqualTo(context.get("familyMembers").get(1).get("color").asString());
    }

    @Test
    void changesOnlyTheGivenFieldsAndReturnsTheRestApiErrors() throws Exception {
        UUID account = UUID.randomUUID();
        member(account, "Ada");
        long id =
                create(
                                account,
                                Map.of(
                                        "title",
                                        "Dentist",
                                        "start",
                                        "2026-11-03T17:00",
                                        "location",
                                        "Town",
                                        "notes",
                                        "Card"))
                        .get("appointmentId")
                        .asLong();
        JsonNode updated =
                call(
                                account,
                                "update_appointment",
                                Map.of("appointmentId", id, "location", "", "title", "Checkup"))
                        .get("updated");
        assertThat(updated.has("location")).isFalse();
        assertThat(updated.get("notes").asString()).isEqualTo("Card");
        assertThat(updated.get("start").asString()).isEqualTo("2026-11-03T17:00");
        JsonNode longer =
                call(
                                account,
                                "update_appointment",
                                Map.of("appointmentId", id, "end", "2026-11-03T18:30"))
                        .get("updated");
        assertThat(longer.get("start").asString()).isEqualTo("2026-11-03T17:00");
        JsonNode moved =
                call(
                                account,
                                "update_appointment",
                                Map.of("appointmentId", id, "start", "2026-11-04T11:30"))
                        .get("updated");
        assertThat(moved.get("end").asString()).isEqualTo("2026-11-04T13:00");

        assertThat(fail(account, "update_appointment", Map.of("appointmentId", id, "title", " ")))
                .isEqualTo("title: 1 to 200 characters required");
        assertThat(
                        fail(
                                account,
                                "update_appointment",
                                Map.of("appointmentId", id, "start", "2027-03-28T02:30")))
                .contains("does not exist");
        assertThat(fail(account, "create_family_member", Map.of("name", "ada")))
                .isEqualTo("Member name already exists");
    }

    @Test
    void keepsAccountsApart() throws Exception {
        UUID account = UUID.randomUUID();
        long member = member(account, "Ada");
        long id =
                create(account, Map.of("title", "Private", "start", "2026-11-03T17:00"))
                        .get("appointmentId")
                        .asLong();
        UUID other = UUID.randomUUID();
        member(other, "Eve");
        assertThat(find(other, "2026-11-01", "2026-11-30")).isEmpty();
        assertThat(fail(other, "update_appointment", Map.of("appointmentId", id, "title", "Mine")))
                .contains("404");
        assertThat(
                        fail(
                                other,
                                "preview_delete_appointments",
                                Map.of("appointments", List.of(Map.of("appointmentId", id)))))
                .contains("404");
        assertThat(fail(other, "preview_remove_family_member", Map.of("memberId", member)))
                .isEqualTo("Member not found");
    }

    @Test
    void changesOneOccurrenceOrTheWholeSeries() throws Exception {
        UUID account = UUID.randomUUID();
        member(account, "Ada");
        long id = weekly(account).get("appointmentId").asLong();
        call(
                account,
                "update_appointment",
                Map.of(
                        "appointmentId",
                        id,
                        "occurrenceDate",
                        "2026-11-10",
                        "start",
                        "2026-11-11T09:00",
                        "end",
                        "2026-11-11T10:00"));
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("start").asString())
                .containsExactly(
                        "2026-11-03T17:00",
                        "2026-11-11T09:00",
                        "2026-11-17T17:00",
                        "2026-11-24T17:00");

        // A new title keeps the individually moved occurrence and the series start.
        Map<String, Object> rename =
                Map.of("appointmentId", id, "occurrenceDate", "2026-11-17", "title", "Dive");
        Map<String, Object> bound = preview(account, "preview_update_appointment_series", rename);
        assertThat(call(account, "preview_update_appointment_series", rename).toString())
                .doesNotContain("discarded");
        call(account, "update_appointment_series", bound);
        assertThat(find(account, "2026-11-01", "2026-11-10"))
                .extracting(item -> item.get("start").asString())
                .containsExactly("2026-11-03T17:00");

        // Moving the series discards it, and the preview says so.
        Map<String, Object> later =
                Map.of(
                        "appointmentId",
                        id,
                        "occurrenceDate",
                        "2026-11-17",
                        "start",
                        "2026-11-17T18:00",
                        "end",
                        "2026-11-17T19:00");
        assertThat(call(account, "preview_update_appointment_series", later).toString())
                .contains("will be discarded");
        Map<String, Object> boundLater =
                preview(account, "preview_update_appointment_series", later);
        call(account, "update_appointment_series", boundLater);
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("start").asString())
                .containsExactly(
                        "2026-11-03T18:00",
                        "2026-11-10T18:00",
                        "2026-11-17T18:00",
                        "2026-11-24T18:00");
        assertThat(fail(account, "update_appointment_series", boundLater))
                .isEqualTo("Appointment changed; reload and retry");
    }

    @Test
    void deletesWhatThePreviewShowedAndReportsChangedRecords() throws Exception {
        UUID account = UUID.randomUUID();
        member(account, "Ada");
        long series = weekly(account).get("appointmentId").asLong();
        long single =
                create(account, Map.of("title", "Dentist", "start", "2026-11-04T10:00"))
                        .get("appointmentId")
                        .asLong();
        assertThat(
                        fail(
                                account,
                                "preview_delete_appointments",
                                Map.of("appointments", List.of(Map.of("appointmentId", series)))))
                .contains("occurrenceDate");

        Map<String, Object> wish =
                Map.of(
                        "appointments",
                        List.of(
                                Map.of(
                                        "appointmentId",
                                        series,
                                        "occurrenceDate",
                                        "2026-11-10",
                                        "scope",
                                        "this"),
                                Map.of(
                                        "appointmentId",
                                        series,
                                        "occurrenceDate",
                                        "2026-11-17",
                                        "scope",
                                        "this"),
                                Map.of("appointmentId", single)));
        Map<String, Object> bound = preview(account, "preview_delete_appointments", wish);
        call(account, "update_appointment", Map.of("appointmentId", single, "notes", "meanwhile"));
        JsonNode result = call(account, "delete_appointments", bound);
        assertThat(result.get("deleted")).hasSize(2);
        assertThat(result.get("failed")).hasSize(1);
        assertThat(result.get("failed").get(0).get("appointmentId").asLong()).isEqualTo(single);
        assertThat(result.get("failed").get(0).get("title").asString()).isEqualTo("Dentist");
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("start").asString())
                .containsExactly("2026-11-03T17:00", "2026-11-04T10:00", "2026-11-24T17:00");

        Map<String, Object> everything =
                Map.of(
                        "appointments",
                        List.of(
                                Map.of(
                                        "appointmentId",
                                        series,
                                        "occurrenceDate",
                                        "2026-11-03",
                                        "scope",
                                        "all")));
        call(
                account,
                "delete_appointments",
                preview(account, "preview_delete_appointments", everything));
        assertThat(find(account, "2026-11-01", "2026-11-30")).hasSize(1);
    }

    @Test
    void renamesAMemberAndFiltersTheSearch() throws Exception {
        UUID account = UUID.randomUUID();
        long ada = member(account, "Ada");
        long ben = member(account, "Ben");
        JsonNode renamed =
                call(account, "update_family_member", Map.of("memberId", ben, "name", "Bea"))
                        .get("updated");
        assertThat(renamed.get("name").asString()).isEqualTo("Bea");
        create(
                account,
                Map.of(
                        "title",
                        "Dentist",
                        "start",
                        "2026-11-04T10:00",
                        "participantIds",
                        List.of(ada)));
        create(
                account,
                Map.of(
                        "title",
                        "Haircut",
                        "start",
                        "2026-11-05T10:00",
                        "participantIds",
                        List.of(ben)));

        Map<String, Object> range = Map.of("from", "2026-11-01", "to", "2026-11-30");
        Map<String, Object> byText = new java.util.HashMap<>(range);
        byText.put("text", "DENT");
        assertThat(call(account, "find_appointments", byText).get("appointments"))
                .extracting(item -> item.get("title").asString())
                .containsExactly("Dentist");
        Map<String, Object> byMember = new java.util.HashMap<>(range);
        byMember.put("memberId", ben);
        assertThat(call(account, "find_appointments", byMember).get("appointments"))
                .extracting(item -> item.get("title").asString())
                .containsExactly("Haircut");
    }

    @Test
    void removesAMemberOnlyWithTheShownImpact() throws Exception {
        UUID account = UUID.randomUUID();
        long ada = member(account, "Ada");
        List<Long> participants = List.of(ada);
        create(
                account,
                Map.of(
                        "title",
                        "Dentist",
                        "start",
                        "2026-11-04T10:00",
                        "participantIds",
                        participants));
        create(account, Map.of("title", "Chimney sweep", "start", "2026-11-06T10:00"));
        Map<String, Object> bound =
                preview(account, "preview_remove_family_member", Map.of("memberId", ada));
        create(
                account,
                Map.of(
                        "title",
                        "Haircut",
                        "start",
                        "2026-11-05T10:00",
                        "participantIds",
                        participants));
        assertThat(fail(account, "remove_family_member", bound)).contains("changed");
        assertThat(find(account, "2026-11-01", "2026-11-30")).hasSize(3);

        JsonNode removed =
                call(
                        account,
                        "remove_family_member",
                        preview(account, "preview_remove_family_member", Map.of("memberId", ada)));
        assertThat(removed.get("deletedAppointments").asInt()).isEqualTo(2);
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("title").asString())
                .containsExactly("Chimney sweep");
    }

    @Test
    void assignsAppointmentsAndMakesThemGeneral() throws Exception {
        UUID account = UUID.randomUUID();
        long ada = member(account, "Ada");
        long ben = member(account, "Ben");
        JsonNode created =
                create(
                        account,
                        Map.of(
                                "title",
                                "Chimney sweep",
                                "start",
                                "2026-11-03T10:00",
                                "location",
                                "Home",
                                "participantIds",
                                List.of()));
        assertThat(created.get("general").asBoolean()).isTrue();
        long id = created.get("appointmentId").asLong();
        assertThat(
                        call(
                                        account,
                                        "find_appointments",
                                        Map.of("from", "2026-11-03", "memberId", ben))
                                .get("appointments"))
                .isEmpty();

        JsonNode assigned =
                call(
                                account,
                                "update_appointment",
                                Map.of("appointmentId", id, "participantIds", List.of(ben)))
                        .get("updated");
        assertThat(assigned.get("general").asBoolean()).isFalse();
        assertThat(assigned.get("participants"))
                .extracting(person -> person.get("name").asString())
                .containsExactly("Ben");
        // Without the field the participants stay.
        JsonNode renamed =
                call(account, "update_appointment", Map.of("appointmentId", id, "title", "Sweep"))
                        .get("updated");
        assertThat(renamed.get("participants")).hasSize(1);
        assertThat(renamed.get("general").asBoolean()).isFalse();
        JsonNode general =
                call(
                                account,
                                "update_appointment",
                                Map.of("appointmentId", id, "participantIds", List.of()))
                        .get("updated");
        assertThat(general.get("general").asBoolean()).isTrue();
        assertThat(general.get("participants")).isEmpty();
        assertThat(general.get("title").asString()).isEqualTo("Sweep");
        assertThat(general.get("location").asString()).isEqualTo("Home");
        assertThat(general.get("start").asString()).isEqualTo("2026-11-03T10:00");

        JsonNode everyone =
                create(
                        account,
                        Map.of(
                                "title",
                                "Trip",
                                "start",
                                "2026-11-05",
                                "participantIds",
                                List.of(ada, ben)));
        assertThat(everyone.get("general").asBoolean()).isFalse();
        assertThat(everyone.get("participants")).hasSize(2);

        // An unknown id is an error and never a general appointment.
        assertThat(
                        fail(
                                account,
                                "create_appointment",
                                Map.of(
                                        "title",
                                        "Dentist",
                                        "start",
                                        "2026-11-06T09:00",
                                        "participantIds",
                                        List.of(999_999))))
                .contains("404");
        assertThat(find(account, "2026-11-06", "2026-11-06")).isEmpty();

        Map<String, Object> both =
                Map.of(
                        "appointments",
                        List.of(
                                Map.of("appointmentId", id),
                                Map.of("appointmentId", everyone.get("appointmentId").asLong())));
        JsonNode items = call(account, "preview_delete_appointments", both).get("items");
        assertThat(items.get(0).get("details").asString())
                .isEqualTo("Tue 3 Nov 2026, 10:00 · General");
        assertThat(items.get(1).get("details").asString()).doesNotContain("General");
        assertThat(find(account, "2026-11-01", "2026-11-30")).hasSize(2);
        JsonNode deleted =
                call(
                                account,
                                "delete_appointments",
                                preview(account, "preview_delete_appointments", both))
                        .get("deleted");
        assertThat(deleted)
                .extracting(item -> item.get("general").asBoolean())
                .containsExactly(true, false);
        assertThat(find(account, "2026-11-01", "2026-11-30")).isEmpty();
    }

    @Test
    void repeatsGeneralAppointmentsAndAssignsTheWholeSeries() throws Exception {
        UUID account = UUID.randomUUID();
        long ada = member(account, "Ada");
        JsonNode series = weekly(account);
        assertThat(series.get("general").asBoolean()).isTrue();
        long id = series.get("appointmentId").asLong();
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("general").asBoolean())
                .containsExactly(true, true, true, true);

        Map<String, Object> assign =
                Map.of(
                        "appointmentId",
                        id,
                        "occurrenceDate",
                        "2026-11-10",
                        "participantIds",
                        List.of(ada));
        assertThat(call(account, "preview_update_appointment_series", assign).toString())
                .contains(" · General · Every occurrence changes · New participants: Ada");
        call(
                account,
                "update_appointment_series",
                preview(account, "preview_update_appointment_series", assign));
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("general").asBoolean())
                .containsExactly(false, false, false, false);

        Map<String, Object> clear =
                Map.of(
                        "appointmentId",
                        id,
                        "occurrenceDate",
                        "2026-11-10",
                        "participantIds",
                        List.of());
        assertThat(call(account, "preview_update_appointment_series", clear).toString())
                .contains("New participants: General");
    }

    @Test
    void keepsTheSeriesApartFromOneGeneralOccurrence() throws Exception {
        UUID account = UUID.randomUUID();
        long ada = member(account, "Ada");
        long id =
                create(
                                account,
                                Map.of(
                                        "title",
                                        "Swim",
                                        "start",
                                        "2026-11-03T17:00",
                                        "recurrence",
                                        WEEKLY,
                                        "participantIds",
                                        List.of(ada)))
                        .get("appointmentId")
                        .asLong();
        Map<String, Object> occurrence =
                Map.of("appointmentId", id, "occurrenceDate", "2026-11-10");
        Map<String, Object> change = new java.util.HashMap<>(occurrence);
        change.put("participantIds", List.of());
        call(account, "update_appointment", change);

        // A new title of the series leaves its participants alone.
        Map<String, Object> rename = new java.util.HashMap<>(occurrence);
        rename.put("title", "Dive");
        assertThat(call(account, "preview_update_appointment_series", rename).toString())
                .doesNotContain("General", "New participants");
        call(
                account,
                "update_appointment_series",
                preview(account, "preview_update_appointment_series", rename));
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("general").asBoolean())
                .containsExactly(false, true, false, false);

        // Deleting everything is about Ada's series, deleting this one about a general occurrence.
        for (String scope : List.of("all", "this")) {
            Map<String, Object> target = new java.util.HashMap<>(occurrence);
            target.put("scope", scope);
            assertThat(
                            call(
                                            account,
                                            "preview_delete_appointments",
                                            Map.of("appointments", List.of(target)))
                                    .toString()
                                    .contains("General"))
                    .isEqualTo(scope.equals("this"));
        }

        // Asked for explicitly, the series becomes general through this occurrence too.
        assertThat(call(account, "preview_update_appointment_series", change).toString())
                .contains("New participants: General");
        call(
                account,
                "update_appointment_series",
                preview(account, "preview_update_appointment_series", change));
        assertThat(find(account, "2026-11-01", "2026-11-30"))
                .extracting(item -> item.get("general").asBoolean())
                .containsExactly(true, true, true, true);
    }

    @Test
    void changesTheColorOfGeneralAppointments() throws Exception {
        UUID account = UUID.randomUUID();
        assertThat(call(account, "get_context", Map.of()).get("generalColor").asString())
                .isEqualTo("graphite");
        assertThat(
                        call(account, "set_general_color", Map.of("color", "teal"))
                                .get("generalColor")
                                .asString())
                .isEqualTo("teal");
        assertThat(fail(account, "set_general_color", Map.of("color", "pink"))).contains("color");
        assertThat(fail(account, "set_general_color", Map.of())).contains("color");
        assertThat(call(account, "get_context", Map.of()).get("generalColor").asString())
                .isEqualTo("teal");
        assertThat(call(UUID.randomUUID(), "get_context", Map.of()).get("generalColor").asString())
                .isEqualTo("graphite");
        assertThat(
                        fail(
                                account,
                                "create_family_member",
                                Map.of("name", "Ada", "color", "graphite")))
                .contains("color");
    }

    @Test
    void tellsTheAssistantWhenAnAppointmentIsGeneral() throws Exception {
        JsonNode tools = rpc(UUID.randomUUID(), "tools/list", Map.of()).get("result").get("tools");
        Map<String, JsonNode> byName = new java.util.HashMap<>();
        tools.forEach(tool -> byName.put(tool.get("name").asString(), tool));
        assertThat(participantHint(byName.get("create_appointment")))
                .contains("names nobody, leave this out and do not ask", "ask who is meant");
        for (String name : List.of("update_appointment", "update_appointment_series"))
            assertThat(participantHint(byName.get(name)))
                    .contains("An empty list removes everybody", "leave this out unless");
        assertThat(byName.get("create_appointment").get("description").asString())
                .contains("general appointment", "every member");
        assertThat(byName.get("set_general_color").toString())
                .contains("\"homebuddy/confirmation\":\"none\"");
    }

    private static String participantHint(JsonNode tool) {
        return tool.get("inputSchema")
                .get("properties")
                .get("participantIds")
                .get("description")
                .asString();
    }
}
