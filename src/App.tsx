import { lazy, Suspense, useEffect, useState } from 'react'
import { listGoals, listHabits, listSystems, purgeOldProposals } from './db'
import { syncPushSummary } from './push/client'
import { useAsyncList } from './hooks/useAsyncList'
import { TodayScreen } from './screens/TodayScreen'
import { GoalsScreen } from './screens/GoalsScreen'
import { ReviewScreen } from './screens/ReviewScreen'
import { ManageScreen } from './screens/ManageScreen'

// Recharts is the single heaviest dependency in the app — keep it out of the
// initial bundle since Insights isn't the landing screen.
const InsightsScreen = lazy(() => import('./screens/InsightsScreen').then((m) => ({ default: m.InsightsScreen })))

const TABS = ['today', 'goals', 'insights', 'review', 'manage'] as const
type Tab = (typeof TABS)[number]

function App() {
  const [tab, setTab] = useState<Tab>('today')
  const goalsList = useAsyncList(listGoals)
  const systemsList = useAsyncList(listSystems)
  const habitsList = useAsyncList(listHabits)

  async function refreshAll() {
    await Promise.all([goalsList.refresh(), systemsList.refresh(), habitsList.refresh()])
  }

  useEffect(() => {
    purgeOldProposals()
  }, [])

  useEffect(() => {
    if (!habitsList.loading) syncPushSummary(habitsList.items)
  }, [habitsList.loading, habitsList.items])

  if (goalsList.loading || systemsList.loading || habitsList.loading) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-cream">
        <p className="text-muted">Loading…</p>
      </main>
    )
  }

  return (
    <main className="min-h-svh bg-cream pb-24">
      <div className="mx-auto max-w-xl px-4 pt-[calc(1.5rem+env(safe-area-inset-top))]">
        {tab === 'today' && <TodayScreen habits={habitsList.items} systems={systemsList.items} />}
        {tab === 'goals' && (
          <GoalsScreen goals={goalsList.items} systems={systemsList.items} habits={habitsList.items} />
        )}
        {tab === 'insights' && (
          <Suspense fallback={<p className="text-center text-muted">Loading insights…</p>}>
            <InsightsScreen habits={habitsList.items} />
          </Suspense>
        )}
        {tab === 'review' && (
          <ReviewScreen
            goals={goalsList.items}
            systems={systemsList.items}
            habits={habitsList.items}
            onChange={refreshAll}
          />
        )}
        {tab === 'manage' && (
          <ManageScreen
            goals={goalsList.items}
            systems={systemsList.items}
            habits={habitsList.items}
            onChange={refreshAll}
          />
        )}
      </div>

      <nav className="fixed inset-x-0 bottom-0 flex justify-around border-t border-sand bg-surface pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1 text-sm capitalize ${tab === t ? 'text-terracotta font-medium' : 'text-muted'}`}
          >
            {t}
          </button>
        ))}
      </nav>
    </main>
  )
}

export default App
