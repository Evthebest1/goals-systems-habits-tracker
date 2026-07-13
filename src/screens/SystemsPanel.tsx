import { useState } from 'react'
import { createSystem, deleteSystem, type Habit, type System, type SystemType } from '../db'
import { fieldClass, primaryButtonClass, secondaryButtonClass, cardClass } from '../lib/formStyles'

export function SystemsPanel({
  systems,
  habits,
  onChange,
}: {
  systems: System[]
  habits: Habit[]
  onChange: () => Promise<void>
}) {
  const [name, setName] = useState('')
  const [type, setType] = useState<SystemType>('collection')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    await createSystem({ name, type })
    setName('')
    await onChange()
  }

  return (
    <section>
      <h2 className="mb-2">Systems</h2>
      <form onSubmit={handleCreate} className="mb-4 flex flex-wrap gap-2">
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={fieldClass}
        />
        <select value={type} onChange={(e) => setType(e.target.value as SystemType)} className={fieldClass}>
          <option value="collection">Collection (independent habits)</option>
          <option value="routine">Routine (sequential habits)</option>
        </select>
        <button type="submit" className={primaryButtonClass}>
          Add system
        </button>
      </form>

      {systems.length === 0 && (
        <p className="text-center text-sm text-muted">
          No systems yet — group a few habits together above once you've added them.
        </p>
      )}

      <ul className="flex flex-col gap-4">
        {systems.map((system) => (
          <li key={system.id} className={cardClass}>
            <strong className="text-charcoal">{system.name}</strong>{' '}
            <span className="text-sm text-muted">— {system.type}</span>
            <div className="mt-1 text-sm text-muted">
              Habits:{' '}
              {system.habitIds.length === 0
                ? 'not linked to any yet'
                : system.habitIds.map((id) => habits.find((h) => h.id === id)?.name ?? id).join(', ')}
            </div>
            <button
              type="button"
              onClick={async () => {
                await deleteSystem(system.id)
                await onChange()
              }}
              className={`mt-2 ${secondaryButtonClass}`}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
