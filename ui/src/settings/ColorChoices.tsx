import { colorName } from '../calendar/dayColors'
import { CheckIcon } from '../components/Icons'

/** The colors to choose from, each with its name and an optional note such as who uses it. */
export function ColorChoices({ choices, chosen, onChoose, note, focused }: {
  choices: readonly string[]; chosen: string; onChoose: (color: string) => void
  note?: (color: string) => string
  /** The choice that takes the focus when the dialog opens. */
  focused?: string
}) {
  return <fieldset className="color-choices"><legend>Color</legend>{choices.map(choice => <label key={choice} className="color-choice">
    <input type="radio" name="color" value={choice} checked={chosen === choice} autoFocus={choice === focused} onChange={() => onChoose(choice)} />
    <span className={`choice-swatch member-${choice}`} aria-hidden="true">{chosen === choice && <CheckIcon size={16} />}</span>
    {colorName(choice)}{note?.(choice) && <small> {note(choice)}</small>}</label>)}</fieldset>
}
