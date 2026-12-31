package com.calendarbuddy.api.mcp;

import com.calendarbuddy.api.account.AccountPrincipal;
import com.calendarbuddy.api.account.AccountSettingsService;
import com.calendarbuddy.api.member.FamilyMemberService;
import io.modelcontextprotocol.server.McpStatelessServerFeatures.SyncToolSpecification;
import io.modelcontextprotocol.spec.McpSchema.CallToolResult;
import io.modelcontextprotocol.spec.McpSchema.Tool;
import io.modelcontextprotocol.spec.McpSchema.ToolAnnotations;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.BiFunction;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

/**
 * The tools voiceBuddy offers to its assistant (root capability homebuddy-voice). Every tool acts
 * for the account of the request's token. Parameter schemas are written by hand so that each
 * rejects unknown properties, and every changing tool declares whether it needs confirmation.
 */
@Configuration
class CalendarTools {
    private static final Logger log = LoggerFactory.getLogger(CalendarTools.class);
    private static final String CONFIRMATION = "homebuddy/confirmation";
    private static final String CONFIRMATION_KIND = "homebuddy/confirmation-kind";

    /** Runs at once. */
    private static final Map<String, Object> NONE = Map.of(CONFIRMATION, "none");

    private enum Kind {
        READ,
        CHANGE,
        DELETE
    }

    /** Runs only after a press. Without a kind, a preview means a critical action. */
    private static Map<String, Object> critical(String preview) {
        return Map.of(CONFIRMATION, preview);
    }

    /** Also runs after a spoken yes or without an objection: only for tools that just add data. */
    private static Map<String, Object> review(String preview) {
        return Map.of(CONFIRMATION, preview, CONFIRMATION_KIND, "review");
    }

    CalendarTools() {
        // The MCP SDK words its schema errors in the JVM's locale; voiceBuddy expects English.
        Locale.setDefault(Locale.ENGLISH);
    }

