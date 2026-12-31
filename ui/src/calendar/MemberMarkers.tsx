import type { Appointment, Member } from '../api/calendar'
import { initials } from './dates'
import { hasGeneral, participants } from './dayName'

/** Color marker with initials; the member name is always available as text. */
export function MemberBadge({ member, showName = false }: { member: Member; showName?: boolean }) {
  return <span className={`member-badge member-${member.color}`}>
    <span className="member-initials" aria-hidden="true">{initials(member.name)}</span>
    {showName ? <span className="member-name">{member.name}</span> : <span className="sr-only">{member.name}</span>}
  </span>
}

/**
 * One dot per member and a last one for general appointments where there is no room for more,
 * decorative: the day's name or its list names them.
 */
export function DayDots({ events, members, generalColor }: { events: Appointment[]; members: Member[]; generalColor: string }) {
  return <span className="day-dots" aria-hidden="true">{participants(events, members).map(member =>
    <span key={member.id} className={`dot member-${member.color}`} />)}
    {hasGeneral(events) && <span className={`dot member-${generalColor}`} />}</span>
}
