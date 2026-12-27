package com.calendarbuddy.api.mcp;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** Arguments of one tool call. The MCP SDK has already checked them against the tool's schema. */
record ToolArguments(Map<String, Object> values) {
    boolean has(String name) {
        return values.get(name) != null;
    }

    /** Present and not the empty value that clears a field. */
    boolean filled(String name) {
        return values.get(name) instanceof String text ? !text.isBlank() : has(name);
    }

    String text(String name) {
        Object value = values.get(name);
        return value == null ? null : value.toString();
    }

    boolean flag(String name) {
        return Boolean.TRUE.equals(values.get(name));
    }

    long number(String name) {
        if (values.get(name) instanceof Number number) return number.longValue();
        throw LocalTimes.bad(name + ": required");
    }

    Long id(String name) {
        return has(name) ? Long.valueOf(number(name)) : null;
    }

    Set<Long> ids(String name) {
        return ((List<?>) values.get(name))
                .stream().map(value -> ((Number) value).longValue()).collect(Collectors.toSet());
    }

    List<String> strings(String name) {
        return ((List<?>) values.get(name)).stream().map(Object::toString).toList();
    }

    @SuppressWarnings("unchecked")
    ToolArguments object(String name) {
        return values.get(name) instanceof Map<?, ?> map
                ? new ToolArguments((Map<String, Object>) map)
                : null;
    }

    @SuppressWarnings("unchecked")
    List<ToolArguments> list(String name) {
        if (!(values.get(name) instanceof List<?> list)) throw LocalTimes.bad(name + ": required");
        return list.stream().map(item -> new ToolArguments((Map<String, Object>) item)).toList();
    }
}