    @Bean
    List<SyncToolSpecification> calendarToolSpecifications(
            AppointmentTools appointments,
            MemberTools members,
            FamilyMemberService family,
            AccountSettingsService settings,
            JsonMapper json) {
        Map<String, Object> text = Map.of("type", "string");
        Map<String, Object> flag = Map.of("type", "boolean");
        Map<String, Object> id = Map.of("type", "integer");
        Map<String, Object> date = described("string", "A date as YYYY-MM-DD");
        Map<String, Object> start =
                described(
                        "string",
                        "Local time as YYYY-MM-DDTHH:mm, or a date as YYYY-MM-DD for all day");
        String who =
                "Family member ids. For the whole family, pass the id of every member. When the user means a person"
                        + " who matches no member, ask who is meant.";
        Map<String, Object> newIds =
                Map.of(
                        "type",
                        "array",
                        "items",
                        id,
                        "description",
                        who
                                + " When the user names nobody, leave this out and do not ask who takes part: the"
                                + " appointment is then general. A member selected on the page does not count as named.");
        Map<String, Object> changedIds =
                Map.of(
                        "type",
                        "array",
                        "items",
                        id,
                        "description",
                        who
                                + " Replaces all participants. An empty list removes everybody and makes the appointment"
                                + " general; leave this out unless the user wants to change who takes part.");
        Map<String, Object> color = Map.of("type", "string", "enum", MemberTools.COLORS);
        List<String> generalColors = new ArrayList<>(List.of(AccountSettingsService.GRAPHITE));
        generalColors.addAll(MemberTools.COLORS);
        Map<String, Object> recurrence =
                object(
                        properties(
                                "frequency",
                                        Map.of(
                                                "type",
                                                "string",
                                                "enum",
                                                List.of(
                                                        "DAILY", "WEEKLY", "MONTHLY", "YEARLY",
                                                        "")),
                                "interval", Map.of("type", "integer", "minimum", 1, "maximum", 99),
                                "weekdays",
                                        Map.of(
                                                "type",
                                                "array",
                                                "items",
                                                Map.of(
                                                        "type",
                                                        "string",
                                                        "enum",
                                                        List.of(
                                                                "MONDAY",
                                                                "TUESDAY",
                                                                "WEDNESDAY",
                                                                "THURSDAY",
                                                                "FRIDAY",
                                                                "SATURDAY",
                                                                "SUNDAY"))),
                                "until",
                                        described(
                                                "string",
                                                "Last date as YYYY-MM-DD; empty for no end date"),
                                "count",
                                        Map.of(
                                                "type",
                                                "integer",
                                                "minimum",
                                                0,
                                                "description",
                                                "Number of occurrences; 0 for no limit")),
                        List.of(),
                        "Repeat rule; only the given parts change. An empty object stops repeating.");

        Map<String, Object> fields =
                properties(
                        "title",
                        text,
                        "allDay",
                        flag,
                        "start",
                        start,
                        "end",
                        start,
                        "location",
                        text,
                        "notes",
                        text,
                        "participantIds",
                        newIds,
                        "recurrence",
                        recurrence);
        Map<String, Object> change =
                new LinkedHashMap<>(
                        properties(
                                "appointmentId",
                                id,
                                "occurrenceDate",
                                described(
                                        "string",
                                        "Required for a repeating appointment: its occurrenceDate from find_appointments")));
        change.putAll(fields);
        change.put("participantIds", changedIds);
        Map<String, Object> boundChange = new LinkedHashMap<>(change);
        boundChange.put("version", id);
        Map<String, Object> target =
                properties(
                        "appointmentId",
                        id,
                        "occurrenceDate",
                        date,
                        "scope",
                        Map.of(
                                "type",
                                "string",
                                "enum",
                                List.of("this", "all"),
                                "description",
                                "Required for a repeating appointment: this occurrence or all"));
        Map<String, Object> boundTarget = new LinkedHashMap<>(target);
        boundTarget.put("version", id);
        Map<String, Object> targets =
                properties(
                        "appointments",
                        Map.of(
                                "type",
                                "array",
                                "minItems",
                                1,
                                "maxItems",
                                20,
                                "items",
                                object(target, List.of("appointmentId"), null)));
        Map<String, Object> boundTargets =
                properties(
                        "appointments",
                        Map.of(
                                "type",
                                "array",
                                "minItems",
                                1,
                                "maxItems",
                                20,
                                "items",
                                object(boundTarget, List.of("appointmentId", "version"), null)));

        String moveHint =
                " Only given fields change; an empty value clears one. To move, pass only start: the length stays."
                        + " Pass end only to change how long it lasts.";
        List<SyncToolSpecification> tools = new ArrayList<>();
        tools.add(
                tool(
                        json,
                        "get_context",
                        "The current date and time, the time zone, the family members, and the color of general appointments.",
                        Kind.READ,
                        null,
                        object(Map.of(), List.of(), null),
                        (account, arguments) -> context(account, family, settings)));
        tools.add(
                tool(
                        json,
                        "find_appointments",
                        "Find appointments between two dates (inclusive, at most 100 days), optionally by text or family member."
                                + " Without to, only the day from is searched. To find an appointment named without a date,"
                                + " search from today with to 99 days later. General appointments, which have no participants,"
                                + " are found only without memberId.",
                        Kind.READ,
                        null,
                        object(
                                properties("from", date, "to", date, "text", text, "memberId", id),
                                List.of("from"),
                                null),
                        appointments::find));
        tools.add(
                tool(
                        json,
                        "create_appointment",
                        "Create an appointment. Without end it lasts one hour. Without participants it is a general appointment,"
                                + " which belongs to the family as a whole, such as a delivery; one for the whole family has every"
                                + " member as participant instead.",
                        Kind.CHANGE,
                        review("preview_create_appointment"),
                        object(fields, List.of("title", "start"), null),
                        appointments::create));
        tools.add(
                tool(
                        json,
                        "preview_create_appointment",
                        "Describe a new appointment as it would be stored.",
                        Kind.READ,
                        null,
                        object(fields, List.of("title", "start"), null),
                        appointments::previewCreate));
        tools.add(
                tool(
                        json,
                        "update_appointment",
                        "Change one appointment, or one occurrence of a repeating one." + moveHint,
                        Kind.CHANGE,
                        NONE,
                        object(change, List.of("appointmentId"), null),
                        appointments::update));
        tools.add(
                tool(
                        json,
                        "update_appointment_series",
                        "Change all occurrences of a repeating appointment, described through one of them."
                                + moveHint,
                        Kind.CHANGE,
                        critical("preview_update_appointment_series"),
                        object(boundChange, List.of("appointmentId", "version"), null),
                        appointments::updateSeries));
        tools.add(
                tool(
                        json,
                        "preview_update_appointment_series",
                        "Describe a change of a whole series.",
                        Kind.READ,
                        null,
                        object(change, List.of("appointmentId"), null),
                        appointments::previewSeries));
        tools.add(
                tool(
                        json,
                        "delete_appointments",
                        "Delete appointments. Pass all of them in one call.",
                        Kind.DELETE,
                        critical("preview_delete_appointments"),
                        object(boundTargets, List.of("appointments"), null),
                        appointments::delete));
        tools.add(
                tool(
                        json,
                        "preview_delete_appointments",
                        "Describe what deleting would remove.",
                        Kind.READ,
                        null,
                        object(targets, List.of("appointments"), null),
                        appointments::previewDelete));
        tools.add(
                tool(
                        json,
                        "create_family_member",
                        "Add a family member. Without color, a free one is used.",
                        Kind.CHANGE,
                        NONE,
                        object(properties("name", text, "color", color), List.of("name"), null),
                        members::create));
        tools.add(
                tool(
                        json,
                        "update_family_member",
                        "Rename a family member or change the color.",
                        Kind.CHANGE,
                        NONE,
                        object(
                                properties("memberId", id, "name", text, "color", color),
                                List.of("memberId"),
                                null),
                        members::update));
        tools.add(
                tool(
                        json,
                        "remove_family_member",
                        "Remove a family member. Appointments only of this member are deleted with it.",
                        Kind.DELETE,
                        critical("preview_remove_family_member"),
                        object(
                                properties("memberId", id, "deleteCount", id, "unlinkCount", id),
                                List.of("memberId", "deleteCount", "unlinkCount"),
                                null),
                        members::remove));
        tools.add(
                tool(
                        json,
                        "preview_remove_family_member",
                        "Describe what removing a family member would delete.",
                        Kind.READ,
                        null,
                        object(properties("memberId", id), List.of("memberId"), null),
                        members::previewRemove));
        tools.add(
                tool(
                        json,
                        "set_general_color",
                        "Change the color that all general appointments, those without participants, share.",
                        Kind.CHANGE,
                        NONE,
                        object(
                                properties(
                                        "color", Map.of("type", "string", "enum", generalColors)),
                                List.of("color"),
                                null),
                        (account, arguments) ->
                                Map.of(
                                        "generalColor",
                                        AccountSettingsService.generalColor(
                                                settings.setGeneralColor(
                                                        account.id(), arguments.text("color"))))));
        return tools;
    }

