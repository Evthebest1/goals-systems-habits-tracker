import { useEffect, useState } from 'react'
import { enablePushNotifications, isPushEnabled, pushSupported } from '../push/client'

export function NotificationsPanel() {
  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    isPushEnabled().then(setEnabled)
  }, [])

  async function handleEnable() {
    setBusy(true)
    setError('')
    const ok = await enablePushNotifications()
    setBusy(false)
    if (!ok) {
      setError(
        pushSupported()
          ? "Permission was denied — you can turn it on later from your browser or phone's notification settings."
          : 'Push notifications aren’t supported in this browser.',
      )
      return
    }
    setEnabled(true)
  }

  return (
    <section>
      <h2 className="mb-2">Notifications</h2>
      <p className="text-sm text-muted">
        Get a nudge when a habit is about to break its streak, and when your weekly AI review is ready. To
        make this work while the app is closed, a small derived summary — just habit names at risk and
        whether a review is due, never your notes or goal details — is sent to the server each time you
        open the app.
      </p>
      {error && <p className="mt-2 text-sm text-terracotta">{error}</p>}
      <button
        type="button"
        onClick={handleEnable}
        disabled={busy || enabled}
        className="mt-3 rounded-lg bg-terracotta px-3 py-1 text-sm text-surface disabled:opacity-50"
      >
        {enabled ? 'Notifications enabled' : busy ? 'Enabling…' : 'Enable notifications'}
      </button>
    </section>
  )
}
