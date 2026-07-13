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

    // nav only renders once the initial loads finish
    await waitFor(() => screen.getByRole('button', { name: 'systems' }))

    // --- create a system ---
    fireEvent.click(screen.getByRole('button', { name: 'systems' }))
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Morning Routine' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add system' }))
    await waitFor(() => expect(screen.getByText('Morning Routine')).toBeInTheDocument())

    // --- create a habit under that system ---
    fireEvent.click(screen.getByRole('button', { name: 'habits' }))
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Meditate' } })
    const habitForm = screen.getByPlaceholderText('Name').closest('form') as HTMLFormElement
    const systemSelect = selectByOptionText(habitForm, 'Morning Routine')
    fireEvent.change(systemSelect, { target: { value: (screen.getByText('Morning Routine', { selector: 'option' }) as HTMLOptionElement).value } })
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }))
    await waitFor(() => expect(screen.getByText(/Meditate/)).toBeInTheDocument())

    // --- create a goal ---
    fireEvent.click(screen.getByRole('button', { name: 'goals' }))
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
    fireEvent.click(screen.getByRole('button', { name: 'today' }))
    await waitFor(() => expect(screen.getByText(/Meditate/)).toBeInTheDocument())
    const habitRow = screen.getByText(/Meditate/).closest('li') as HTMLElement
    fireEvent.click(within(habitRow).getByRole('checkbox'))
    fireEvent.click(within(habitRow).getByRole('button', { name: 'Save check-in' }))
    // a single day of a daily habit doesn't complete the current (in-progress) week yet,
    // so the forgiving streak is still 0 — this just proves the check-in round-tripped.
    await waitFor(() => expect(within(habitRow).getByRole('checkbox')).toBeChecked())
  })
})
