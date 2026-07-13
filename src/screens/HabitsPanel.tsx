import { useState } from 'react'
import { archiveHabit, createHabit, deleteHabit, type Habit, type HabitFrequency, type System } from '../db'

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function describeFrequency(frequency: HabitFrequency): string {
  if (frequency.type === 'daily') return 'daily'
  if (frequency.type === 'days') return (frequency.days ?? []).map((d) => WEEKDAY_LABELS[d]).join('/')
  return `${frequency.count ?? 0}x/week`
}

export function HabitsPanel({
  habits,
  systems,
  onChange,
}: {
  habits: Habit[]
  systems: System[]
  onChange: () => Promise<void>
}) {
  const [name, setName] = useState('')
  const [systemId, setSystemId] = useState('')
  const [frequencyType, setFrequencyType] = useState<HabitFrequency['type']>('daily')
  const [days, setDays] = useState<number[]>([])
  const [count, setCount] = useState(3)
  const [showArchived, setShowArchived] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const frequency: HabitFrequency =
      frequencyType === 'daily'
        ? { type: 'daily' }
        : frequencyType === 'days'
          ? { type: 'days', days }
          : { type: 'count', count }
    await createHabit({ name, systemId: systemId || null, frequency })
    setName('')
    setSystemId('')
    await onChange()
  }

  const visibleHabits = habits.filter((h) => (showArchived ? true : !h.archivedAt))

  return (
    <section>
      <h2>Habits</h2>
      <form onSubmit={handleCreate} className="flex flex-wrap gap-2 mb-4">
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <select value={systemId} onChange={(e) => setSystemId(e.target.value)}>
          <option value="">Standalone (no system)</option>
          {systems.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select value={frequencyType} onChange={(e) => setFrequencyType(e.target.value as HabitFrequency['type'])}>
          <option value="daily">Daily</option>
          <option value="days">Specific days</option>
          <option value="count">X times/week</option>
        </select>
        {frequencyType === 'days' && (
          <span>
            {WEEKDAY_LABELS.map((label, i) => (
              <label key={i} className="mr-1">
                <input
                  type="checkbox"
                  checked={days.includes(i)}
                  onChange={(e) =>
                    setDays(e.target.checked ? [...days, i] : days.filter((d) => d !== i))
                  }
                />
                {label}
              </label>
            ))}
          </span>
        )}
        {frequencyType === 'count' && (
          <input
            type="number"
            min={1}
            max={7}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        )}
        <button type="submit">Add habit</button>
      </form>

      <label>
        <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
        Show archived
      </label>

      <ul className="flex flex-col gap-4">
        {visibleHabits.map((habit) => (
          <li key={habit.id} className="border p-3">
            <strong>{habit.name}</strong> — {describeFrequency(habit.frequency)}
            {habit.archivedAt && ' — archived'}
            <div>
              <em>System:</em> {systems.find((s) => s.id === habit.systemId)?.name ?? 'standalone'}
            </div>
            {!habit.archivedAt && (
              <button
                type="button"
                onClick={async () => {
                  await archiveHabit(habit.id)
                  await onChange()
                }}
              >
                Archive
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await deleteHabit(habit.id)
                await onChange()
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
