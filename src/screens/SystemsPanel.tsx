import { useState } from 'react'
import { createSystem, deleteSystem, type Habit, type System, type SystemType } from '../db'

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
      <h2>Systems</h2>
      <form onSubmit={handleCreate} className="flex flex-wrap gap-2 mb-4">
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <select value={type} onChange={(e) => setType(e.target.value as SystemType)}>
          <option value="collection">Collection (independent habits)</option>
          <option value="routine">Routine (sequential habits)</option>
        </select>
        <button type="submit">Add system</button>
      </form>

      <ul className="flex flex-col gap-4">
        {systems.map((system) => (
          <li key={system.id} className="border p-3">
            <strong>{system.name}</strong> — {system.type}
            <div>
              <em>Habits:</em>{' '}
              {system.habitIds.length === 0
                ? 'none yet'
                : system.habitIds.map((id) => habits.find((h) => h.id === id)?.name ?? id).join(', ')}
            </div>
            <button
              type="button"
              onClick={async () => {
                await deleteSystem(system.id)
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
