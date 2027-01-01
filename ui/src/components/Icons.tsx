import type { ReactNode } from 'react'

const icon = (path: ReactNode) => function Icon({ size = 20 }: { size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{path}</svg>
}

const cloud = 'M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18Z'
const rainCloud = 'M7 15h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 8.5 3.3 3.3 0 0 0 7 15Z'

export const CalendarIcon = icon(<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>)
export const HomeIcon = icon(<path d="m3 11 9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5" />)
export const SettingsIcon = icon(<><circle cx="12" cy="12" r="3" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /><circle cx="12" cy="12" r="6.5" /></>)
export const SignOutIcon = icon(<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h10" />)
export const BellIcon = icon(<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15L6 16.5ZM10 21h4" />)
export const MenuIcon = icon(<path d="M4 6h16M4 12h16M4 18h16" />)
export const SidebarIcon = icon(<><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></>)
export const UsersIcon = icon(<><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1 6 5.5" /></>)
export const PreviousIcon = icon(<path d="m15 5-7 7 7 7" />)
export const NextIcon = icon(<path d="m9 5 7 7-7 7" />)
export const BackIcon = icon(<path d="M20 12H4m7-7-7 7 7 7" />)
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />)
export const CloseIcon = icon(<path d="M6 6l12 12M18 6 6 18" />)
export const CheckIcon = icon(<path d="m5 12.5 4.5 4.5L19 7" />)
export const MonthIcon = icon(<><rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3 10h18M3 15.5h18M9 10v11M15 10v11" /></>)
export const WeekIcon = icon(<><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16M15 4v16" /></>)
export const AgendaIcon = icon(<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />)
export const TrashIcon = icon(<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />)
export const EditIcon = icon(<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3ZM14.5 7.5l3 3" />)
export const ClockIcon = icon(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>)
export const RepeatIcon = icon(<path d="M20 11a8 8 0 0 0-14-4.5L4 9m0-5v5h5M4 13a8 8 0 0 0 14 4.5L20 15m0 5v-5h-5" />)
export const PinIcon = icon(<><path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>)
export const NoteIcon = icon(<path d="M5 4h14v11l-5 5H5V4Zm9 16v-5h5M9 9h6M9 13h3" />)
export const EndDateIcon = icon(<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M8 15.5h7m-2.5-2.5 2.5 2.5-2.5 2.5" /></>)
export const SearchIcon = icon(<><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></>)
export const ResetIcon = icon(<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5" />)
export const SunIcon = icon(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>)
export const PartlyCloudyIcon = icon(<><path d="M8 4V2.5M3.5 8.5H2M4.6 5.1 3.6 4.1M11.4 5.1l1-1M5 11a3.5 3.5 0 0 1 6-4" /><path d="M9 20h8a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.2A2.9 2.9 0 0 0 9 20Z" /></>)
export const CloudIcon = icon(<path d={cloud} />)
export const FogIcon = icon(<path d="M4 9h16M3 13h14M7 17h14" />)
export const RainIcon = icon(<><path d={rainCloud} /><path d="m8 18-1 3M13 18l-1 3M18 18l-1 3" /></>)
export const SnowIcon = icon(<><path d={rainCloud} /><path d="M8 19h.01M12 21h.01M16 19h.01" /></>)
export const StormIcon = icon(<><path d={rainCloud} /><path d="m12 15-2 4h4l-2 4" /></>)
