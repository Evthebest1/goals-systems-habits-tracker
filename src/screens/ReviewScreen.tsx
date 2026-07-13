import { useCallback, useEffect, useState } from 'react'
import { listPendingProposals, listProposals, resolveProposal, type AIProposal, type Goal, type Habit, type System } from '../db'
import { applyProposal } from '../ai/applyProposal'
import { buildReviewContext } from '../ai/buildReviewContext'
import { runReview } from '../ai/reviewClient'
import { daysSinceLastReview, shouldAutoRunReview } from '../ai/reviewTrigger'
import { useCheckInsByHabitId } from '../hooks/useCheckInsByHabitId'

function describeProposal(p: AIProposal): string {
  const payload = p.payload as Record<string, unknown>
  switch (p.type) {
    case 'new_habit':
      return `New habit: ${payload.name}`
    case 'new_system':
      return `New system: ${payload.name}`
    case 'retire':
      return payload.habitId ? 'Retire a habit' : 'Retire a system'
    case 'restructure_goal':
      return 'Restructure a goal'
    case 'adjust':
      return 'Adjust an existing item'
  }
}

export function ReviewScreen({
  goals,
  systems,
  habits,
  onChange,
}: {
  goals: Goal[]
  systems: System[]
  habits: Habit[]
  onChange: () => Promise<void>
}) {
  const [pending, setPending] = useState<AIProposal[]>([])
  const [history, setHistory] = useState<AIProposal[]>([])
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const checkInsByHabitId = useCheckInsByHabitId(habits.map((h) => h.id))

  const refreshProposals = useCallback(async () => {
    setPending(await listPendingProposals())
    const all = await listProposals()
    setHistory(all.filter((p) => p.status !== 'pending'))
  }, [])

  useEffect(() => {
    refreshProposals()
  }, [refreshProposals])

  const handleRun = useCallback(async () => {
    setRunning(true)
    setError(null)
    try {
      const context = buildReviewContext(goals, systems, habits, checkInsByHabitId)
      await runReview(context)
      await refreshProposals()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setRunning(false)
    }
  }, [goals, systems, habits, checkInsByHabitId, refreshProposals])

  useEffect(() => {
    if (habits.length > 0 && shouldAutoRunReview()) {
      handleRun()
    }
    // Only ever auto-run once per mount (i.e. once per Review tab visit) — see reviewTrigger.ts.
  }, [])

  async function handleAccept(proposal: AIProposal) {
    await applyProposal(proposal)
    await resolveProposal(proposal.id, 'accepted')
    await refreshProposals()
    await onChange()
  }

  async function handleReject(proposal: AIProposal) {
    await resolveProposal(proposal.id, 'rejected')
    await refreshProposals()
  }

  const days = daysSinceLastReview()

  if (habits.length === 0) {
    return (
      <p className="text-center text-muted">
        Add a few habits first — the AI review looks at how they're going and suggests changes once there's
        something to reason about.
      </p>
    )
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {days === null
            ? "No review run yet — you'll get one automatically within a week, or run it now."
            : `Last reviewed ${Math.floor(days)} day${Math.floor(days) === 1 ? '' : 's'} ago.`}
        </p>
        <button
          type="button"
          onClick={handleRun}
          disabled={running}
          className="rounded-lg bg-terracotta px-3 py-1 text-sm text-surface disabled:opacity-50"
        >
          {running ? 'Reviewing…' : 'Run review now'}
        </button>
      </div>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      {pending.length === 0 && !running && (
        <p className="text-center text-muted">Nothing pending — you're all caught up.</p>
      )}

      <ul className="flex flex-col gap-3">
        {pending.map((p) => (
          <li key={p.id} className="rounded-2xl bg-surface p-4 shadow-sm">
            <p className="font-medium text-charcoal">{describeProposal(p)}</p>
            <p className="mt-1 text-sm text-muted">{p.reasoning}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => handleAccept(p)}
                className="rounded-lg bg-sage px-3 py-1 text-sm text-surface"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => handleReject(p)}
                className="rounded-lg bg-sand px-3 py-1 text-sm text-charcoal"
              >
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>

      {history.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted">Recent history</h3>
          <ul className="flex flex-col gap-2 text-sm text-muted">
            {history.map((p) => (
              <li key={p.id}>
                {describeProposal(p)} — {p.status}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
