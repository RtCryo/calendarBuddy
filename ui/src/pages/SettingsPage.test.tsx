import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { accountApi, calendarApi, familyApi, type Account } from '../api/calendar'
import { AccountProvider, AccountReady } from '../account/AccountProvider'
import { setLanguage } from '../i18n/language'
import { announceDataChanged } from '../voice/changes'
import { SettingsPage } from './SettingsPage'

const defaults = { past: 'gray', today: 'indigo', coming: 'white', selected: 'indigo' }
const account: Account = { email: 'family@example.com', timeZone: 'Europe/Berlin', weatherPlace: null, dayColors: defaults }

beforeEach(() => {
  vi.spyOn(familyApi, 'list').mockResolvedValue([{ id: 1, name: 'Anna', color: 'coral' }])
  vi.spyOn(calendarApi, 'range').mockResolvedValue([])
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); setLanguage('en'); localStorage.clear() })

const open = (value: Account = account) => {
  vi.spyOn(accountApi, 'get').mockResolvedValue(value)
  render(<AccountProvider><AccountReady><SettingsPage /></AccountReady></AccountProvider>)
}
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const radio = (name: string | RegExp) => screen.getByRole('radio', { name })

it('shows the members, the place, the time zone, and the four day colors', async () => {
  open()
  expect(await screen.findByText('Anna')).toBeInTheDocument()
  expect(screen.getByText('No weather place')).toBeInTheDocument()
  expect(button('Choose a place')).toBeInTheDocument()
  expect(screen.getByText('Europe/Berlin')).toBeInTheDocument()
  for (const text of ['Gray, default', 'Indigo, default', 'White, default', 'Indigo frame, default']) expect(screen.getByText(text)).toBeInTheDocument()
  expect(button('Reset all colors')).toBeDisabled()
})

it('changes and removes the weather place', async () => {
  const remove = vi.spyOn(accountApi, 'clearWeatherPlace').mockResolvedValue(account)
  open({ ...account, weatherPlace: { name: 'Berlin, Germany', latitude: 52.52, longitude: 13.41 } })
  expect(await screen.findByText('Berlin, Germany')).toBeInTheDocument()
  await userEvent.click(button('Change weather place'))
  expect(screen.getByRole('dialog', { name: 'Weather place' })).toBeInTheDocument()
  await userEvent.click(button('Close'))
  await userEvent.click(button('Remove weather place'))
  expect(remove).toHaveBeenCalled()
  expect(await screen.findByText('No weather place')).toBeInTheDocument()
})

it('keeps the other sections when the account cannot be loaded, and retries', async () => {
  const get = vi.spyOn(accountApi, 'get').mockRejectedValueOnce(new Error('offline')).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(account)
  render(<AccountProvider><AccountReady><SettingsPage /></AccountReady></AccountProvider>)
  expect(await screen.findByText('Anna')).toBeInTheDocument()
  expect(screen.getAllByRole('alert')).toHaveLength(5)
  await userEvent.click(screen.getAllByRole('button', { name: 'Retry' })[0])
  expect(await screen.findByText('Europe/Berlin')).toBeInTheDocument()
  expect(get).toHaveBeenCalledTimes(3)
})

it('saves the pause after which the day closes and keeps the old one when that fails', async () => {
  const save = vi.spyOn(accountApi, 'setDayPanelSeconds')
    .mockResolvedValueOnce({ ...account, dayPanelSeconds: 120 }).mockRejectedValueOnce(new Error('offline'))
  open()
  const select = await screen.findByLabelText('Show time and weather after')
  expect(select).toHaveValue('60')
  await userEvent.selectOptions(select, '2 minutes')
  expect(save).toHaveBeenCalledWith(120)
  await waitFor(() => expect(select).toHaveValue('120'))
  await userEvent.selectOptions(select, 'Never')
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be saved')
  expect(select).toHaveValue('120')
})

