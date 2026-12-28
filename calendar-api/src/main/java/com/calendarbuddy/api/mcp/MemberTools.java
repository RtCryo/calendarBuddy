package com.calendarbuddy.api.mcp;

import com.calendarbuddy.api.account.AccountPrincipal;
import com.calendarbuddy.api.member.FamilyMemberService;
import com.calendarbuddy.api.member.MemberRequest;
import com.calendarbuddy.api.member.MemberResponse;
import com.calendarbuddy.api.member.RemovalImpact;
import com.calendarbuddy.api.metrics.CalendarMetrics;
import com.calendarbuddy.api.metrics.CalendarMetrics.Operation;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

@Component
class MemberTools {
    static final List<String> COLORS =
            List.of("indigo", "teal", "coral", "rose", "amber", "sky", "violet", "slate");

    private final FamilyMemberService members;
    private final CalendarMetrics metrics;
    private final TransactionTemplate transactions;

    MemberTools(
            FamilyMemberService members,
            CalendarMetrics metrics,
            TransactionTemplate transactions) {
        this.members = members;
        this.metrics = metrics;
        this.transactions = transactions;
    }

    Map<String, Object> create(AccountPrincipal account, ToolArguments arguments) {
        return metrics.member(
                Operation.CREATE,
                () -> {
                    String color =
                            arguments.filled("color")
                                    ? arguments.text("color")
                                    : unusedColor(account);
                    MemberResponse saved =
                            members.create(
                                    account.id(), new MemberRequest(arguments.text("name"), color));
                    return Map.of("created", describe(saved));
                });
    }

    Map<String, Object> update(AccountPrincipal account, ToolArguments arguments) {
        return metrics.member(
                Operation.UPDATE,
                () ->
                        transactions.execute(
                                status -> {
                                    long id = arguments.number("memberId");
                                    MemberResponse current = members.get(account.id(), id);
                                    MemberRequest request =
                                            new MemberRequest(
                                                    arguments.has("name")
                                                            ? arguments.text("name")
                                                            : current.name(),
                                                    arguments.has("color")
                                                            ? arguments.text("color")
                                                            : current.color());
                                    return Map.of(
                                            "updated",
                                            describe(members.update(account.id(), id, request)));
                                }));
    }

    Map<String, Object> previewRemove(AccountPrincipal account, ToolArguments arguments) {
        long id = arguments.number("memberId");
        MemberResponse member = members.get(account.id(), id);
        RemovalImpact impact = members.impact(account.id(), id);
        String details =
                "Appointments deleted: %d · appointments that lose this participant: %d"
                        .formatted(impact.deleteCount(), impact.unlinkCount());
        return Map.of(
                "title", "Remove family member",
                "items", List.of(Map.of("text", member.name(), "details", details)),
                "arguments",
                        Map.of(
                                "memberId", id,
                                "deleteCount", impact.deleteCount(),
                                "unlinkCount", impact.unlinkCount()));
    }

    /** Removes only what the preview showed: otherwise the transaction is rolled back. */
    Map<String, Object> remove(AccountPrincipal account, ToolArguments arguments) {
        return metrics.member(
                Operation.DELETE,
                () ->
                        transactions.execute(
                                status -> {
                                    long id = arguments.number("memberId");
                                    RemovalImpact expected =
                                            new RemovalImpact(
                                                    arguments.number("deleteCount"),
                                                    arguments.number("unlinkCount"));
                                    RemovalImpact actual = members.remove(account.id(), id);
                                    if (!actual.equals(expected))
                                        throw new ResponseStatusException(
                                                HttpStatus.CONFLICT,
                                                "The member's appointments changed; ask again");
                                    return Map.of(
                                            "removed", true,
                                            "deletedAppointments", actual.deleteCount(),
                                            "unlinkedAppointments", actual.unlinkCount());
                                }));
    }

    private String unusedColor(AccountPrincipal account) {
        Set<String> used =
                members.list(account.id()).stream()
                        .map(MemberResponse::color)
                        .collect(Collectors.toSet());
        return COLORS.stream()
                .filter(color -> !used.contains(color))
                .findFirst()
                .orElse(COLORS.getFirst());
    }

    private static Map<String, Object> describe(MemberResponse member) {
        return Map.of("memberId", member.id(), "name", member.name(), "color", member.color());
    }
}
