import { colorName } from '../calendar/dayColors'
import { CheckIcon } from '../components/Icons'
import { useTexts } from '../i18n/language'

/** The colors to choose from, each with its name and an optional note such as who uses it. */
export function ColorChoices({ choices, chosen, onChoose, note, focused }: {
  choices: readonly string[]; chosen: string; onChoose: (color: string) => void
  note?: (color: string) => string
  /** The choice that takes the focus when the dialog opens. */
  focused?: string
}) {
  const t = useTexts()
  return <fieldset className="color-choices"><legend>{t.common.color}</legend>{choices.map(choice => <label key={choice} className="color-choice">
    <input type="radio" name="color" value={choice} checked={chosen === choice} autoFocus={choice === focused} onChange={() => onChoose(choice)} />
    <span className={`choice-swatch member-${choice}`} aria-hidden="true">{chosen === choice && <CheckIcon size={16} />}</span>
    {colorName(choice, t)}{note?.(choice) && <small> {note(choice)}</small>}</label>)}</fieldset>
}
