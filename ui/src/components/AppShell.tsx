import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AccountProvider } from '../account/AccountProvider'
import { useSession } from '../auth/useSession'
import { SignOutButton } from '../auth/SignOutButton'
import { useMediaQuery, WIDE } from '../calendar/useMediaQuery'
import { VoiceAssistant } from '../voice/VoiceAssistant'
import { Dialog } from './Dialog'
import { IconButton } from './IconButton'
import { CalendarIcon, CloseIcon, HomeIcon, SettingsIcon, SidebarIcon } from './Icons'
import { layerOf } from './layers'
import { MenuButton } from './MenuButton'
import { MenuContext } from './menuContext'
import { useRefreshWhileVisible } from './useRefreshWhileVisible'

const COLLAPSED_KEY = 'calendarbuddy.sidebar-collapsed'

/** The choice is a convenience: a browser without storage simply starts expanded. */
const readCollapsed = () => {
  try { return localStorage.getItem(COLLAPSED_KEY) === 'yes' } catch { return false }
}
const storeCollapsed = (collapsed: boolean) => {
  try { localStorage.setItem(COLLAPSED_KEY, collapsed ? 'yes' : 'no') } catch { /* kept for this page only */ }
}

const destinations = [
  { to: '/calendar', label: 'Calendar', Icon: HomeIcon },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon },
]

/** Brand, navigation, email, and sign-out: the fixed sidebar, or the content of the menu. */
function SidebarContent({ onFollow, control }: {
  /** Set in the menu: called for every followed link. */
  onFollow?: (event: React.MouseEvent, to: string) => void
  control?: React.ReactNode
}) {
  const { email } = useSession()
  const follow = (to: string) => ({ replace: !!onFollow, onClick: onFollow && ((event: React.MouseEvent) => onFollow(event, to)) })
  return <>
    <NavLink to="/calendar" className="brand" aria-label="calendarBuddy home" {...follow('/calendar')}>
      <span className="brand-mark" aria-hidden="true"><CalendarIcon /></span>
      <span className="brand-name">calendar<span>Buddy</span></span></NavLink>
    <p className="nav-caption">Workspace</p>
    <nav className="workspace-nav" aria-label="Main navigation">
      {destinations.map(({ to, label, Icon }) => <NavLink key={to} to={to} title={label} {...follow(to)}
        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon /><span>{label}</span></NavLink>)}
    </nav>
    <div className="sidebar-foot">
      {email && <span className="profile-email" title={email}>{email}</span>}
      <SignOutButton />
      {control}
    </div>
  </>
}

export function AppShell() {
  useRefreshWhileVisible()
  const small = !useMediaQuery(WIDE)
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const toggle = () => { storeCollapsed(!collapsed); setCollapsed(!collapsed) }

  // Closed after loading: the marker of the entry alone does not open the menu again.
  const [wanted, setWanted] = useState(false)
  const marked = layerOf(location.state)?.layer === 'menu'
  const menu = small && wanted && marked

  const openMenu = () => {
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

  return <div className={`app-shell${collapsed && !small ? ' collapsed' : ''}`}>
    {!small && <aside className="sidebar">
      <SidebarContent control={<IconButton label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} icon={<SidebarIcon />}
        className="quiet collapse-toggle" onClick={toggle} />} />
    </aside>}
    <div className="workspace">
      <MenuContext.Provider value={small ? openMenu : null}>
        <main className="main-content"><AccountProvider><Outlet /></AccountProvider></main>
      </MenuContext.Provider>
      <VoiceAssistant />
    </div>
    {menu && <Dialog labelledBy="menu-title" onClose={closeMenu} onBackdrop={closeMenu} backdropClassName="menu-backdrop" className="menu-card" layer>
      <h2 id="menu-title" className="sr-only">Menu</h2>
      <div className="sidebar">
        <IconButton label="Close menu" icon={<CloseIcon />} className="quiet menu-close" onClick={closeMenu} />
        <SidebarContent onFollow={follow} />
      </div>
    </Dialog>}
  </div>
}

export function NotFound() {
  return <div className="surface empty-state"><div className="page-heading"><MenuButton /><h1>Page not found</h1></div>
    <p>This page does not exist.</p><Link className="button button-primary" to="/calendar">Go to Calendar</Link></div>
}
