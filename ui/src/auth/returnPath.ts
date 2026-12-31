/** The path when it is a page of calendarBuddy, otherwise the calendar. */
export function safeReturnPath(path: unknown) {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')
      || path.includes('\\') || path.includes('://')
      || /%(?:2f|5c|2e)/i.test(path)) return '/calendar'
  const pathname = path.split(/[?#]/, 1)[0]
  return ['/calendar', '/settings', '/family'].includes(pathname) ? path : '/calendar'
}

/** Where to go after signing in, when this address is opened. The old addresses carry it in `next`. */
export function requestedPath({ pathname, search, hash }: { pathname: string; search: string; hash: string }) {
  return safeReturnPath(pathname === '/login' || pathname === '/register'
    ? new URLSearchParams(search).get('next')
    : `${pathname}${search}${hash}`)
}
