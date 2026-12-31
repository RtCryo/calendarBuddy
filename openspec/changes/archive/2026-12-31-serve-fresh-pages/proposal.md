## Why

The UI's web server sends the page without `Cache-Control`, so a browser decides on its own how long its copy stays fresh. After the release of 3.1.0, the tablet kept running the previous page: it loaded it from its cache without asking.

## What Changes

- The UI's web server tells browsers to ask before they use a stored copy of the page or its files. An unchanged file is answered with "not modified".

## Capabilities

### Modified Capabilities

- `workspace-shell-ui`: a load of the UI gets the released version.

## Impact

`ui/nginx.conf`. A page that is already open still runs what it loaded; it changes at its next load.
