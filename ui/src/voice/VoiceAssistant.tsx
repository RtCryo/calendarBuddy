import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { currentToken, renew } from '../auth/session'
import { announceConversation, announceDataChanged } from './changes'

/** voiceBuddy's widget, served on this origin through the `/voice/` proxy. */
const SCRIPT = '/voice/widget.js'
const TAG = 'homebuddy-voice'

type VoiceElement = HTMLElement & {
  register: (options: {
    contract: number
    product: string
    getToken: () => string | null
    getView: () => unknown
    pageActions: { name: string; description: string; parameters: object; run: (args: Record<string, unknown>) => void }[]
    onChanged: (products: string[]) => void
    onUnauthorized: () => void
    /** An older voiceBuddy does not call it. */
    onConversation: (active: boolean) => void
  }) => void
}

const VIEWS = ['month', 'week', 'agenda']

/** Without voiceBuddy the script fails to load, the element never appears, and nothing else changes. */
function loadWidget() {
  if (customElements.get(TAG) || document.querySelector(`script[src="${SCRIPT}"]`)) return
  const script = document.createElement('script')
  script.type = 'module'
  script.src = SCRIPT
  script.onerror = () => script.remove()
  document.head.append(script)
}

/** The voice control of signed-in pages (root capability homebuddy-voice). */
export function VoiceAssistant() {
  const host = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const current = useRef({ location, navigate })
  useEffect(() => { current.current = { location, navigate } })

  useEffect(() => {
    let live = true
    let element: VoiceElement | undefined

    const showCalendar = ({ date, view, member }: Record<string, unknown>) => {
      const { pathname, search } = current.current.location
      const params = new URLSearchParams(pathname === '/calendar' ? search : '')
      if (date !== undefined) {
        if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Not a date')
        params.set('date', date)
        // The shown period follows the date, and the day opens.
        params.delete('at')
        params.set('day', 'open')
      // Without a date, switching to the agenda closes the day.
      } else if (view === 'agenda' && params.get('view') !== 'agenda') params.delete('day')
      if (typeof view === 'string' && VIEWS.includes(view)) params.set('view', view)
      if (typeof member === 'number') {
        if (member > 0) params.set('member', String(member))
        else params.delete('member')
      }
      void current.current.navigate({ pathname: '/calendar', search: params.toString() })
    }

    loadWidget()
    void customElements.whenDefined(TAG).then(() => {
      if (!live || !host.current) return
      element = document.createElement(TAG) as VoiceElement
      element.register({
        contract: 1,
        product: 'calendarbuddy',
        getToken: currentToken,
        getView: () => {
          const { pathname, search } = current.current.location
          return { page: pathname.slice(1), ...Object.fromEntries(new URLSearchParams(search)) }
        },
        pageActions: [{
          name: 'show_calendar',
          description: 'Open the calendar page at a date, in a view, or for one family member. Omitted values stay as they are.',
          parameters: {
            type: 'object',
            properties: {
              date: { type: 'string', description: 'A date as YYYY-MM-DD' },
              view: { type: 'string', enum: VIEWS },
              member: { type: 'integer', description: 'A family member id, or 0 for the whole family' },
            },
            additionalProperties: false,
          },
          run: showCalendar,
        }],
        onChanged: products => { if (products.includes('calendarbuddy')) announceDataChanged() },
        // Signing in again follows only when authBuddy refuses the renewal.
        onUnauthorized: () => void renew(),
        onConversation: announceConversation,
      })
      host.current.append(element)
    })
    return () => {
      live = false
      element?.remove()
      announceConversation(false)
    }
  }, [])

  // The widget's labels are English whatever language the page has.
  return <div ref={host} lang="en" />
}
