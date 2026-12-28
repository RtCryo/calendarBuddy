package com.calendarbuddy.api.account;

/** The place whose weather the family sees; coordinates are kept to about 1 km. */
public record WeatherPlace(String name, Double latitude, Double longitude) {}
