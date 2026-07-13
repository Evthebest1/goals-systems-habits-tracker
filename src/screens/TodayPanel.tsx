import { useCallback, useEffect, useState } from 'react'
import { checkIn, getForgivingStreak, listCheckInsForHabit, type CheckIn, type Habit, type System } from '../db'
import { todayISO } from '../lib/date'

export function TodayPanel({ habits, systems }: { habits: Habit[]; systems: System[] }) {
  const activeHabits = habits.filter((h) => !h.archivedAt)
  const standalone = activeHabits.filter((h) => !h.systemId)

  return (
    <section>
      <h2>Today</h2>
      {systems.map((system) => {
        const systemHabits = activeHabits.filter((h) => h.systemId === system.id)
        if (systemHabits.length === 0) return null
        return (
          <div key={system.id} className="mb-4">
            <h3>{system.name}</h3>
            <ul className="flex flex-col gap-3">
              {systemHabits.map((habit) => (
                <HabitCheckInRow key={habit.id} habit={habit} />
              ))}
            </ul>
          </div>
        )
      })}

      {standalone.length > 0 && (
        <div>
          <h3>Standalone</h3>
          <ul className="flex flex-col gap-3">
            {standalone.map((habit) => (
              <HabitCheckInRow key={habit.id} habit={habit} />
            ))}
          </ul>
        </div>
      )}

      {activeHabits.length === 0 && <p>No active habits yet — add some in the Habits tab.</p>}
    </section>
  )
}

function HabitCheckInRow({ habit }: { habit: Habit }) {
  const today = todayISO()
  const [checkIns, setCheckIns] = useState<CheckIn[]>([])
  const [completed, setCompleted] = useState(false)
  const [mood, setMood] = useState(3)
  const [difficulty, setDifficulty] = useState(habit.difficultyDefault)
  const [note, setNote] = useState('')

  const refresh = useCallback(async () => {
    const all = await listCheckInsForHabit(habit.id)
    setCheckIns(all)
    const todayEntry = all.find((c) => c.date === today)
    if (todayEntry) {
      setCompleted(todayEntry.completed)
      setMood(todayEntry.mood)
      setDifficulty(todayEntry.difficulty)
      setNote(todayEntry.note)
    }
  }, [habit.id, today])

  useEffect(() => {
    refresh()
  }, [refresh])

  const streak = getForgivingStreak(habit.frequency, checkIns)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await checkIn({ habitId: habit.id, date: today, completed, mood, difficulty, note })
    await refresh()
  }

  return (
    <li className="border p-3">
      <strong>{habit.name}</strong> — streak: {streak} week{streak === 1 ? '' : 's'}
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2 mt-2 items-center">
        <label>
          <input type="checkbox" checked={completed} onChange={(e) => setCompleted(e.target.checked)} /> Done today
        </label>
        <label>
          Mood{' '}
          <select value={mood} onChange={(e) => setMood(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Difficulty{' '}
          <select value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <input placeholder="Note" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="submit">Save check-in</button>
      </form>
    </li>
  )
}