it('changes the color of general appointments with the keyboard and names the members who use a color', async () => {
  const save = vi.spyOn(accountApi, 'setGeneralColor').mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ ...account, generalColor: 'indigo' })
  open()
  const change = await screen.findByRole('button', { name: 'Change color for general appointments' })
  const row = change.closest('li')!
  expect(row).toHaveTextContent('General')
  expect(row).toHaveTextContent('graphite')
  expect(row.previousElementSibling).toHaveTextContent('Anna')
  expect(within(row).getAllByRole('button')).toHaveLength(1)
  change.focus()
  await userEvent.keyboard('{Enter}')
  const dialog = screen.getByRole('dialog', { name: 'Color for general appointments' })
  expect(within(dialog).getAllByRole('radio').map(choice => (choice as HTMLInputElement).value))
    .toEqual(['graphite', 'indigo', 'teal', 'coral', 'rose', 'amber', 'sky', 'violet', 'slate'])
  expect(radio(/^Coral\s*Used by Anna$/)).toBeEnabled()
  expect(radio('Graphite')).toBeChecked()
  expect(radio('Graphite')).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}{Enter}')
  expect(save).toHaveBeenCalledWith('indigo')
  expect(await within(dialog).findByRole('alert')).toHaveTextContent('could not be saved')
  expect(row).toHaveTextContent('graphite')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(row).toHaveTextContent('indigo'))
  await waitFor(() => expect(change).toHaveFocus())
})

it('keeps a saved color when an older answer arrives after it', async () => {
  vi.spyOn(accountApi, 'setGeneralColor').mockResolvedValue({ ...account, generalColor: 'indigo' })
  open()
  const change = await screen.findByRole('button', { name: 'Change color for general appointments' })
  let answer!: (value: Account) => void
  vi.mocked(accountApi.get).mockImplementationOnce(() => new Promise(resolve => { answer = resolve }))
  act(() => announceDataChanged())
  await userEvent.click(change)
  await userEvent.click(radio('Indigo'))
  await userEvent.click(button('Save'))
  await waitFor(() => expect(change.closest('li')).toHaveTextContent('indigo'))
  await act(async () => answer({ ...account, generalColor: 'graphite' }))
  expect(change.closest('li')).toHaveTextContent('indigo')
})

it('offers the color of general appointments to a family without members, but graphite to nobody else', async () => {
  vi.mocked(familyApi.list).mockResolvedValue([])
  open({ ...account, generalColor: 'teal' })
  expect(await screen.findByText('Members let you assign appointments to a person.')).toBeInTheDocument()
  expect(button('Change color for general appointments').closest('li')).toHaveTextContent('teal')
  await userEvent.click(button('Change color for general appointments'))
  expect(radio('Teal')).toBeChecked()
  await userEvent.click(button('Close'))
  await userEvent.click(button('Add your first member'))
  expect(screen.getAllByRole('radio')).toHaveLength(8)
  expect(screen.queryByRole('radio', { name: 'Graphite' })).not.toBeInTheDocument()
})

it('saves a color for today and shows it as chosen', async () => {
  const save = vi.spyOn(accountApi, 'setDayColors').mockResolvedValue({ ...account, dayColors: { ...defaults, today: 'teal' } })
  open()
  await userEvent.click(await screen.findByRole('button', { name: 'Change color for today' }))
  const dialog = screen.getByRole('dialog', { name: 'Color for today' })
  expect(within(dialog).getAllByRole('radio')).toHaveLength(8)
  expect(radio('Indigo')).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  expect(radio('Teal')).toBeChecked()
  expect(dialog.querySelector<HTMLElement>('.color-preview')!.style.getPropertyValue('--today-accent')).toBe('#116653')
  await userEvent.click(button('Save'))
  expect(save).toHaveBeenCalledWith({ ...defaults, today: 'teal' })
  expect(await screen.findByText('Teal')).toBeInTheDocument()
})

it('shows a color another day state uses as unavailable and says by which', async () => {
  open()
  await userEvent.click(await screen.findByRole('button', { name: 'Change color for coming days' }))
  expect(screen.getAllByRole('radio')).toHaveLength(10)
  expect(radio(/^Gray\s*Used by past days$/)).toBeDisabled()
  expect(radio(/^Indigo\s*Used by today$/)).toBeDisabled()
  expect(radio('Teal')).toBeEnabled()
})

it('offers every member color for the frame and resets one color only when its default is free', async () => {
  open({ ...account, dayColors: { past: 'teal', today: 'indigo', coming: 'gray', selected: 'rose' } })
  await userEvent.click(await screen.findByRole('button', { name: 'Change color for past days' }))
  expect(button('Reset to default')).toBeDisabled()
  await userEvent.click(button('Close'))
  await userEvent.click(button('Change color for the selected day'))
  expect(screen.getAllByRole('radio').every(choice => !(choice as HTMLInputElement).disabled)).toBe(true)
  await userEvent.click(button('Reset to default'))
  expect(radio('Indigo')).toBeChecked()
})

