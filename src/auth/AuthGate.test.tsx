import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AuthGate } from './AuthGate'
import { hasPassword, wipeAllData } from './auth'

afterEach(async () => {
  sessionStorage.clear()
  await wipeAllData()
})

async function setupPassword() {
  render(
    <AuthGate>
      <p>App content</p>
    </AuthGate>,
  )
  await waitFor(() => screen.getByText('Set a password'))
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'hunter22' } })
  fireEvent.change(screen.getByPlaceholderText('Confirm password'), { target: { value: 'hunter22' } })
  fireEvent.click(screen.getByRole('button', { name: 'Set password' }))
  await waitFor(() => screen.getByText('App content'))
  cleanup()
}

describe('AuthGate', () => {
  it('shows setup on first run, then unlocks into the app after setting a password', async () => {
    render(
      <AuthGate>
        <p>App content</p>
      </AuthGate>,
    )

    await waitFor(() => screen.getByText('Set a password'))
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'hunter22' } })
    fireEvent.change(screen.getByPlaceholderText('Confirm password'), { target: { value: 'hunter22' } })
    fireEvent.click(screen.getByRole('button', { name: 'Set password' }))

    await waitFor(() => expect(screen.getByText('App content')).toBeInTheDocument())
  })

  it('locks on a fresh session once a password exists, and rejects the wrong one', async () => {
    await setupPassword()

    // simulate a fresh session (no sessionStorage unlock flag) with the password already set
    sessionStorage.clear()
    render(
      <AuthGate>
        <p>App content</p>
      </AuthGate>,
    )
    await waitFor(() => screen.getByText('Enter password'))

    const passwordInput = screen.getByPlaceholderText('Password')
    fireEvent.change(passwordInput, { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: 'Unlock' }))
    await waitFor(() => expect(screen.getByText('Wrong password.')).toBeInTheDocument())

    fireEvent.change(passwordInput, { target: { value: 'hunter22' } })
    fireEvent.click(screen.getByRole('button', { name: 'Unlock' }))
    await waitFor(() => expect(screen.getByText('App content')).toBeInTheDocument())
  })

  it('forgot password wipes data and returns to setup', async () => {
    const originalLocation = window.location
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, reload: () => {} },
    })
    await setupPassword()

    sessionStorage.clear()
    render(
      <AuthGate>
        <p>App content</p>
      </AuthGate>,
    )
    await waitFor(() => screen.getByText('Enter password'))
    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }))
    await waitFor(() => screen.getByText(/permanently erase/))
    fireEvent.click(screen.getByRole('button', { name: /Yes, erase everything/ }))
    await waitFor(async () => expect(await hasPassword()).toBe(false))

    Object.defineProperty(window, 'location', { configurable: true, value: originalLocation })
  })
})
