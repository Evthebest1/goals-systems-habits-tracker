import { useEffect, useState } from 'react'
import { hasPassword, setPassword, verifyPassword, wipeAllData } from './auth'
import { SetupScreen, LockScreen } from './PasswordScreen'

const LOCK_AFTER_MS = 10 * 60 * 1000
const UNLOCKED_KEY = 'tracker-unlocked'
const HIDDEN_AT_KEY = 'tracker-hidden-at'

type Status = 'loading' | 'setup' | 'locked' | 'unlocked'

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    hasPassword().then((exists) => {
      if (!exists) setStatus('setup')
      else if (sessionStorage.getItem(UNLOCKED_KEY) === '1') setStatus('unlocked')
      else setStatus('locked')
    })
  }, [])

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) {
        sessionStorage.setItem(HIDDEN_AT_KEY, String(Date.now()))
        return
      }
      const hiddenAt = sessionStorage.getItem(HIDDEN_AT_KEY)
      sessionStorage.removeItem(HIDDEN_AT_KEY)
      if (hiddenAt && Date.now() - Number(hiddenAt) >= LOCK_AFTER_MS) {
        sessionStorage.removeItem(UNLOCKED_KEY)
        setStatus((s) => (s === 'unlocked' ? 'locked' : s))
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  async function handleSetup(password: string) {
    await setPassword(password)
    sessionStorage.setItem(UNLOCKED_KEY, '1')
    setStatus('unlocked')
  }

  async function handleUnlock(password: string): Promise<boolean> {
    const ok = await verifyPassword(password)
    if (!ok) return false
    sessionStorage.setItem(UNLOCKED_KEY, '1')
    setStatus('unlocked')
    return true
  }

  async function handleForgot() {
    await wipeAllData()
    sessionStorage.removeItem(UNLOCKED_KEY)
    location.reload()
  }

  if (status === 'loading') {
    return (
      <main className="flex min-h-svh items-center justify-center bg-cream">
        <p className="text-muted">Loading…</p>
      </main>
    )
  }
  if (status === 'setup') return <SetupScreen onSubmit={handleSetup} />
  if (status === 'locked') return <LockScreen onSubmit={handleUnlock} onForgot={handleForgot} />

  return <>{children}</>
}