it('resets all colors', async () => {
  const reset = vi.spyOn(accountApi, 'resetDayColors').mockResolvedValue(account)
  open({ ...account, dayColors: { past: 'teal', today: 'rose', coming: 'white', selected: 'rose' } })
  await userEvent.click(await screen.findByRole('button', { name: 'Reset all colors' }))
  expect(reset).toHaveBeenCalled()
  expect(await screen.findByText('Gray, default')).toBeInTheDocument()
})

it('changes a color with the keyboard alone, in a named dialog, group, and choices', async () => {
  const save = vi.spyOn(accountApi, 'setDayColors').mockResolvedValue({ ...account, dayColors: { ...defaults, past: 'teal' } })
  open()
  const change = await screen.findByRole('button', { name: 'Change color for past days' })
  change.focus()
  await userEvent.keyboard('{Enter}')
  const dialog = screen.getByRole('dialog', { name: 'Color for past days' })
  expect(within(dialog).getByRole('group', { name: 'Color' })).toBeInTheDocument()
  for (const choice of within(dialog).getAllByRole('radio')) expect(choice).toHaveAccessibleName()
  expect(radio('Gray')).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}{Enter}')
  expect(save).toHaveBeenCalledWith({ ...defaults, past: expect.not.stringMatching(/^gray$/) })
  await waitFor(() => expect(change).toHaveFocus())
})

it('keeps the keyboard focus in the family section after adding and removing a member', async () => {
  const list = vi.mocked(familyApi.list)
  const anna = { id: 1, name: 'Anna', color: 'coral' }
  const ben = { id: 2, name: 'Ben', color: 'indigo' }
  vi.spyOn(familyApi, 'create').mockImplementation(async () => { list.mockResolvedValue([anna, ben]); return ben })
  vi.spyOn(familyApi, 'impact').mockResolvedValue({ deleteCount: 0, unlinkCount: 0 })
  vi.spyOn(familyApi, 'remove').mockImplementation(async () => { list.mockResolvedValue([anna]); return { deleteCount: 0, unlinkCount: 0 } })
  open()
  await screen.findByText('Anna')
  button('Add member').focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard('Ben{Enter}')
  await waitFor(() => expect(button('Add member')).toHaveFocus())
  button('Remove Ben').focus()
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(button('Remove member')).toBeEnabled())
  button('Remove member').focus()
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Family' })).toHaveFocus())
})

it('saves the language from the keyboard, changes the page at once, and keeps the focus', async () => {
  const save = vi.spyOn(accountApi, 'setLanguage').mockResolvedValue({ ...account, language: 'de' })
  open()
  const select = await screen.findByRole('combobox', { name: 'Language of the calendar' })
  expect(within(select).getAllByRole('option').map(option => option.textContent)).toEqual(['English', 'Deutsch'])
  expect(select).toHaveValue('en')
  while (document.activeElement !== select) await userEvent.tab()
  await userEvent.selectOptions(select, 'Deutsch')
  expect(save).toHaveBeenCalledWith('de')
  expect(await screen.findByRole('heading', { name: 'Einstellungen' })).toBeInTheDocument()
  expect(screen.getByRole('combobox', { name: 'Sprache des Kalenders' })).toBe(select)
  expect(select).toHaveFocus()
  expect(within(select).getByRole('option', { name: 'English' })).toBeInTheDocument()
})

it('keeps the language and says so in it when saving fails', async () => {
  vi.spyOn(accountApi, 'setLanguage').mockRejectedValue(new Error('offline'))
  open()
  const select = await screen.findByRole('combobox', { name: 'Language of the calendar' })
  await userEvent.selectOptions(select, 'Deutsch')
  expect(await screen.findByRole('alert')).toHaveTextContent('The language could not be saved. Try again.')
  expect(select).toHaveValue('en')
  expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument()
})

it('takes over a language chosen on another device with the next refresh', async () => {
  open()
  const select = await screen.findByRole('combobox', { name: 'Language of the calendar' })
  vi.mocked(accountApi.get).mockResolvedValue({ ...account, language: 'de' })
  await act(async () => announceDataChanged())
  expect(screen.getByRole('heading', { name: 'Einstellungen' })).toBeInTheDocument()
  expect(select).toHaveValue('de')
})
