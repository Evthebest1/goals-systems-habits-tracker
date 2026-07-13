import { useState } from 'react'
import { listGoals, listHabits, listSystems } from './db'
import { useAsyncList } from './hooks/useAsyncList'
import { GoalsPanel } from './screens/GoalsPanel'
import { SystemsPanel } from './screens/SystemsPanel'
import { HabitsPanel } from './screens/HabitsPanel'
import { TodayPanel } from './screens/TodayPanel'

const TABS = ['today', 'goals', 'systems', 'habits'] as const
type Tab = (typeof TABS)[number]

function App() {
  const [tab, setTab] = useState<Tab>('today')
  const goalsList = useAsyncList(listGoals)
  const systemsList = useAsyncList(listSystems)
  const habitsList = useAsyncList(listHabits)

  async function refreshAll() {
    await Promise.all([goalsList.refresh(), systemsList.refresh(), habitsList.refresh()])
  }

  if (goalsList.loading || systemsList.loading || habitsList.loading) {
    return <p>Loading…</p>
  }

  return (
    <main className="max-w-2xl mx-auto p-4">
      <nav className="flex gap-2 mb-4">
        {TABS.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} disabled={tab === t}>
            {t}
          </button>
        ))}
      </nav>

      {tab === 'today' && <TodayPanel habits={habitsList.items} systems={systemsList.items} />}
      {tab === 'goals' && (
        <GoalsPanel
          goals={goalsList.items}
          systems={systemsList.items}
          habits={habitsList.items}
          onChange={refreshAll}
        />
      )}
      {tab === 'systems' && (
        <SystemsPanel systems={systemsList.items} habits={habitsList.items} onChange={refreshAll} />
      )}
      {tab === 'habits' && (
        <HabitsPanel habits={habitsList.items} systems={systemsList.items} onChange={refreshAll} />
      )}
    </main>
  )
}

export default App
