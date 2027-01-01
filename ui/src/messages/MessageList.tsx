import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { IconButton } from '../components/IconButton'
import { BackIcon, BellIcon, CloseIcon } from '../components/Icons'
import type { Message } from './useMessages'
import { useTexts } from '../i18n/language'

/** Takes the place of the navigation in the sidebar or the menu. */
export function MessageList({ messages, onDismiss, onBack, link }: {
  messages: Message[]; onDismiss: (id: string) => void; onBack: () => void
  link: (to: string) => { replace: boolean; onClick: (event: React.MouseEvent) => void }
}) {
  const t = useTexts()
  const heading = useRef<HTMLHeadingElement>(null)
  return <section className="messages" aria-labelledby="messages-title">
    <header><IconButton label={t.messages.back} icon={<BackIcon />} className="quiet" onClick={onBack} autoFocus />
      <h2 id="messages-title" ref={heading} tabIndex={-1}>{t.shell.messages}</h2></header>
    {messages.length === 0 ? <div className="messages-none"><BellIcon size={24} /><p>{t.messages.none}</p></div>
      : <ul>{messages.map(({ id, to }) => { const { title, text, action } = t.messages[id]; return <li key={id}>
        <h3>{title}</h3><p>{text}</p>
        <Link to={to} {...link(to)}>{action}</Link>
        {/* The pressed button goes with its message, so the focus moves to the heading. */}
        <IconButton label={t.messages.dismiss(title)} icon={<CloseIcon size={16} />} className="quiet" onClick={() => { onDismiss(id); heading.current?.focus() }} />
      </li> })}</ul>}
  </section>
}
