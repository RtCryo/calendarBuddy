## 1. Implementation

- [x] 1.1 Send `Cache-Control: no-cache` for the page and its files in `ui/nginx.conf`. Verify the headers for `/`, a deep link, and an asset against the configuration in the released nginx image.
- [x] 1.2 Run `openspec validate serve-fresh-pages --strict`, then archive the change and open the pull request.
