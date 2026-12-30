/** What leaves the page, in one place, so that tests can watch it. */
export const browser = {
  replace: (url: string) => window.location.replace(url),
  reload: () => window.location.reload(),
}
