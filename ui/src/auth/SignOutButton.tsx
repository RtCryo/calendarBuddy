import { useNavigate } from 'react-router-dom'
import { IconButton } from '../components/IconButton'
import { SignOutIcon } from '../components/Icons'
import { clearSession } from './storage'

export function SignOutButton() {
  const navigate = useNavigate()
  return <IconButton label="Sign out" icon={<SignOutIcon />} className="quiet sign-out"
    onClick={() => { clearSession(); navigate('/login', { replace: true }) }} />
}
