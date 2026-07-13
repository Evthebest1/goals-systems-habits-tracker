import { useEffect, useState } from 'react'
import { listCheckInsForDate, type CheckIn, type Habit, type System } from '../db'
import { CheckInPill } from '../components/CheckInPill'
import { ProgressRing } from '../components/ProgressRing'
import { todayISO } from '../lib/date'

function encouragement(percent: number, total: number, hasAnyHabits: boolean): string {
  if (total === 0) return hasAnyHabits ? 'All habits are archived right now.' : 'Add a habit to get started.'
  if (percent >= 1) return 'All done for today — nice work.'
  if (percent >= 0.5) return 'Building momentum today.'
  if (percent > 0) return 'Steady — keep going.'
  return 'A fresh day to start.'
}

export function TodayScreen({ habits, systems }: { habits: Habit[]; systems: System[] }) {
  const [todaysCheckIns, setTodaysCheckIns] = useState<CheckIn[]>([])
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    listCheckInsForDate(todayISO()).then(setTodaysCheckIns)
  }, [refreshTick])

  const activeHabits = habits.filter((h) => !h.archivedAt)
  const standalone = activeHabits.filter((h) => !h.systemId)
  const completedToday = todaysCheckIns.filter(
    (c) => c.completed && activeHabits.some((h) => h.id === c.habitId),
  ).length
  const percent = activeHabits.length === 0 ? 0 : completedToday / activeHabits.length

  const onSaved = () => setRefreshTick((t) => t + 1)

  return (
    <section>
      <div className="mb-6 flex flex-col items-center gap-2">
        <ProgressRing percent={percent} label="today" />
        <p className="text-sm text-muted">{encouragement(percent, activeHabits.length, habits.length > 0)}</p>
      </div>

      {systems.map((system) => {
        const systemHabits = activeHabits.filter((h) => h.systemId === system.id)
        if (systemHabits.length === 0) return null
        return (
          <div key={system.id} className="mb-6">
            <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted">{system.name}</h3>
            <ul className="flex flex-col gap-3">
              {systemHabits.map((habit) => (
                <CheckInPill key={habit.id} habit={habit} onSaved={onSaved} />
              ))}
            </ul>
          </div>
        )
      })}

      {standalone.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted">Standalone</h3>
          <ul className="flex flex-col gap-3">
            {standalone.map((habit) => (
              <CheckInPill key={habit.id} habit={habit} onSaved={onSaved} />
            ))}
          </ul>
        </div>
      )}

      {activeHabits.length === 0 && (
        <p className="text-center text-muted">
          {habits.length > 0
            ? 'Every habit is archived — unarchive one in Manage, or add a new one.'
            : 'No habits yet — add some in Manage.'}
        </p>
      )}
    </section>
  )
}
