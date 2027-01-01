package com.calendarbuddy.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.UUID;
import liquibase.Contexts;
import liquibase.Liquibase;
import liquibase.database.DatabaseFactory;
import liquibase.database.jvm.JdbcConnection;
import liquibase.integration.spring.SpringResourceAccessor;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

/** HTTP-level tests of the settings an account stores. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(AppointmentApiTest.TokenConfig.class)
@Testcontainers
class AccountSettingsApiTest {
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:18-alpine");

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    private static final String PLACE = "/api/account/weather-place";
    private static final String COLORS = "/api/account/day-colors";
    private static final String DEFAULT_COLORS =
            "\"dayColors\":{\"past\":\"gray\",\"today\":\"indigo\",\"coming\":\"white\",\"selected\":\"indigo\"}";

    @Value("${local.server.port}")
    int port;

    private final HttpClient http = HttpClient.newHttpClient();

    private HttpResponse<String> call(String method, String path, UUID account, String json)
            throws Exception {
        HttpRequest.Builder request =
                HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                        .header("Content-Type", "application/json")
                        .method(
                                method,
                                json == null
                                        ? HttpRequest.BodyPublishers.noBody()
                                        : HttpRequest.BodyPublishers.ofString(json));
        if (account != null) request.header("Authorization", "Bearer " + account);
        return http.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    private String account(UUID id) throws Exception {
        return call("GET", "/api/account", id, null).body();
    }

    private static String place(String name, String latitude, String longitude) {
        return "{\"name\":\"%s\",\"latitude\":%s,\"longitude\":%s}"
                .formatted(name, latitude, longitude);
    }

    private static String colors(String past, String today, String coming, String selected) {
        return "{\"past\":\"%s\",\"today\":\"%s\",\"coming\":\"%s\",\"selected\":\"%s\"}"
                .formatted(past, today, coming, selected);
    }

    @Test
    void rejectsSettingsWithoutAToken() throws Exception {
        assertThat(call("PUT", PLACE, null, place("Berlin", "1", "1")).statusCode()).isEqualTo(401);
        assertThat(call("DELETE", PLACE, null, null).statusCode()).isEqualTo(401);
        assertThat(call("PUT", COLORS, null, colors("gray", "teal", "white", "teal")).statusCode())
                .isEqualTo(401);
        assertThat(call("DELETE", COLORS, null, null).statusCode()).isEqualTo(401);
    }

    @Test
    void storesTheWeatherPlaceTrimmedAndRoundedAndClearsIt() throws Exception {
        UUID family = UUID.randomUUID();
        assertThat(account(family)).contains("\"weatherPlace\":null");
        assertThat(
                        call("PUT", PLACE, family, place("  Berlin  ", "52.52437", "13.41053"))
                                .statusCode())
                .isEqualTo(200);
        assertThat(account(family))
                .contains(
                        "\"weatherPlace\":{\"name\":\"Berlin\",\"latitude\":52.52,\"longitude\":13.41}");
        assertThat(account(UUID.randomUUID())).contains("\"weatherPlace\":null");
        assertThat(call("DELETE", PLACE, family, null).statusCode()).isEqualTo(200);
        assertThat(account(family)).contains("\"weatherPlace\":null");
    }

    @Test
    void rejectsAnInvalidPlaceWithFieldErrorsAndKeepsTheStoredOne() throws Exception {
        UUID family = UUID.randomUUID();
        call("PUT", PLACE, family, place("Berlin", "52.5", "13.4"));
        record Case(String body, String field) {}
        for (Case invalid :
                new Case[] {
                    new Case(place("Berlin", "91", "13.4"), "latitude"),
                    new Case(place("Berlin", "-90.01", "13.4"), "latitude"),
                    new Case(place("Berlin", "52.5", "181"), "longitude"),
                    new Case(place("Berlin", "52.5", "null"), "longitude"),
                    new Case(place("   ", "52.5", "13.4"), "name"),
                    new Case(place("x".repeat(201), "52.5", "13.4"), "name")
                }) {
            HttpResponse<String> reply = call("PUT", PLACE, family, invalid.body());
            assertThat(reply.statusCode()).as(invalid.body()).isEqualTo(400);
            assertThat(reply.body()).contains("\"fieldErrors\":{\"" + invalid.field() + "\"");
        }
        assertThat(account(family)).contains("\"name\":\"Berlin\",\"latitude\":52.5");
        assertThat(call("PUT", PLACE, family, place("x".repeat(200), "90", "-180")).statusCode())
                .isEqualTo(200);
    }

    @Test
    void storesDayColorsPerAccountAndRestoresTheDefaults() throws Exception {
        UUID family = UUID.randomUUID();
        UUID other = UUID.randomUUID();
        assertThat(account(family)).contains(DEFAULT_COLORS);
        assertThat(
                        call("PUT", COLORS, family, colors("white", "teal", "coral", "rose"))
                                .statusCode())
                .isEqualTo(200);
        assertThat(account(family))
                .contains(
                        "\"dayColors\":{\"past\":\"white\",\"today\":\"teal\",\"coming\":\"coral\",\"selected\":\"rose\"}");
        assertThat(account(other)).contains(DEFAULT_COLORS);
        assertThat(call("DELETE", COLORS, family, null).statusCode()).isEqualTo(200);
        assertThat(account(family)).contains(DEFAULT_COLORS);
    }

    @Test
    void storesTheDayPanelPauseAndRejectsValuesOutOfRange() throws Exception {
        String path = "/api/account/day-panel";
        UUID family = UUID.randomUUID();
        assertThat(call("PUT", path, null, "{\"seconds\":30}").statusCode()).isEqualTo(401);
        assertThat(account(family)).contains("\"dayPanelSeconds\":60");
        assertThat(call("PUT", path, family, "{\"seconds\":0}").statusCode()).isEqualTo(200);
        assertThat(account(family)).contains("\"dayPanelSeconds\":0");
        assertThat(call("PUT", path, family, "{\"seconds\":120}").statusCode()).isEqualTo(200);
        for (String body :
                new String[] {"{}", "{\"seconds\":5}", "{\"seconds\":-1}", "{\"seconds\":3601}"}) {
            HttpResponse<String> reply = call("PUT", path, family, body);
            assertThat(reply.statusCode()).as(body).isEqualTo(400);
            assertThat(reply.body()).contains("\"seconds\":");
        }
        assertThat(account(family)).contains("\"dayPanelSeconds\":120");
        assertThat(account(UUID.randomUUID())).contains("\"dayPanelSeconds\":60");
    }

    @Test
    void storesTheColorOfGeneralAppointmentsPerAccount() throws Exception {
        String path = "/api/account/general-color";
        UUID family = UUID.randomUUID();
        assertThat(call("PUT", path, null, "{\"color\":\"teal\"}").statusCode()).isEqualTo(401);
        assertThat(account(family)).contains("\"generalColor\":\"graphite\"");
        for (String color :
                new String[] {
                    "graphite", "indigo", "coral", "rose", "amber", "sky", "violet", "slate", "teal"
                }) {
            HttpResponse<String> reply = call("PUT", path, family, "{\"color\":\"" + color + "\"}");
            assertThat(reply.statusCode()).as(color).isEqualTo(200);
            assertThat(reply.body()).contains("\"generalColor\":\"" + color + "\"");
        }
        for (String body : new String[] {"{}", "{\"color\":\"pink\"}", "{\"color\":\"white\"}"}) {
            HttpResponse<String> reply = call("PUT", path, family, body);
            assertThat(reply.statusCode()).as(body).isEqualTo(400);
            assertThat(reply.body()).contains("\"fieldErrors\":{\"color\":");
        }
        assertThat(account(family)).contains("\"generalColor\":\"teal\"");
        assertThat(account(UUID.randomUUID())).contains("\"generalColor\":\"graphite\"");
    }

    @Test
    void storesTheLanguagePerAccountAndRejectsOthers() throws Exception {
        String path = "/api/account/language";
        UUID family = UUID.randomUUID();
        UUID other = UUID.randomUUID();
        assertThat(call("PUT", path, null, "{\"language\":\"de\"}").statusCode()).isEqualTo(401);
        assertThat(account(family)).contains("\"language\":\"en\"");
        assertThat(account(other)).contains("\"language\":\"en\"");
        for (String language : new String[] {"en", "de"}) {
            HttpResponse<String> reply =
                    call("PUT", path, family, "{\"language\":\"" + language + "\"}");
            assertThat(reply.statusCode()).as(language).isEqualTo(200);
            assertThat(reply.body()).contains("\"language\":\"" + language + "\"");
        }
        for (String body :
                new String[] {
                    "{}", "{\"language\":null}", "{\"language\":\"fr\"}", "{\"language\":\"DE\"}"
                }) {
            HttpResponse<String> reply = call("PUT", path, family, body);
            assertThat(reply.statusCode()).as(body).isEqualTo(400);
            assertThat(reply.body()).contains("\"fieldErrors\":{\"language\":");
        }
        assertThat(account(family)).contains("\"language\":\"de\"");
        assertThat(account(other)).contains("\"language\":\"en\"");
    }

    /** In a database of its own, so that the running application keeps its column. */
    @Test
    void addsAndRollsBackTheLanguageColumn() throws Exception {
        try (Connection admin = connect(postgres.getDatabaseName());
                Statement statement = admin.createStatement()) {
            statement.execute("CREATE DATABASE migration");
        }
        try (Connection connection = connect("migration")) {
            Liquibase liquibase =
                    new Liquibase(
                            "classpath:/db/changelog/db.changelog-master.xml",
                            new SpringResourceAccessor(new DefaultResourceLoader()),
                            DatabaseFactory.getInstance()
                                    .findCorrectDatabaseImplementation(
                                            new JdbcConnection(connection)));
            liquibase.update(new Contexts());
            assertThat(query(connection, LANGUAGE_COLUMN)).isEqualTo("YES");
            int newer =
                    Integer.parseInt(
                            query(
                                    connection,
                                    "SELECT count(*) FROM databasechangelog WHERE orderexecuted >="
                                            + " (SELECT orderexecuted FROM databasechangelog"
                                            + " WHERE id = '009-add-language')"));
            liquibase.rollback(newer, "");
            assertThat(query(connection, LANGUAGE_COLUMN)).isNull();
            liquibase.update(new Contexts());
            assertThat(query(connection, LANGUAGE_COLUMN)).isEqualTo("YES");
        }
    }

    private static final String LANGUAGE_COLUMN =
            "SELECT is_nullable FROM information_schema.columns"
                    + " WHERE table_name = 'accounts' AND column_name = 'language'";

    private static Connection connect(String database) throws SQLException {
        String url =
                "jdbc:postgresql://%s:%d/%s"
                        .formatted(postgres.getHost(), postgres.getMappedPort(5432), database);
        return DriverManager.getConnection(url, postgres.getUsername(), postgres.getPassword());
    }

    /** The first value of the answer, or null when it is empty. */
    private static String query(Connection connection, String sql) throws SQLException {
        try (Statement statement = connection.createStatement();
                ResultSet rows = statement.executeQuery(sql)) {
            return rows.next() ? rows.getString(1) : null;
        }
    }

    @Test
    void keepsGraphiteForGeneralAppointments() throws Exception {
        UUID family = UUID.randomUUID();
        assertThat(
                        call(
                                        "POST",
                                        "/api/family-members",
                                        family,
                                        "{\"name\":\"Anna\",\"color\":\"graphite\"}")
                                .statusCode())
                .isEqualTo(400);
        for (String body :
                new String[] {
                    colors("graphite", "teal", "white", "teal"),
                    colors("gray", "graphite", "white", "teal"),
                    colors("gray", "teal", "graphite", "teal"),
                    colors("gray", "teal", "white", "graphite")
                })
            assertThat(call("PUT", COLORS, family, body).statusCode()).as(body).isEqualTo(400);
        assertThat(account(family)).contains(DEFAULT_COLORS);
    }

    @Test
    void rejectsUnknownMissingAndSharedDayColorsAndKeepsTheStoredOnes() throws Exception {
        UUID family = UUID.randomUUID();
        call("PUT", COLORS, family, colors("gray", "teal", "white", "teal"));
        record Case(String body, String field) {}
        for (Case invalid :
                new Case[] {
                    new Case(colors("teal", "teal", "white", "indigo"), "today"),
                    new Case(colors("gray", "teal", "gray", "indigo"), "coming"),
                    new Case(colors("gray", "teal", "teal", "indigo"), "coming"),
                    new Case(colors("pink", "teal", "white", "indigo"), "past"),
                    new Case(colors("gray", "white", "coral", "indigo"), "today"),
                    new Case(colors("gray", "teal", "white", "gray"), "selected"),
                    new Case(
                            "{\"past\":\"gray\",\"today\":\"teal\",\"coming\":\"white\"}",
                            "selected")
                }) {
            HttpResponse<String> reply = call("PUT", COLORS, family, invalid.body());
            assertThat(reply.statusCode()).as(invalid.body()).isEqualTo(400);
            assertThat(reply.body()).contains("\"" + invalid.field() + "\":");
        }
        assertThat(account(family)).contains("\"today\":\"teal\",\"coming\":\"white\"");
    }
}
