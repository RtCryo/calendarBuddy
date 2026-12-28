package com.calendarbuddy.api.account;

/** Palette keys for the backgrounds of past, today, and coming days and the selected frame. */
public record DayColors(String past, String today, String coming, String selected) {
    public static final DayColors DEFAULTS = new DayColors("gray", "indigo", "white", "indigo");
}
