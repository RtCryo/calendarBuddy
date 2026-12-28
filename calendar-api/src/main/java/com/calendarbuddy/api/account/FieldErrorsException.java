package com.calendarbuddy.api.account;

import java.util.Map;

/** A rejected request with one message per invalid field. */
public class FieldErrorsException extends RuntimeException {
    private final transient Map<String, String> fieldErrors;

    private FieldErrorsException(Map<String, String> fieldErrors) {
        super("Invalid input");
        this.fieldErrors = Map.copyOf(fieldErrors);
    }

    static void throwIfAny(Map<String, String> fieldErrors) {
        if (!fieldErrors.isEmpty()) throw new FieldErrorsException(fieldErrors);
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}
