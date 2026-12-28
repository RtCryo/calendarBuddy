import { useState, type CSSProperties } from 'react'
import { accountApi, colors, type DayColors } from '../api/calendar'
import { useAccount } from '../account/context'
import { backgroundKeys, colorName, dayColorStyle, DEFAULT_DAY_COLORS, solids, tones } from '../calendar/dayColors'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { CheckIcon, CloseIcon, EditIcon, ResetIcon } from '../components/Icons'
import { SectionError } from './SectionError'

type State = keyof DayColors
const states: { key: State; label: string; title: string; day: number }[] = [
  { key: 'past', label: 'Past days', title: 'Color for past days', day: 13 },
  { key: 'today', label: 'Today', title: 'Color for today', day: 14 },
  { key: 'coming', label: 'Coming days', title: 'Color for coming days', day: 15 },
  { key: 'selected', label: 'Selected day', title: 'Color for the selected day', day: 16 },
]
const backgrounds: State[] = ['past', 'today', 'coming']

/** The state that already uses a color as its background, which makes it unavailable here. */
const usedBy = (chosen: DayColors, state: State, color: string) => state === 'selected' ? undefined
  : states.find(other => other.key !== state && backgrounds.includes(other.key) && chosen[other.key] === color)

function Sample({ state }: { state: (typeof states)[number] }) {
  return <span className={`sample sample-${state.key}`} aria-hidden="true"><span className="day-number">{state.day}</span></span>
}

function ColorDialog({ state, chosen, onClose }: { state: (typeof states)[number]; chosen: DayColors; onClose: () => void }) {
  const { setAccount } = useAccount()
  const [color, setColor] = useState(chosen[state.key])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const choices: readonly string[] = state.key === 'past' || state.key === 'coming' ? backgroundKeys : colors
  const fallback = DEFAULT_DAY_COLORS[state.key]

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      setAccount(await accountApi.setDayColors({ ...chosen, [state.key]: color }))
      onClose()
    } catch { setError('The color could not be saved. Try again.'); setBusy(false) }
  }

  return <Dialog labelledBy="color-title" onClose={onClose}>
    <div className="dialog-header"><h2 id="color-title">{state.title}</h2>
      <IconButton label="Close" icon={<CloseIcon />} className="quiet" onClick={onClose} /></div>
    <form onSubmit={event => void save(event)}>
      {error && <p role="alert" className="error-message">{error}</p>}
      <div className="color-preview" style={dayColorStyle({ ...chosen, [state.key]: color })} aria-hidden="true">
        {states.filter(item => item.key !== 'selected' || state.key === 'selected').map(item => <Sample key={item.key} state={item} />)}</div>
      <fieldset className="color-choices"><legend>Color</legend>{choices.map(choice => {
        const other = usedBy(chosen, state.key, choice)
        const swatch = { '--swatch': state.key === 'selected' ? '#fff' : tones[choice], '--dot': solids[choice] ?? tones[choice] } as CSSProperties
        return <label key={choice} className={`color-choice${other ? ' unavailable' : ''}`}>
          <input autoFocus={choice === chosen[state.key]} type="radio" name="day-color" value={choice} checked={color === choice}
            disabled={!!other} onChange={() => setColor(choice)} />
          <span className="tone-swatch" style={swatch} aria-hidden="true"><span>{color === choice && <CheckIcon size={14} />}</span></span>
          {colorName(choice)}
          {other && <small> Used by {other.label.toLowerCase()}</small>}
        </label>
      })}</fieldset>
      <div className="dialog-actions">
        <IconButton label="Reset to default" icon={<ResetIcon />} className="quiet reset-one" disabled={color === fallback || !!usedBy(chosen, state.key, fallback)}
          onClick={() => setColor(fallback)} />
        <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
        <button className="button button-primary" disabled={busy}>Save</button>
      </div>
    </form>
  </Dialog>
}

export function DayColorsSection() {
  const { account, setAccount } = useAccount()
  const [editing, setEditing] = useState<(typeof states)[number] | null>(null)
  const [error, setError] = useState('')
  const chosen = account?.dayColors ?? DEFAULT_DAY_COLORS
  const changed = states.some(state => chosen[state.key] !== DEFAULT_DAY_COLORS[state.key])

  const reset = async () => {
    setError('')
    try { setAccount(await accountApi.resetDayColors()) }
    catch { setError('The colors could not be reset. Try again.') }
  }

  return <section className="surface settings-section" aria-labelledby="colors-heading">
    <header><div><h2 id="colors-heading">Day colors</h2><p>The same on every device of the family.</p></div>
      <IconButton label="Reset all colors" icon={<ResetIcon />} className="quiet" disabled={!account || !changed} onClick={() => void reset()} /></header>
    {!account ? <SectionError message="The day colors could not be loaded." />
      : <ul className="settings-rows" style={dayColorStyle(chosen)}>{states.map(state => <li key={state.key}>
        <Sample state={state} />
        <span className="row-text"><strong>{state.label}</strong>
          <small>{colorName(chosen[state.key])}{state.key === 'selected' ? ' frame' : ''}{chosen[state.key] === DEFAULT_DAY_COLORS[state.key] ? ', default' : ''}</small></span>
        <IconButton label={`Change ${state.title.replace('Color', 'color')}`} icon={<EditIcon />} className="quiet" onClick={() => setEditing(state)} />
      </li>)}</ul>}
    {error && <p role="alert" className="error-message">{error}</p>}
    {editing && <ColorDialog state={editing} chosen={chosen} onClose={() => setEditing(null)} />}
  </section>
}
