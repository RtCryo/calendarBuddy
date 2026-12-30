import type { Member } from '../api/calendar'
import { initials } from './dates'

/** Color marker with initials; the member name is always available as text. */
export function MemberBadge({ member, showName = false }: { member: Member; showName?: boolean }) {
  return <span className={`member-badge member-${member.color}`}>
    <span className="member-initials" aria-hidden="true">{initials(member.name)}</span>
    {showName ? <span className="member-name">{member.name}</span> : <span className="sr-only">{member.name}</span>}
  </span>
}

/** One dot per member where there is no room for more, decorative: the day's name or its list names them. */
export function MemberDots({ members }: { members: Member[] }) {
  return <span className="day-dots" aria-hidden="true">{members.map(member =>
    <span key={member.id} className={`dot member-${member.color}`} />)}</span>
}
