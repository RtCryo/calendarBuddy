import type { ComponentType } from 'react'
import type { Member } from '../api/calendar'
import { IconButton } from '../components/IconButton'
import { PlusIcon, UsersIcon } from '../components/Icons'
import { MenuButton } from '../components/MenuButton'
import { Stepper } from '../components/Stepper'
import { TodayIcon } from '../components/TodayIcon'
import { BarChoice } from './BarChoice'
import { initials } from './dates'
import { MemberBadge } from './MemberMarkers'
import { PHONE, ROOMY, useMediaQuery } from './useMediaQuery'
import { useTexts } from '../i18n/language'

export type View = 'month' | 'week' | 'agenda'

/** The member filter as one button: the chosen member, or as many of the family as fit. */
function FamilyChoice({ members, memberId, onChoose, roomy }: {
  members: Member[]; memberId: number | undefined; onChoose: (id: number | undefined) => void; roomy: boolean
}) {
  const t = useTexts()
  const chosen = members.find(member => member.id === memberId)
  const phone = useMediaQuery(PHONE)
  const fit = phone ? 1 : roomy ? 3 : 2
  const faces = chosen ? [chosen] : members.slice(0, members.length > fit && roomy ? fit - 1 : fit)
  const more = chosen ? 0 : members.length - faces.length
  return <BarChoice label={t.calendar.showing(memberId ? chosen?.name ?? t.calendar.oneMember : t.common.wholeFamily)} groupLabel={t.calendar.show} className="family-button"
    options={[{ key: 'all', content: <span className="bar-option"><UsersIcon />{t.common.wholeFamily}</span>, selected: !memberId, choose: () => onChoose(undefined) },
      ...members.map(member => ({ key: String(member.id), content: <MemberBadge member={member} showName />,
        selected: memberId === member.id, choose: () => onChoose(member.id) }))]}>
    {faces.length ? <span className="faces" aria-hidden="true">{faces.map(member =>
      <span key={member.id} className={`face member-${member.color}`}>{initials(member.name)}</span>)}</span> : <UsersIcon size={24} />}
    {more > 0 && <span className="faces-more" aria-hidden="true">+{more}</span>}
  </BarChoice>
}

/**
 * All controls of the calendar in smaller windows as icons, in groups: menu, family, period, view, and "New".
 * The voice button has the free place in the middle.
 */
export function CalendarBar({ views, view, onView, members, memberId, onMember, today, onStep, onToday, canAdd, onNew }: {
  views: readonly { value: View; label: string; Icon: ComponentType }[]; view: View; onView: (view: View) => void
  members: Member[]; memberId: number | undefined; onMember: (id: number | undefined) => void
  today: string; onStep: (direction: number) => void; onToday: () => void
  canAdd: boolean; onNew: () => void
}) {
  const t = useTexts()
  const roomy = useMediaQuery(ROOMY)
  return <div className="calendar-bar">
    <div className="bar-side">
      <MenuButton />
      <FamilyChoice members={members} memberId={memberId} onChoose={onMember} roomy={roomy} />
      <Stepper label={t.calendar.period} previousLabel={t.calendar.previousPeriod} nextLabel={t.calendar.nextPeriod} onPrevious={() => onStep(-1)} onNext={() => onStep(1)}>
        <IconButton label={t.common.today} icon={<TodayIcon day={Number(today.slice(8))} />} onClick={onToday} />
      </Stepper>
    </div>
    <div className="bar-side">
      <div className="bar-views" role="group" aria-label={t.calendar.view}>{views.map(({ value, label, Icon }) =>
        <IconButton key={value} label={label} icon={<Icon />} aria-pressed={view === value} onClick={() => onView(value)} />)}</div>
      <IconButton label={t.calendar.newAppointment} icon={<PlusIcon />} className="bar-new" disabled={!canAdd} onClick={onNew} />
    </div>
  </div>
}
