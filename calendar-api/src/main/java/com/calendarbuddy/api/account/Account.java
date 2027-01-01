package com.calendarbuddy.api.account;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.annotations.DynamicUpdate;

@Entity
@Table(name = "accounts")
// Only changed columns are written, so two settings saved at once do not overwrite each other.
@DynamicUpdate
public class Account {
    @Id private UUID id;

    @Column(nullable = false)
    private String email;

    @Column(name = "time_zone", nullable = false)
    private String timeZone = "Europe/Berlin";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "weather_place_name")
    private String weatherPlaceName;

    @Column(name = "weather_latitude")
    private Double weatherLatitude;

    @Column(name = "weather_longitude")
    private Double weatherLongitude;

    @Column(name = "day_color_past")
    private String dayColorPast;

    @Column(name = "day_color_today")
    private String dayColorToday;

    @Column(name = "day_color_coming")
    private String dayColorComing;

    @Column(name = "day_color_selected")
    private String dayColorSelected;

    @Column(name = "day_panel_seconds")
    private Integer dayPanelSeconds;

    @Column(name = "general_color")
    private String generalColor;

    @Column(name = "language")
    private String language;

    protected Account() {}

    public Account(UUID id, String email) {
        this.id = id;
        this.email = email;
    }

    public UUID getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getTimeZone() {
        return timeZone;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    /** The chosen weather place, or null. */
    public WeatherPlace getWeatherPlace() {
        return weatherPlaceName == null
                ? null
                : new WeatherPlace(weatherPlaceName, weatherLatitude, weatherLongitude);
    }

    public void setWeatherPlace(WeatherPlace place) {
        weatherPlaceName = place == null ? null : place.name();
        weatherLatitude = place == null ? null : place.latitude();
        weatherLongitude = place == null ? null : place.longitude();
    }

    /** The chosen day colors, or null while the account uses the defaults. */
    public DayColors getDayColors() {
        return dayColorPast == null
                ? null
                : new DayColors(dayColorPast, dayColorToday, dayColorComing, dayColorSelected);
    }

    /** After how many unused seconds the day closes (0 for never), or null for the default. */
    public Integer getDayPanelSeconds() {
        return dayPanelSeconds;
    }

    public void setDayPanelSeconds(Integer seconds) {
        dayPanelSeconds = seconds;
    }

    /** The color of appointments without participants, or null for the default. */
    public String getGeneralColor() {
        return generalColor;
    }

    public void setGeneralColor(String color) {
        generalColor = color;
    }

    /** The language of the UI, or null for the default. */
    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public void setDayColors(DayColors colors) {
        dayColorPast = colors == null ? null : colors.past();
        dayColorToday = colors == null ? null : colors.today();
        dayColorComing = colors == null ? null : colors.coming();
        dayColorSelected = colors == null ? null : colors.selected();
    }
}
