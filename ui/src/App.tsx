import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CALLBACK_PATH } from './auth/authorization'
import { requestedPath } from './auth/returnPath'
import { SessionGate } from './auth/SessionGate'
import { useSession } from './auth/useSession'
import { AppShell, NotFound } from './components/AppShell'
import { CalendarPage } from './pages/CalendarPage'
import { SettingsPage } from './pages/SettingsPage'

/** The callback page and the old sign-in addresses lead on, and leave no entry in the history. */
function SignedInRedirect() {
  const location = useLocation()
  const { returnPath } = useSession()
  return <Navigate to={location.pathname === CALLBACK_PATH ? returnPath : requestedPath(location)} replace />
}

export function AppRoutes() {
  return <Routes>
    <Route element={<SessionGate />}>
      <Route path={CALLBACK_PATH} element={<SignedInRedirect />} />
      <Route path="/login" element={<SignedInRedirect />} />
      <Route path="/register" element={<SignedInRedirect />} />
      {/* Outside the shell, so the old address is replaced at once. */}
      <Route path="/family" element={<Navigate to="/settings" replace />} />
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/calendar" replace />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Route>
  </Routes>
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}
