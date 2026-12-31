import type { Member } from '../api/calendar'
import { IconButton } from '../components/IconButton'
import { ChevronDownIcon, PlusIcon, UsersIcon } from '../components/Icons'
import { MenuButton } from '../components/MenuButton'
import { Stepper } from '../components/Stepper'
import { BarChoice } from './BarChoice'
import { initials } from './dates'
import { MemberBadge } from './MemberMarkers'
import { ROOMY, useMediaQuery } from './useMediaQuery'

export type View = 'month' | 'week' | 'agenda'

/** The member filter as one button: the chosen member, or as many of the family as fit. */
function FamilyChoice({ members, memberId, onChoose, roomy }: {
  members: Member[]; memberId: number | undefined; onChoose: (id: number | undefined) => void; roomy: boolean
}) {
  const chosen = members.find(member => member.id === memberId)
  const fit = roomy ? 4 : 2
  const faces = chosen ? [chosen] : members.slice(0, members.length > fit && roomy ? fit - 1 : fit)
  const more = chosen ? 0 : members.length - faces.length
  return <BarChoice label={`Show: ${memberId ? chosen?.name ?? 'One member' : 'Whole family'}`} groupLabel="Show" className="family-button"
    options={[{ key: 'all', content: <span className="bar-option"><UsersIcon />Whole family</span>, selected: !memberId, choose: () => onChoose(undefined) },
      ...members.map(member => ({ key: String(member.id), content: <MemberBadge member={member} showName />,
        selected: memberId === member.id, choose: () => onChoose(member.id) }))]}>
    {faces.length ? <span className="faces" aria-hidden="true">{faces.map(member =>
      <span key={member.id} className={`face member-${member.color}`}>{initials(member.name)}</span>)}</span> : <UsersIcon size={24} />}
    {more > 0 && <span className="faces-more" aria-hidden="true">+{more}</span>}
    {chosen && roomy && <span className="face-name" aria-hidden="true">{chosen.name}</span>}
  </BarChoice>
}

/** All controls of the calendar in smaller windows: menu and family, period, view and "New". */
export function CalendarBar({ views, view, onView, members, memberId, onMember, onStep, onToday, canAdd, onNew }: {
  views: readonly { value: View; label: string }[]; view: View; onView: (view: View) => void
  members: Member[]; memberId: number | undefined; onMember: (id: number | undefined) => void
  onStep: (direction: number) => void; onToday: () => void
  canAdd: boolean; onNew: () => void
}) {
  const roomy = useMediaQuery(ROOMY)
  const name = views.find(item => item.value === view)!.label
  return <div className="calendar-bar">
    <div className="bar-group bar-start">
      <MenuButton />
      <FamilyChoice members={members} memberId={memberId} onChoose={onMember} roomy={roomy} />
    </div>
    <div className="bar-period">
      <Stepper label="Period" previousLabel="Previous period" nextLabel="Next period" onPrevious={() => onStep(-1)} onNext={() => onStep(1)}>
        <button type="button" className="bar-button bar-today" onClick={onToday}>Today</button>
      </Stepper>
    </div>
    <div className="bar-group bar-end">
      {roomy ? <div className="bar-views" role="group" aria-label="View">{views.map(({ value, label }) =>
        <button key={value} type="button" className={`bar-button view-${value}`} aria-pressed={view === value}
          onClick={() => onView(value)}>{label}</button>)}</div>
        : <BarChoice label={`View: ${name}`} groupLabel="View" className="view-button"
          options={views.map(({ value, label }) => ({ key: value, content: <span>{label}</span>, selected: view === value, choose: () => onView(value) }))}>
          {name}<ChevronDownIcon size={16} />
        </BarChoice>}
      <IconButton label="New appointment" icon={<><PlusIcon /><span>New</span></>} className="bar-new" disabled={!canAdd} onClick={onNew} />
    </div>
  </div>
}
