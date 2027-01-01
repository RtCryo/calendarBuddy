package com.calendarbuddy.api.account;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reads and changes the settings a family shares: the weather place, colors, day panel, and
 * language.
 */
@Service
public class AccountSettingsService {
    private static final Set<String> MEMBER_COLORS =
            Set.of("indigo", "teal", "coral", "rose", "amber", "sky", "violet", "slate");

    /** The default color of general appointments, which members and days cannot have. */
    public static final String GRAPHITE = "graphite";

    static final String DEFAULT_LANGUAGE = "en";

    private static final Set<String> LANGUAGES = Set.of(DEFAULT_LANGUAGE, "de");

    private static final int MAX_PLACE_NAME = 200;

    private final AccountRepository accounts;

    public AccountSettingsService(AccountRepository accounts) {
        this.accounts = accounts;
    }

    @Transactional(readOnly = true)
    public Account find(UUID id) {
        return accounts.findById(id).orElseThrow();
    }

    @Transactional
    public Account setWeatherPlace(UUID id, WeatherPlace request) {
        Map<String, String> errors = new LinkedHashMap<>();
        String name = request.name() == null ? "" : request.name().strip();
        if (name.isEmpty() || name.length() > MAX_PLACE_NAME) {
            errors.put("name", "Enter a name of 1 to " + MAX_PLACE_NAME + " characters");
        }
        if (!within(request.latitude(), 90)) {
            errors.put("latitude", "Enter a latitude from -90 to 90");
        }
        if (!within(request.longitude(), 180)) {
            errors.put("longitude", "Enter a longitude from -180 to 180");
        }
        FieldErrorsException.throwIfAny(errors);
        Account account = find(id);
        account.setWeatherPlace(
                new WeatherPlace(name, rounded(request.latitude()), rounded(request.longitude())));
        return account;
    }

    @Transactional
    public Account clearWeatherPlace(UUID id) {
        Account account = find(id);
        account.setWeatherPlace(null);
        return account;
    }

    @Transactional
    public Account setDayPanelSeconds(UUID id, Integer seconds) {
        if (seconds == null || seconds != 0 && (seconds < 10 || seconds > 3600)) {
            FieldErrorsException.throwIfAny(
                    Map.of("seconds", "Enter 0 for never, or 10 to 3600 seconds"));
        }
        Account account = find(id);
        account.setDayPanelSeconds(seconds);
        return account;
    }

    /** The effective color of appointments without participants. */
    public static String generalColor(Account account) {
        return account.getGeneralColor() == null ? GRAPHITE : account.getGeneralColor();
    }

    @Transactional
    public Account setGeneralColor(UUID id, String color) {
        if (color == null || !(color.equals(GRAPHITE) || MEMBER_COLORS.contains(color))) {
            FieldErrorsException.throwIfAny(Map.of("color", "Choose graphite or a member color"));
        }
        Account account = find(id);
        account.setGeneralColor(color);
        return account;
    }

    /**
     * Only the UI follows the language; the answers of the API and the voice tools stay English.
     */
    @Transactional
    public Account setLanguage(UUID id, String language) {
        if (language == null || !LANGUAGES.contains(language)) {
            FieldErrorsException.throwIfAny(Map.of("language", "Choose en or de"));
        }
        Account account = find(id);
        account.setLanguage(language);
        return account;
    }

    @Transactional
    public Account setDayColors(UUID id, DayColors colors) {
        Map<String, String> errors = new LinkedHashMap<>();
        requireBackground(errors, "past", colors.past());
        requireMemberColor(errors, "today", colors.today());
        requireBackground(errors, "coming", colors.coming());
        requireMemberColor(errors, "selected", colors.selected());
        // Past days, today, and coming days must not share a background.
        if (errors.isEmpty()) {
            if (colors.today().equals(colors.past())) {
                errors.put("today", "Past days already use this color");
            }
            if (colors.coming().equals(colors.past())) {
                errors.put("coming", "Past days already use this color");
            } else if (colors.coming().equals(colors.today())) {
                errors.put("coming", "Today already uses this color");
            }
        }
        FieldErrorsException.throwIfAny(errors);
        Account account = find(id);
        account.setDayColors(colors);
        return account;
    }

    @Transactional
    public Account resetDayColors(UUID id) {
        Account account = find(id);
        account.setDayColors(null);
        return account;
    }

    private static boolean within(Double value, double limit) {
        return value != null && value >= -limit && value <= limit;
    }

    private static double rounded(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    private static void requireBackground(Map<String, String> errors, String field, String color) {
        if (color == null
                || !(color.equals("white")
                        || color.equals("gray")
                        || MEMBER_COLORS.contains(color))) {
            errors.put(field, "Choose white, gray, or a member color");
        }
    }

    private static void requireMemberColor(Map<String, String> errors, String field, String color) {
        if (color == null || !MEMBER_COLORS.contains(color)) {
            errors.put(field, "Choose a member color");
        }
    }
}