    private static Map<String, Object> context(
            AccountPrincipal account, FamilyMemberService family, AccountSettingsService settings) {
        ZonedDateTime now = ZonedDateTime.now(ZoneId.of(account.timeZone()));
        return Map.of(
                "now", DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm").format(now),
                "weekday", now.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH),
                "timeZone", account.timeZone(),
                "generalColor", AccountSettingsService.generalColor(settings.find(account.id())),
                "familyMembers",
                        family.list(account.id()).stream()
                                .map(
                                        member ->
                                                Map.of(
                                                        "memberId",
                                                        member.id(),
                                                        "name",
                                                        member.name(),
                                                        "color",
                                                        member.color()))
                                .toList());
    }

    /** The message the REST API would return. */
    static String reason(ResponseStatusException error) {
        return error.getReason() == null ? error.getStatusCode().toString() : error.getReason();
    }

    private static SyncToolSpecification tool(
            JsonMapper json,
            String name,
            String description,
            Kind kind,
            Map<String, Object> confirmation,
            Map<String, Object> schema,
            BiFunction<AccountPrincipal, ToolArguments, Map<String, Object>> handler) {
        var builder =
                Tool.builder()
                        .name(name)
                        .description(description)
                        .inputSchema(schema)
                        .annotations(
                                ToolAnnotations.builder()
                                        .readOnlyHint(kind == Kind.READ)
                                        .destructiveHint(kind == Kind.DELETE)
                                        .build());
        if (confirmation != null) builder.meta(confirmation);
        return SyncToolSpecification.builder()
                .tool(builder.build())
                .callHandler(
                        (context, request) -> {
                            var account =
                                    (AccountPrincipal)
                                            SecurityContextHolder.getContext()
                                                    .getAuthentication()
                                                    .getPrincipal();
                            var arguments =
                                    new ToolArguments(
                                            request.arguments() == null
                                                    ? Map.of()
                                                    : request.arguments());
                            try {
                                Map<String, Object> result = handler.apply(account, arguments);
                                return CallToolResult.builder()
                                        .structuredContent(result)
                                        .addTextContent(json.writeValueAsString(result))
                                        .build();
                            } catch (ResponseStatusException error) {
                                return failure(reason(error));
                            } catch (RuntimeException error) {
                                // Neither the message nor the arguments are logged: they hold
                                // content.
                                log.error(
                                        "Tool {} failed with {}", name, error.getClass().getName());
                                return failure("Something went wrong.");
                            }
                        })
                .build();
    }

    private static CallToolResult failure(String message) {
        return CallToolResult.builder().addTextContent(message).isError(true).build();
    }

    private static Map<String, Object> described(String type, String description) {
        return Map.of("type", type, "description", description);
    }

    private static Map<String, Object> properties(Object... pairs) {
        Map<String, Object> result = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) result.put((String) pairs[i], pairs[i + 1]);
        return result;
    }

    private static Map<String, Object> object(
            Map<String, Object> properties, List<String> required, String description) {
        Map<String, Object> result =
                properties(
                        "type",
                        "object",
                        "properties",
                        properties,
                        "required",
                        required,
                        "additionalProperties",
                        false);
        if (description != null) result.put("description", description);
        return result;
    }
}
