import { useContext, useId } from 'react'
import { IconButton } from './IconButton'
import { MenuIcon } from './Icons'
import { MenuContext } from './menuContext'
import { useTexts } from '../i18n/language'

export function MenuButton() {
  const t = useTexts()
  const menu = useContext(MenuContext)
  const id = useId()
  if (!menu) return null
  const { open, messages } = menu
  return <IconButton label={t.shell.openMenu} className="quiet menu-button" aria-haspopup="dialog" aria-describedby={messages ? id : undefined} onClick={open}
    icon={<><MenuIcon />{messages > 0 && <b id={id} className="count-badge">{messages}{' '}<span className="sr-only">{t.shell.messageWord(messages)}</span></b>}</>} />
}
