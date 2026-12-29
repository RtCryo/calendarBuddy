# Design

## Context

Both lists use `EventList`, sorted by start.

## Decisions

The marker moves before the first timed appointment that has not ended; the order stays by start. A short appointment that ended after a longer running one began therefore stands below the line and stays muted. An appointment that ends on a later day already names that day and gets no second text.
