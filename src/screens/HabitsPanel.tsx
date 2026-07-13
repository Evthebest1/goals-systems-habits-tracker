import { useState } from 'react'
import { archiveHabit, createHabit, deleteHabit, unarchiveHabit, type Habit, type HabitFrequency, type System } from '../db'
import { describeFrequency, WEEKDAY_LABELS } from '../lib/habit'
import { fieldClass, primaryButtonClass, secondaryButtonClass, cardClass } from '../lib/formStyles'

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
      <h2 className="mb-2">Habits</h2>
      <form onSubmit={handleCreate} className="mb-4 flex flex-wrap items-center gap-2">
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={fieldClass}
        />
        <select value={systemId} onChange={(e) => setSystemId(e.target.value)} className={fieldClass}>
          <option value="">Standalone (no system)</option>
          {systems.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={frequencyType}
          onChange={(e) => setFrequencyType(e.target.value as HabitFrequency['type'])}
          className={fieldClass}
        >
          <option value="daily">Daily</option>
          <option value="days">Specific days</option>
          <option value="count">X times/week</option>
        </select>
        {frequencyType === 'days' && (
          <span className="flex flex-wrap gap-2 text-sm text-charcoal">
            {WEEKDAY_LABELS.map((label, i) => (
              <label key={i} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={days.includes(i)}
                  onChange={(e) => setDays(e.target.checked ? [...days, i] : days.filter((d) => d !== i))}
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
            className={`w-16 ${fieldClass}`}
          />
        )}
        <button type="submit" className={primaryButtonClass}>
          Add habit
        </button>
      </form>

      <label className="flex items-center gap-1 text-sm text-muted">
        <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
        Show archived
      </label>

      {visibleHabits.length === 0 && (
        <p className="mt-4 text-center text-sm text-muted">
          {showArchived ? 'No archived habits.' : 'No habits yet — add the first one above.'}
        </p>
      )}

      <ul className="mt-4 flex flex-col gap-4">
        {visibleHabits.map((habit) => (
          <li key={habit.id} className={cardClass}>
            <strong className="text-charcoal">{habit.name}</strong>{' '}
            <span className="text-sm text-muted">— {describeFrequency(habit.frequency)}</span>
            {habit.archivedAt && <span className="text-sm text-muted"> — archived</span>}
            <div className="mt-1 text-sm text-muted">
              System: {systems.find((s) => s.id === habit.systemId)?.name ?? 'standalone'}
            </div>
            <div className="mt-2 flex gap-2">
              {habit.archivedAt ? (
                <button
                  type="button"
                  onClick={async () => {
                    await unarchiveHabit(habit.id)
                    await onChange()
                  }}
                  className={secondaryButtonClass}
                >
                  Unarchive
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await archiveHabit(habit.id)
                    await onChange()
                  }}
                  className={secondaryButtonClass}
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
                className={secondaryButtonClass}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
