# calendar-api

Spring Boot API for the homeBuddy family calendar. Besides members and appointments it stores the family's weather place (`PUT` and `DELETE /api/account/weather-place`) and day colors (`PUT` and `DELETE /api/account/day-colors`); `GET /api/account` returns both. Fields and limits are in [account settings](../docs/ARCHITECTURE.md#account-settings). See the [service architecture](../docs/ARCHITECTURE.md) and the [identity contract](../../openspec/changes/archive/2026-11-05-establish-homebuddy-platform/specs/homebuddy-identity-contract/spec.md).
