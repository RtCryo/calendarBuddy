package com.calendarbuddy.api.account;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Exposes the signed-in account's settings, so every session of a family looks the same. */
@RestController
@RequestMapping("/api/account")
public class AccountController {
    public record AccountResponse(
            String email, String timeZone, WeatherPlace weatherPlace, DayColors dayColors) {
        static AccountResponse from(Account account) {
            DayColors colors = account.getDayColors();
            return new AccountResponse(
                    account.getEmail(),
                    account.getTimeZone(),
                    account.getWeatherPlace(),
                    colors == null ? DayColors.DEFAULTS : colors);
        }
    }

    private final AccountSettingsService settings;

    public AccountController(AccountSettingsService settings) {
        this.settings = settings;
    }

    @GetMapping
    public AccountResponse account(@AuthenticationPrincipal AccountPrincipal account) {
        return AccountResponse.from(settings.find(account.id()));
    }

    @PutMapping("/weather-place")
    public AccountResponse setWeatherPlace(
            @AuthenticationPrincipal AccountPrincipal account, @RequestBody WeatherPlace request) {
        return AccountResponse.from(settings.setWeatherPlace(account.id(), request));
    }

    @DeleteMapping("/weather-place")
    public AccountResponse clearWeatherPlace(@AuthenticationPrincipal AccountPrincipal account) {
        return AccountResponse.from(settings.clearWeatherPlace(account.id()));
    }

    @PutMapping("/day-colors")
    public AccountResponse setDayColors(
            @AuthenticationPrincipal AccountPrincipal account, @RequestBody DayColors request) {
        return AccountResponse.from(settings.setDayColors(account.id(), request));
    }

    @DeleteMapping("/day-colors")
    public AccountResponse resetDayColors(@AuthenticationPrincipal AccountPrincipal account) {
        return AccountResponse.from(settings.resetDayColors(account.id()));
    }
}
