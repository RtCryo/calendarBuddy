import { useContext } from 'react'
import { IconButton } from './IconButton'
import { MenuIcon } from './Icons'
import { MenuContext } from './menuContext'

export function MenuButton() {
  const open = useContext(MenuContext)
  return open && <IconButton label="Open menu" icon={<MenuIcon />} className="quiet menu-button" aria-haspopup="dialog" onClick={open} />
}
