import type { Appointment, Member } from '../api/calendar'

export type ViewProps = {
  members: Member[]
  /** The color key of appointments without participants. */
  generalColor: string
  events: Appointment[]
  today: string
  /** Account-zone `YYYY-MM-DDTHH:mm` of the current time. */
  now: string
  /** Null while the day is closed. */
  selected: string | null
  onSelect: (day: string) => void
  /** With the day on which the appointment was activated. */
  onOpen: (event: Appointment, day: string) => void
}
