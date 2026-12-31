import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { AccountProvider } from '../account/AccountProvider'
import { useSession } from '../auth/useSession'
import { SignOutButton } from '../auth/SignOutButton'
import { VoiceAssistant } from '../voice/VoiceAssistant'
import { IconButton } from './IconButton'
import { CalendarIcon, HomeIcon, SettingsIcon, SidebarIcon } from './Icons'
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

export function AppShell() {
  const { email } = useSession()
  useRefreshWhileVisible()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const toggle = () => { storeCollapsed(!collapsed); setCollapsed(!collapsed) }
  return <div className={`app-shell${collapsed ? ' collapsed' : ''}`}>
    <aside className="sidebar">
      <NavLink to="/calendar" className="brand" aria-label="calendarBuddy home">
        <span className="brand-mark" aria-hidden="true"><CalendarIcon /></span>
        <span className="brand-name">calendar<span>Buddy</span></span></NavLink>
      <p className="nav-caption">Workspace</p>
      <nav className="workspace-nav" aria-label="Main navigation">
        {destinations.map(({ to, label, Icon }) => <NavLink key={to} to={to} title={label}
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><Icon /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-foot">
        {email && <span className="profile-email" title={email}>{email}</span>}
        <SignOutButton />
        <IconButton label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} icon={<SidebarIcon />} className="quiet collapse-toggle" onClick={toggle} />
      </div>
    </aside>
    <div className="workspace">
      <main className="main-content"><AccountProvider><Outlet /></AccountProvider></main>
      <VoiceAssistant />
    </div>
  </div>
}

export function NotFound() {
  return <div className="surface empty-state"><h1>Page not found</h1><p>This page does not exist.</p>
    <Link className="button button-primary" to="/calendar">Go to Calendar</Link></div>
}
