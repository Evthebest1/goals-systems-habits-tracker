import { useState } from 'react'

const inputClass =
  'w-full rounded-xl border border-sand bg-surface px-4 py-2 text-charcoal placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-terracotta/40'
const buttonClass = 'w-full rounded-xl bg-terracotta py-2 font-medium text-surface disabled:opacity-50'

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-cream px-4">
      <div className="w-full max-w-xs">
        <h1 className="mb-6 text-center text-2xl">{title}</h1>
        {children}
      </div>
    </main>
  )
}

export function SetupScreen({ onSubmit }: { onSubmit: (password: string) => Promise<void> }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 4) {
      setError('Use at least 4 characters.')
      return
    }
    if (password !== confirm) {
      setError("Passwords don't match.")
      return
    }
    setBusy(true)
    await onSubmit(password)
  }

  return (
    <Shell title="Set a password">
      <p className="mb-4 text-center text-sm text-muted">
        This unlocks the app on this device. There's no account recovery — if you forget it, you'll have to
        wipe local data and start over.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="password"
          autoFocus
          placeholder="Password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          type="password"
          placeholder="Confirm password"
          className={inputClass}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {error && <p className="text-sm text-terracotta">{error}</p>}
        <button type="submit" className={buttonClass} disabled={busy}>
          Set password
        </button>
      </form>
    </Shell>
  )
}

export function LockScreen({
  onSubmit,
  onForgot,
}: {
  onSubmit: (password: string) => Promise<boolean>
  onForgot: () => Promise<void>
}) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [confirmingWipe, setConfirmingWipe] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    const ok = await onSubmit(password)
    setBusy(false)
    if (!ok) {
      setError('Wrong password.')
      setPassword('')
    }
  }

  if (confirmingWipe) {
    return (
      <Shell title="Forgot password">
        <p className="mb-4 text-center text-sm text-muted">
          There's no way to recover the old password. Continuing will permanently erase every goal, system,
          habit, and check-in on this device, then let you set a new password.
        </p>
        <div className="flex flex-col gap-3">
          <button type="button" className={buttonClass} onClick={() => onForgot()}>
            Yes, erase everything and start over
          </button>
          <button
            type="button"
            className="w-full rounded-xl border border-sand py-2 text-charcoal"
            onClick={() => setConfirmingWipe(false)}
          >
            Cancel
          </button>
        </div>
      </Shell>
    )
  }

  return (
    <Shell title="Enter password">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="password"
          autoFocus
          placeholder="Password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-terracotta">{error}</p>}
        <button type="submit" className={buttonClass} disabled={busy}>
          Unlock
        </button>
        <button
          type="button"
          className="text-center text-sm text-muted underline"
          onClick={() => setConfirmingWipe(true)}
        >
          Forgot password?
        </button>
      </form>
    </Shell>
  )
}
