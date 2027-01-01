import { useState, type CSSProperties } from 'react'
import { accountApi, colors, type DayColors } from '../api/calendar'
import { useAccount } from '../account/context'
import { backgroundKeys, colorName, dayColorStyle, DEFAULT_DAY_COLORS, solids, tones } from '../calendar/dayColors'
import { Dialog } from '../components/Dialog'
import { IconButton } from '../components/IconButton'
import { CheckIcon, CloseIcon, EditIcon, ResetIcon } from '../components/Icons'
import { SectionError } from './SectionError'
import { useTexts } from '../i18n/language'

type State = keyof DayColors
const states: { key: State; day: number }[] = [
  { key: 'past', day: 13 },
  { key: 'today', day: 14 },
  { key: 'coming', day: 15 },
  { key: 'selected', day: 16 },
]
const backgrounds: State[] = ['past', 'today', 'coming']

/** The state that already uses a color as its background, which makes it unavailable here. */
const usedBy = (chosen: DayColors, state: State, color: string) => state === 'selected' ? undefined
  : states.find(other => other.key !== state && backgrounds.includes(other.key) && chosen[other.key] === color)

function Sample({ state }: { state: (typeof states)[number] }) {
  return <span className={`sample sample-${state.key}`} aria-hidden="true"><span className="day-number">{state.day}</span></span>
}

function ColorDialog({ state, chosen, onClose }: { state: (typeof states)[number]; chosen: DayColors; onClose: () => void }) {
  const t = useTexts()
  const { setAccount } = useAccount()
  const [color, setColor] = useState(chosen[state.key])
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const choices: readonly string[] = state.key === 'past' || state.key === 'coming' ? backgroundKeys : colors
  const fallback = DEFAULT_DAY_COLORS[state.key]

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setFailed(false)
    try {
      setAccount(await accountApi.setDayColors({ ...chosen, [state.key]: color }))
      onClose()
    } catch { setFailed(true); setBusy(false) }
  }

  return <Dialog labelledBy="color-title" onClose={onClose}>
    <div className="dialog-header"><h2 id="color-title">{t.settings.dayColors.states[state.key].title}</h2>
      <IconButton label={t.common.close} icon={<CloseIcon />} className="quiet" onClick={onClose} /></div>
    <form onSubmit={event => void save(event)}>
      {failed && <p role="alert" className="error-message">{t.settings.colorFailed}</p>}
      <div className="color-preview" style={dayColorStyle({ ...chosen, [state.key]: color })} aria-hidden="true">
        {states.filter(item => item.key !== 'selected' || state.key === 'selected').map(item => <Sample key={item.key} state={item} />)}</div>
      <fieldset className="color-choices"><legend>{t.common.color}</legend>{choices.map(choice => {
        const other = usedBy(chosen, state.key, choice)
        const swatch = { '--swatch': state.key === 'selected' ? '#fff' : tones[choice], '--dot': solids[choice] ?? tones[choice] } as CSSProperties
        return <label key={choice} className={`color-choice${other ? ' unavailable' : ''}`}>
          <input autoFocus={choice === chosen[state.key]} type="radio" name="day-color" value={choice} checked={color === choice}
            disabled={!!other} onChange={() => setColor(choice)} />
          <span className="tone-swatch" style={swatch} aria-hidden="true"><span>{color === choice && <CheckIcon size={14} />}</span></span>
          {colorName(choice, t)}
          {other && <small> {t.settings.dayColors.states[other.key].used}</small>}
        </label>
      })}</fieldset>
      <div className="dialog-actions">
        <IconButton label={t.settings.dayColors.resetOne} icon={<ResetIcon />} className="quiet reset-one" disabled={color === fallback || !!usedBy(chosen, state.key, fallback)}
          onClick={() => setColor(fallback)} />
        <button type="button" className="button button-secondary" onClick={onClose}>{t.common.cancel}</button>
        <button className="button button-primary" disabled={busy}>{t.common.save}</button>
      </div>
    </form>
  </Dialog>
}

export function DayColorsSection() {
  const t = useTexts()
  const { account, setAccount } = useAccount()
  const [editing, setEditing] = useState<(typeof states)[number] | null>(null)
  const [resetFailed, setResetFailed] = useState(false)
  const chosen = account?.dayColors ?? DEFAULT_DAY_COLORS
  const changed = states.some(state => chosen[state.key] !== DEFAULT_DAY_COLORS[state.key])

  const reset = async () => {
    setResetFailed(false)
    try { setAccount(await accountApi.resetDayColors()) }
    catch { setResetFailed(true) }
  }

  return <section className="surface settings-section" aria-labelledby="colors-heading">
    <header><div><h2 id="colors-heading">{t.settings.dayColors.title}</h2><p>{t.settings.dayColors.hint}</p></div>
      <IconButton label={t.settings.dayColors.resetAll} icon={<ResetIcon />} className="quiet" disabled={!account || !changed} onClick={() => void reset()} /></header>
    {!account ? <SectionError message={t.settings.dayColors.loadFailed} />
      : <ul className="settings-rows" style={dayColorStyle(chosen)}>{states.map(state => <li key={state.key}>
        <Sample state={state} />
        <span className="row-text"><strong>{t.settings.dayColors.states[state.key].label}</strong>
          <small>{t.settings.dayColors.value(colorName(chosen[state.key], t), state.key === 'selected', chosen[state.key] === DEFAULT_DAY_COLORS[state.key])}</small></span>
        <IconButton label={t.settings.dayColors.states[state.key].change} icon={<EditIcon />} className="quiet" onClick={() => setEditing(state)} />
      </li>)}</ul>}
    {resetFailed && <p role="alert" className="error-message">{t.settings.dayColors.resetFailed}</p>}
    {editing && <ColorDialog state={editing} chosen={chosen} onClose={() => setEditing(null)} />}
  </section>
}
