import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AccountProvider, AccountReady } from '../account/AccountProvider'
import { useSession } from '../auth/useSession'
import { SignOutButton } from '../auth/SignOutButton'
import { useMediaQuery, WIDE } from '../calendar/useMediaQuery'
import { FamilyReportContext } from '../messages/context'
import { MessageList } from '../messages/MessageList'
import { useMessages, type Message } from '../messages/useMessages'
import { VoiceAssistant } from '../voice/VoiceAssistant'
import { Dialog } from './Dialog'
import { IconButton } from './IconButton'
import { BellIcon, CalendarIcon, CloseIcon, HomeIcon, SettingsIcon, SidebarIcon } from './Icons'
import { layerOf } from './layers'
import { MenuButton } from './MenuButton'
import { MenuContext } from './menuContext'
import { useRefreshWhileVisible } from './useRefreshWhileVisible'
import { useTexts } from '../i18n/language'

const COLLAPSED_KEY = 'calendarbuddy.sidebar-collapsed'

/** The choice is a convenience: a browser without storage simply starts expanded. */
const readCollapsed = () => {
  try { return localStorage.getItem(COLLAPSED_KEY) === 'yes' } catch { return false }
}
const storeCollapsed = (collapsed: boolean) => {
  try { localStorage.setItem(COLLAPSED_KEY, collapsed ? 'yes' : 'no') } catch { /* kept for this page only */ }
}

const destinations = [
  { to: '/calendar', label: 'calendar', Icon: HomeIcon },
  { to: '/settings', label: 'settings', Icon: SettingsIcon },
] as const

type Messages = { list: Message[]; dismiss: (id: string) => void; open: boolean; onOpen: (open: boolean) => void }

/** Brand, navigation or messages, email, and sign-out: the fixed sidebar, or the content of the menu. */
function SidebarContent({ onFollow, control, messages }: {
  messages: Messages
  /** Set in the menu: called for every followed link. */
  onFollow?: (event: React.MouseEvent, to: string) => void
  control?: React.ReactNode
}) {
  const t = useTexts()
  const { email } = useSession()
  /** Coming back from the messages, the focus returns to their row. */
  const [returned, setReturned] = useState(false)
  const show = (open: boolean) => { setReturned(!open); messages.onOpen(open) }
  const count = messages.list.length
  const follow = (to: string) => ({ replace: !!onFollow, onClick: (event: React.MouseEvent) => {
    setReturned(false)
    messages.onOpen(false)
    onFollow?.(event, to)
  } })
  return <>
    <NavLink to="/calendar" className="brand" aria-label={t.shell.home} {...follow('/calendar')}>
      <span className="brand-mark" aria-hidden="true"><CalendarIcon /></span>
      <span className="brand-name">calendar<span>Buddy</span></span></NavLink>
    {messages.open ? <MessageList messages={messages.list} onDismiss={messages.dismiss} onBack={() => show(false)} link={follow} /> : <>
    <p className="nav-caption">{t.shell.workspace}</p>
    <nav className="workspace-nav" aria-label={t.shell.navigation}>
      {destinations.map(({ to, label, Icon }) => <NavLink key={to} to={to} title={t.shell[label]} {...follow(to)}
        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon /><span>{t.shell[label]}</span></NavLink>)}
      <button type="button" className="nav-link" title={t.shell.messages} autoFocus={returned} onClick={() => show(true)}>
        <BellIcon /><span>{t.shell.messages}</span>{' '}{count > 0 && <b className="count-badge">{count}</b>}</button>
    </nav></>}
    <div className="sidebar-foot">
      {email && <span className="profile-email" title={email}>{email}</span>}
      <SignOutButton />
      {control}
    </div>
  </>
}

export function AppShell() {
  return <AccountProvider><Shell /></AccountProvider>
}

function Shell() {
  const t = useTexts()
  useRefreshWhileVisible()
  const small = !useMediaQuery(WIDE)
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const { messages: list, dismiss, reportFamily } = useMessages()
  const [reading, setReading] = useState(false)
  const messages = { list, dismiss, open: reading, onOpen: setReading }
  // The messages need the whole width; a collapsed sidebar is collapsed again after them.
  const narrow = collapsed && !small && !reading
  const toggle = () => { setReading(false); storeCollapsed(!narrow); setCollapsed(!narrow) }

  // Closed after loading: the marker of the entry alone does not open the menu again.
  const [wanted, setWanted] = useState(false)
  const marked = layerOf(location.state)?.layer === 'menu'
  const menu = small && wanted && marked

  // A message leads to its section of the settings. Later than the closing menu, which moves the focus too.
  useEffect(() => {
    if (!location.hash) return
    const timer = setTimeout(() => {
      const target = document.getElementById(location.hash.slice(1))
      target?.scrollIntoView?.({ block: 'center' })
      target?.focus({ preventScroll: true })
    }, 0)
    return () => clearTimeout(timer)
  }, [location.hash, location.key])

  const openMenu = () => {
    setReading(false)
    setWanted(true)
    void navigate({ pathname: location.pathname, search: location.search }, { state: { layer: 'menu', depth: 1 } })
  }
  const closeMenu = () => {
    setWanted(false)
    void navigate(-1)
  }
  const follow = (event: React.MouseEvent, to: string) => {
    // The page is shown already: closing keeps its period, view, and filter.
    if (to === location.pathname) { event.preventDefault(); closeMenu() }
    else setWanted(false)
  }

  return <div className={`app-shell${narrow ? ' collapsed' : ''}`}>
    {!small && <aside className="sidebar">
      <SidebarContent messages={messages} control={<IconButton label={narrow ? t.shell.expandSidebar : t.shell.collapseSidebar} icon={<SidebarIcon />}
        className="quiet collapse-toggle" onClick={toggle} />} />
    </aside>}
    <div className="workspace">
      <MenuContext.Provider value={small ? { open: openMenu, messages: list.length } : null}>
        <main className="main-content"><FamilyReportContext.Provider value={reportFamily}><AccountReady><Outlet /></AccountReady></FamilyReportContext.Provider></main>
      </MenuContext.Provider>
      <VoiceAssistant />
    </div>
    {menu && <Dialog labelledBy="menu-title" onClose={closeMenu} onBackdrop={closeMenu} backdropClassName="menu-backdrop" className="menu-card" layer>
      <h2 id="menu-title" className="sr-only">{t.shell.menu}</h2>
      <div className="sidebar">
        <IconButton label={t.shell.closeMenu} icon={<CloseIcon />} className="quiet menu-close" onClick={closeMenu} />
        <SidebarContent messages={messages} onFollow={follow} />
      </div>
    </Dialog>}
  </div>
}

export function NotFound() {
  const t = useTexts()
  return <div className="surface empty-state"><div className="page-heading"><MenuButton /><h1>{t.shell.notFoundTitle}</h1></div>
    <p>{t.shell.notFound}</p><Link className="button button-primary" to="/calendar">{t.shell.goToCalendar}</Link></div>
}
