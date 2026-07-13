import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

function selectByOptionText(container: HTMLElement, optionText: string): HTMLSelectElement {
  const option = within(container).getByText(optionText, { selector: 'option' }) as HTMLOptionElement
  return option.closest('select') as HTMLSelectElement
}

describe('App smoke test', () => {
  it('creates a system, a linked habit, and a goal, links them, and checks in', async () => {
    render(<App />)

    await waitFor(() => screen.getByRole('navigation'))
    const nav = screen.getByRole('navigation')
    const subTabButton = (name: string) =>
      screen.getAllByRole('button', { name }).find((el) => !nav.contains(el)) as HTMLElement

    fireEvent.click(within(nav).getByRole('button', { name: 'manage' }))

    // --- create a system ---
    fireEvent.click(subTabButton('systems'))
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Morning Routine' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add system' }))
    await waitFor(() => expect(screen.getByText('Morning Routine')).toBeInTheDocument())

    // --- create a habit under that system ---
    fireEvent.click(subTabButton('habits'))
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Meditate' } })
    const habitForm = screen.getByPlaceholderText('Name').closest('form') as HTMLFormElement
    const systemSelect = selectByOptionText(habitForm, 'Morning Routine')
    fireEvent.change(systemSelect, {
      target: { value: (within(habitForm).getByText('Morning Routine', { selector: 'option' }) as HTMLOptionElement).value },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }))
    await waitFor(() => expect(screen.getByText(/Meditate/)).toBeInTheDocument())

    // --- create a goal ---
    fireEvent.click(subTabButton('goals'))
    fireEvent.change(screen.getByPlaceholderText('Title'), { target: { value: 'Build a calm mind' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add goal' }))
    await waitFor(() => expect(screen.getByText('Build a calm mind')).toBeInTheDocument())

    // --- link the system to the goal ---
    const goalItem = screen.getByText('Build a calm mind').closest('li') as HTMLElement
    const systemPicker = selectByOptionText(goalItem, 'Morning Routine')
    fireEvent.change(systemPicker, {
      target: { value: (within(goalItem).getByText('Morning Routine', { selector: 'option' }) as HTMLOptionElement).value },
    })
    const systemPickerRow = systemPicker.closest('div') as HTMLElement
    fireEvent.click(within(systemPickerRow).getByRole('button', { name: 'Link' }))
    await waitFor(() => expect(within(goalItem).getByRole('button', { name: 'unlink' })).toBeInTheDocument())

    // --- check in on the habit today ---
    fireEvent.click(within(nav).getByRole('button', { name: 'today' }))
    await waitFor(() => expect(screen.getByText(/Meditate/)).toBeInTheDocument())
    const habitRow = screen.getByText(/Meditate/).closest('li') as HTMLElement
    fireEvent.click(within(habitRow).getByRole('button', { name: /Mark Meditate done/i }))
    await waitFor(() =>
      expect(within(habitRow).getByRole('button', { name: /Mark Meditate not done/i })).toBeInTheDocument(),
    )

    // --- goal now shows on the Goals screen with a status ---
    fireEvent.click(within(nav).getByRole('button', { name: 'goals' }))
    await waitFor(() => expect(screen.getByText('Build a calm mind')).toBeInTheDocument())
  })
})
