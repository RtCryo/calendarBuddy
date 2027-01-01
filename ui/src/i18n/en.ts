/** A day, taken apart: the weekday counts from Monday and the month from January, both from 0. */
export type DateParts = { weekday: number; day: number; month: number; year: number }

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const weekdaysShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** The browser's own British short form of September has four letters; the heading of a period keeps it. */
const periodMonths = monthsShort.map(name => name === 'Sep' ? 'Sept' : name)

const units = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' }
const some = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`
const appointments = (count: number) => count ? some(count, 'appointment') : 'no appointments'

/**
 * Every text the UI writes, and the default. The other catalogs have the type of this one, so a
 * text that is missing in one of them is an error of the build.
 */
export const en = {
  common: {
    retry: 'Retry', close: 'Close', cancel: 'Cancel', save: 'Save', delete: 'Delete', edit: 'Edit', back: 'Back',
    today: 'Today', allDay: 'All day', general: 'General', wholeFamily: 'Whole family', color: 'Color',
  },

  dates: {
    weekdays,
    weekdaysShort,
    /** Where a column has room for a single letter in English. */
    weekdaysNarrow: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    monthsShort,
    full: ({ weekday, day, month, year }: DateParts) => `${weekdays[weekday]}, ${day} ${months[month]} ${year}`,
    withoutYear: ({ weekday, day, month }: DateParts) => `${weekdays[weekday]}, ${day} ${months[month]}`,
    short: ({ weekday, day, month }: DateParts) => `${weekdaysShort[weekday]}, ${day} ${months[month]}`,
    dayMonth: ({ day, month }: DateParts) => `${day} ${months[month]}`,
    dayMonthYear: ({ day, month, year }: DateParts) => `${day} ${months[month]} ${year}`,
    monthYear: ({ month, year }: DateParts) => `${months[month]} ${year}`,
    /** From the first to the last day of a period, with the year and month once where they are the same. */
    period: (from: DateParts, to: DateParts, narrow: boolean) => {
      const names = narrow ? periodMonths : months
      const last = `${to.day} ${names[to.month]} ${to.year}`
      if (from.year !== to.year) return `${from.day} ${names[from.month]} ${from.year} – ${last}`
      return from.month === to.month ? `${from.day}–${last}` : `${from.day} ${names[from.month]} – ${last}`
    },
    allDayOn: (day: string) => `${day}, all day`,
    allDayFromTo: (from: string, to: string) => `${from} to ${to}, all day`,
    timesFromTo: (fromDay: string, fromTime: string, toDay: string, toTime: string) => `${fromDay} ${fromTime} to ${toDay} ${toTime}`,
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday',
    inDays: (count: number) => `In ${count} days`,
    daysAgo: (count: number) => `${count} days ago`,
  },

  session: {
    failedTitle: 'Signing in did not work',
    failed: 'The sign-in could not be completed. Nothing was changed.',
    tryAgain: 'Try again',
    opening: 'Opening sign-in…',
    unavailableTitle: 'Sign-in is temporarily unavailable',
    unavailable: 'calendarBuddy keeps trying and opens as soon as it can.',
    tryNow: 'Try now',
    unexpected: 'The sign-in service gave an unexpected answer.',
    signingIn: 'Signing you in…',
    signOut: 'Sign out',
    stillSignedInTitle: 'You are still signed in',
    stillSignedIn: 'Signing out did not work, because the sign-in service did not confirm it.',
  },

  shell: {
    loading: 'Loading your workspace…',
    home: 'calendarBuddy home',
    workspace: 'Workspace',
    navigation: 'Main navigation',
    calendar: 'Calendar',
    settings: 'Settings',
    messages: 'Messages',
    expandSidebar: 'Expand sidebar',
    collapseSidebar: 'Collapse sidebar',
    menu: 'Menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    messageWord: (count: number): string => count === 1 ? 'message' : 'messages',
    notFoundTitle: 'Page not found',
    notFound: 'This page does not exist.',
    goToCalendar: 'Go to Calendar',
  },

  messages: {
    back: 'Back to navigation',
    none: 'No messages',
    dismiss: (title: string) => `Dismiss: ${title}`,
    family: { title: 'Add family members', text: 'Then appointments can be assigned to them.', action: 'Add member' },
    place: { title: 'Choose your town', text: 'Its weather appears next to the time.', action: 'Choose town' },
  },

  calendar: {
    view: 'View',
    views: { month: 'Month', week: 'Week', agenda: 'Agenda' },
    period: 'Period',
    previousPeriod: 'Previous period',
    nextPeriod: 'Next period',
    newAppointment: 'New appointment',
    show: 'Show',
    showing: (who: string) => `Show: ${who}`,
    oneMember: 'One member',
    loadFailed: 'The calendar could not be loaded. Try again.',
    loading: 'Loading appointments…',
    emptyPeriod: 'No appointments in this period.',
    empty: 'No appointments',
    selectedDay: 'Selected day',
    discardTitle: 'Discard changes?',
    discardText: 'The appointment has input that is not saved.',
    keepEditing: 'Keep editing',
    discard: 'Discard changes',
    monthGrid: 'Month calendar',
    weekGrid: 'Week calendar',
    weekDays: 'Days of the week',
    time: 'Time',
    hours: 'Hourly schedule, scrolls vertically',
    selectHour: (day: string, hour: string) => `Select ${day} at ${hour}`,
    more: (count: number) => `+${count} more`,
    moreOn: (count: number, day: string) => `${count} more ${count === 1 ? 'appointment' : 'appointments'} on ${day}`,
    now: (time: string) => `Now ${time}`,
  },

  day: {
    label: 'Day',
    previous: 'Previous day',
    next: 'Next day',
    close: 'Close day',
    appointments,
    summary: (relative: string, count: number | null) => `${relative}, ${count === null ? 'loading' : appointments(count)}`,
    freeTitle: 'Nothing planned',
    freeFamily: 'The whole family is free.',
    free: 'This day is free.',
    /** A day's accessible name. */
    name: (day: string, { today, count, people, general }: { today: boolean; count: number; people: string[]; general: boolean }) =>
      `${day}${today ? ' (today)' : ''}, ${appointments(count)}${people.length ? ` for ${people.join(', ')}` : ''}${general ? ', general' : ''}`,
  },

  event: {
    /** What follows the date, time, and title in an appointment's accessible name. */
    until: (day: string) => `until ${day}`,
    untilToday: 'until today',
    with: (names: string[]) => `with ${names.join(' and ')}`,
    general: 'general',
    repeats: 'repeats',
    at: (location: string) => `at ${location}`,
    startsInMinutes: (count: number) => `starts in ${some(count, 'minute')}`,
    startsInHours: (count: number) => `starts in ${some(count, 'hour')}`,
    endsInMinutes: (count: number) => `ends in ${some(count, 'minute')}`,
    endsInHours: (count: number) => `ends in ${some(count, 'hour')}`,
  },

  appointment: {
    new: 'New appointment',
    editTitle: 'Edit appointment',
    changedTitle: 'Appointment changed',
    deleteTitle: 'Delete appointment',
    time: 'Time',
    participants: 'Participants',
    unknownParticipants: 'Unknown participants',
    title: 'Title',
    date: 'Date',
    start: 'Start',
    end: 'End',
    endDate: 'End date',
    who: 'Who',
    nobody: 'Nobody chosen: the appointment will be general.',
    location: 'Location',
    notes: 'Notes',
    addEndDate: 'Add end date',
    addRepeat: 'Add repeat',
    addLocation: 'Add location',
    addNotes: 'Add notes',
    saving: 'Saving…',
    repeat: 'Repeat',
    repeats: 'Repeats',
    frequencies: { never: 'Does not repeat', DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly', YEARLY: 'Yearly' },
    interval: { DAILY: 'Every (number of days)', WEEKLY: 'Every (number of weeks)', MONTHLY: 'Every (number of months)', YEARLY: 'Every (number of years)' },
    /** A repeat rule in words; `until` is a finished date. */
    rule: (frequency: keyof typeof units, interval: number, until: string | null, count: number | null) =>
      `Repeats every ${interval === 1 ? units[frequency] : `${interval} ${units[frequency]}s`}${
        until ? `, until ${until}` : count ? `, ${some(count, 'time')}` : ''}`,
    /** The last date of a repeat rule; English shows it as it is entered. */
    ruleUntil: (iso: string, _parts: DateParts) => iso,
    onDays: 'On days',
    ends: 'Ends',
    endsNever: 'Never',
    endsUntil: 'On date',
    endsCount: 'After a number of occurrences',
    lastDate: 'Last date',
    occurrences: 'Number of occurrences',
    saveScope: 'This appointment repeats. Which appointments should the change apply to?',
    ruleScope: 'Repeat settings apply to all occurrences only.',
    thisOccurrence: 'This occurrence',
    allOccurrences: 'All occurrences',
    resetWarning: 'Changing the schedule of all occurrences resets individually changed or deleted occurrences of this series. Save anyway?',
    backToEditing: 'Back to editing',
    saveAndReset: 'Save and reset',
    /** The title of the appointment stands between the two parts. */
    deleteScope: ['Delete only this occurrence of ', ', or every occurrence?'],
    deleteThis: 'Delete this occurrence',
    deleteAll: 'Delete all occurrences',
    deleteQuestion: ['Delete ', '? This cannot be undone.'],
    conflict: 'This appointment was changed on another device after you opened it. Reload it to see the latest version.',
    reload: 'Reload appointment',
    failures: {
      save: 'The appointment could not be saved. Check the dates and try again.',
      delete: 'The appointment could not be deleted. Try again.',
      reload: 'The calendar could not be reloaded. Try again.',
      series: 'The repeat settings could not be loaded. Close the dialog and try again.',
    },
  },

  validation: {
    title: 'Enter a title.',
    startDate: 'Enter a start date.',
    endDate: 'Enter an end date.',
    endDateBeforeStart: 'The end date cannot be before the start date.',
    tooLong: 'An appointment can last at most 31 days.',
    start: 'Enter a start date and time.',
    end: 'Enter an end date and time.',
    endBeforeStart: 'The end cannot be before the start.',
    interval: 'Repeat every 1 to 99 times.',
    weekdays: 'Choose at least one weekday.',
    until: 'Enter the last date.',
    untilBeforeStart: 'The last date cannot be before the start.',
    count: 'Enter 1 to 730 occurrences.',
  },

  colors: {
    white: 'White', gray: 'Gray', indigo: 'Indigo', teal: 'Teal', coral: 'Coral', rose: 'Rose', amber: 'Amber',
    sky: 'Sky', violet: 'Violet', slate: 'Slate', graphite: 'Graphite',
  },

  settings: {
    title: 'Settings',
    colorFailed: 'The color could not be saved. Try again.',
    usedByMembers: (names: string[]) => `Used by ${names.join(', ')}`,

    family: {
      title: 'Family',
      hint: 'Everyone gets a color in the calendar.',
      addMember: 'Add member',
      loadFailed: 'Family members could not be loaded.',
      loading: 'Loading family members…',
      emptyTitle: 'Your family starts here',
      empty: 'Members let you assign appointments to a person.',
      addFirst: 'Add your first member',
      upcoming: (count: number) => `${count} upcoming`,
      edit: (name: string) => `Edit ${name}`,
      remove: (name: string) => `Remove ${name}`,
      generalNote: (color: string) => `Without participants, ${color.toLowerCase()}`,
      changeGeneral: 'Change color for general appointments',
      generalTitle: 'Color for general appointments',
      generalFailed: 'The color of general appointments could not be loaded.',
      addTitle: 'Add family member',
      name: 'Name',
      removeTitle: (name: string) => `Remove ${name}?`,
      impact: (deleted: number, unlinked: number) =>
        `${some(deleted, 'appointment')} will be deleted and ${some(unlinked, 'shared appointment')} will be unlinked.`,
      checking: 'Checking appointments…',
      removeMember: 'Remove member',
      errors: {
        name: 'Enter a name.',
        save: 'Member could not be saved. Check the name and try again.',
        impact: 'Removal impact could not be loaded.',
        remove: 'Member could not be removed.',
      },
    },

    language: {
      title: 'Language',
      hint: 'The same on every device of the family.',
      label: 'Language of the calendar',
      loadFailed: 'The language setting could not be loaded.',
      saveFailed: 'The language could not be saved. Try again.',
    },

    place: {
      title: 'Place and time',
      hint: 'Used for the weather and all times.',
      loadFailed: 'The place and time zone could not be loaded.',
      removeFailed: 'The place could not be removed. Try again.',
      none: 'No weather place',
      label: 'Weather place',
      change: 'Change weather place',
      remove: 'Remove weather place',
      timeZone: 'Time zone',
    },

    dayPanel: {
      title: 'Day panel',
      hint: 'An unused day, or on small screens the unused calendar, gives way to the time and weather.',
      label: 'Show time and weather after',
      loadFailed: 'The day panel setting could not be loaded.',
      saveFailed: 'The pause could not be saved. Try again.',
      never: 'Never',
      seconds: (count: number) => some(count, 'second'),
      minutes: (count: number) => some(count, 'minute'),
    },

    dayColors: {
      title: 'Day colors',
      hint: 'The same on every device of the family.',
      loadFailed: 'The day colors could not be loaded.',
      resetFailed: 'The colors could not be reset. Try again.',
      resetAll: 'Reset all colors',
      resetOne: 'Reset to default',
      states: {
        past: { label: 'Past days', title: 'Color for past days', change: 'Change color for past days', used: 'Used by past days' },
        today: { label: 'Today', title: 'Color for today', change: 'Change color for today', used: 'Used by today' },
        coming: { label: 'Coming days', title: 'Color for coming days', change: 'Change color for coming days', used: 'Used by coming days' },
        selected: { label: 'Selected day', title: 'Color for the selected day', change: 'Change color for the selected day', used: 'Used by selected day' },
      },
      value: (color: string, frame: boolean, isDefault: boolean) => `${color}${frame ? ' frame' : ''}${isDefault ? ', default' : ''}`,
    },
  },

  weather: {
    conditions: {
      clear: 'Clear', mostlyClear: 'Mostly clear', partlyCloudy: 'Partly cloudy', overcast: 'Overcast', fog: 'Fog',
      drizzle: 'Drizzle', freezingDrizzle: 'Freezing drizzle', rain: 'Rain', freezingRain: 'Freezing rain', snow: 'Snow',
      rainShowers: 'Rain showers', snowShowers: 'Snow showers', thunderstorm: 'Thunderstorm',
    },
    celsius: 'Celsius',
    rangeToday: (lowest: string, highest: string) => `${lowest} to ${highest} today`,
    lowestToday: (lowest: string) => `Lowest ${lowest} today`,
    highestToday: (highest: string) => `Highest ${highest} today`,
    lowest: 'lowest',
    highest: 'highest',
    comingHours: 'Coming hours',
    nextDays: 'Next three days',
    timeAndWeather: 'Time and weather',
    showCalendar: 'show the calendar',
    showTimeAndWeather: 'show time and weather',
    noPlace: 'Choose a place to see its weather.',
    choosePlace: 'Choose a place',
    unavailable: 'The weather is not available.',
    loading: 'Loading the weather…',
    credit: 'Weather data by Open-Meteo.com',
    placeTitle: 'Weather place',
    town: 'Town or city',
    search: 'Search',
    nothingFound: 'No place was found.',
    searchFailed: 'The place search is not available. Try again.',
    placeFailed: 'The place could not be saved. Try again.',
  },
}

export type Texts = typeof en
