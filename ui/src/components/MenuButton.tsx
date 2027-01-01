import { useContext, useId } from 'react'
import { IconButton } from './IconButton'
import { MenuIcon } from './Icons'
import { MenuContext } from './menuContext'

export function MenuButton() {
  const menu = useContext(MenuContext)
  const id = useId()
  if (!menu) return null
  const { open, messages } = menu
  return <IconButton label="Open menu" className="quiet menu-button" aria-haspopup="dialog" aria-describedby={messages ? id : undefined} onClick={open}
    icon={<><MenuIcon />{messages > 0 && <b id={id} className="count-badge">{messages}{' '}<span className="sr-only">{messages === 1 ? 'message' : 'messages'}</span></b>}</>} />
}
